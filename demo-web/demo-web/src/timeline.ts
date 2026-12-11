import type { TimelineStep, PartStatus } from './types';

/**
 * Timeline 映射模块
 *
 * 将 SDK 的 onReport 事件转换为 UI 的 timeline 步骤状态。
 *
 * SDK 通过 onReport 回调上报 13 种事件，每个事件有唯一的 event code。
 * 这个模块维护 event code → timeline step 的映射关系，驱动 UI 展示。
 * 
 * ==== 注意：onReport 回调数据结构可能会变化，仅用于调试，请勿在生产环境中依赖 ====
 *
 * Timeline 6 步：
 * 1. 文件校验 - 检查文件有效性（大小、类型等）
 * 2. 读取 Checkpoint - 检查是否有断点续传记录
 * 3. 获取鉴权 - 调用 getAuth 获取上传凭证
 * 4. 构造上传器 - 初始化 OSS 上传器
 * 5. 分片上传 - 上传文件分片
 * 6. 上传完成 - 文件上传成功
 *
 * 事件码说明（详见 SDK 文档）：
 * - 20002: 上传开始（包含 is_resume、parts_resumed 等续传信息）
 * - 20003: 上传成功
 * - 20004: 上传失败（包含 error_code）
 * - 20006: 分片失败
 * - 20007: 分片完成
 * - 20008: 上传取消
 * - 20009: 续传失败，降级为全新上传
 * - 20010: 开始获取鉴权
 * - 20011: 获取鉴权成功
 * - 20012: 获取鉴权失败
 * - 21003: 凭证刷新（STS Token 过期自动刷新）
 */

const STEP_NAMES = [
  '文件校验',
  '读取 Checkpoint',
  '获取鉴权',
  '构造上传器',
  '分片上传',
  '上传完成',
];

/** 初始化 6 步 timeline，全部 pending */
export function createTimeline(): TimelineStep[] {
  return STEP_NAMES.map((name, i) => ({
    index: i + 1,
    name,
    status: 'pending',
    annotations: [],
  }));
}

/** 更新指定步骤的状态 */
function setStatus(steps: TimelineStep[], index: number, status: TimelineStep['status']): void {
  const step = steps[index - 1];
  if (step) step.status = status;
}

/** 给指定步骤添加子状态标注 */
function addAnnotation(steps: TimelineStep[], index: number, text: string): void {
  const step = steps[index - 1];
  if (step) step.annotations.push(text);
}

/**
 * 处理 onReport 事件
 *
 * @param steps - Timeline 步骤数组
 * @param parts - 分片状态数组（用于展示分片进度）
 * @param data - onReport 事件数据，包含 e（event code）和 args（事件参数）
 */
export function handleReportEvent(
  steps: TimelineStep[],
  parts: PartStatus[],
  data: Record<string, string>,
): void {
  const event = data['e'];
  const args = data['args'] ?? '';

  // 解析 args 字符串为 key-value 对象（格式：key1=value1&key2=value2）
  const argMap: Record<string, string> = {};
  for (const pair of args.split('&')) {
    if (!pair) continue;
    const eq = pair.indexOf('=');
    argMap[eq === -1 ? pair : pair.slice(0, eq)] = eq === -1 ? '' : pair.slice(eq + 1);
  }

  switch (event) {
    case '20010':
      // 开始获取鉴权 → 步骤 3 running
      setStatus(steps, 3, 'running');
      break;

    case '20011':
      // 获取鉴权成功 → 步骤 3 done
      setStatus(steps, 3, 'done');
      break;

    case '20012':
      // 获取鉴权失败 → 步骤 3 error
      setStatus(steps, 3, 'error');
      break;

    case '20002': {
      // 上传开始 → 推断步骤 2（Checkpoint）+ 步骤 4 done + 步骤 5 running
      const isResume = argMap['is_resume'] === '1';
      const hasIid = !!argMap['iid']; // 图片上传会有 iid
      // 辅助媒资：带 mid 但没有 vid / iid（CreateUploadAttachedMedia 无 Refresh 接口）
      const isAttached = !!argMap['mid'] && !argMap['vid'] && !hasIid;

      if (hasIid) {
        addAnnotation(steps, 2, '跳过（图片上传无需续传）');
      } else if (isAttached) {
        addAnnotation(steps, 2, '跳过（辅助媒资无续传接口）');
      } else if (isResume) {
        const resumed = argMap['parts_resumed'] ?? '0';
        const total = argMap['parts_total'] ?? '?';
        addAnnotation(steps, 2, `命中续传记录，已完成 ${resumed}/${total} 分片`);
      } else {
        addAnnotation(steps, 2, '无历史记录，全新上传');
      }

      setStatus(steps, 2, 'done');
      setStatus(steps, 4, 'done');
      setStatus(steps, 5, 'running');
      break;
    }

    case '20007': {
      // 分片完成 → 记录到 parts 数组
      const pn = Number(argMap['pn'] ?? '0');
      const ps = Number(argMap['partSize'] ?? '0');
      parts.push({ partNumber: pn, partSize: ps, status: 'completed' });
      break;
    }

    case '20006': {
      // 分片失败 → 记录到 parts 数组
      const pn = Number(argMap['pn'] ?? '0');
      const ps = Number(argMap['partSize'] ?? '0');
      parts.push({ partNumber: pn, partSize: ps, status: 'failed' });
      break;
    }

    case '20003':
      // 上传成功 → 步骤 5、6 done
      setStatus(steps, 5, 'done');
      setStatus(steps, 6, 'done');
      break;

    case '20004': {
      // 上传失败 → 根据 error_code 前缀判断出错步骤
      const code = argMap['error_code'] ?? '';
      if (code.startsWith('UPLOAD.AUTH')) {
        setStatus(steps, 3, 'error');
      } else if (code.startsWith('UPLOAD.FILE') || code.startsWith('UPLOAD.NETWORK.OFFLINE')) {
        setStatus(steps, 1, 'error');
      } else {
        setStatus(steps, 5, 'error');
      }
      break;
    }

    case '20008':
      // 上传取消 → 不改变 timeline 状态，由上层处理
      break;

    case '20009': {
      // 续传失败，降级为全新上传 → 步骤 2 添加标注
      const reason = argMap['fallback_reason'] ?? 'unknown';
      addAnnotation(steps, 2, `续传失败，降级为全新上传（原因：${reason}）`);
      break;
    }

    case '21003':
      // 凭证刷新 → 步骤 3 添加标注
      addAnnotation(steps, 3, '凭证已刷新');
      break;
  }
}

/** 上传开始 → 步骤 1 running */
export function handleUploadStart(steps: TimelineStep[]): void {
  setStatus(steps, 1, 'running');
}

/** 文件校验通过 → 步骤 1 done */
export function handleFileValidationPassed(steps: TimelineStep[]): void {
  setStatus(steps, 1, 'done');
}

/** 上传失败 → 根据 error code 判断出错步骤并标红 */
export function handleUploadError(steps: TimelineStep[], errorCode: string): void {
  if (errorCode.startsWith('UPLOAD.FILE') || errorCode === 'UPLOAD.NETWORK.OFFLINE') {
    setStatus(steps, 1, 'error');
  } else if (errorCode.startsWith('UPLOAD.AUTH')) {
    setStatus(steps, 3, 'error');
  } else {
    setStatus(steps, 5, 'error');
  }
}
