<script setup lang="ts">
/**
 * Demo 主页面组件
 *
 * 展示 SDK 的核心使用方式：
 * 1. 创建 uploader 实例（配置 getAuth / getSTS 和 onReport）
 * 2. 调用 upload() 开始上传
 * 3. 监听进度、处理成功/失败
 * 4. 支持暂停/恢复/取消操作
 *
 * 状态机：
 * idle → selected → uploading → completed/failed/cancelled
 *                         ↓
 *                       paused → uploading (恢复)
 */

import { computed, ref, watch } from 'vue';
import { createUploader, UploadError } from 'aliyun-vod-upload-sdk';
import type { UploadResult, UploadTask, Uploader } from 'aliyun-vod-upload-sdk';
import { demoGetAuth } from './get-auth';
import { demoGetSTS } from './get-sts';
import { createTimeline, handleReportEvent, handleUploadStart, handleFileValidationPassed, handleUploadError } from './timeline';
import type { UploadPhase, UploadProgress, PartStatus } from './types';

import EnvCheck from './components/EnvCheck.vue';
import FileDropZone from './components/FileDropZone.vue';
import FilePreview from './components/FilePreview.vue';
import ActionBar from './components/ActionBar.vue';
import ProgressBar from './components/ProgressBar.vue';
import Timeline from './components/Timeline.vue';
import ResultCard from './components/ResultCard.vue';
import ErrorCard from './components/ErrorCard.vue';

// ========== 状态管理 ==========
const phase = ref<UploadPhase>('idle'); // 上传阶段
const selectedFile = ref<File | null>(null); // 选中的文件
const progress = ref<UploadProgress>({ percent: 0, loaded: 0, total: 0 }); // 上传进度
const timelineSteps = ref(createTimeline()); // Timeline 步骤状态
const parts = ref<PartStatus[]>([]); // 分片状态（用于展示分片进度）
const result = ref<UploadResult | null>(null); // 上传成功结果
const uploadError = ref<UploadError | null>(null); // 上传失败错误

let currentTask: UploadTask | null = null; // 当前上传任务（用于暂停/取消）

// ========== 鉴权模式 ==========
type AuthMode = 'auth' | 'sts';

const authMode = ref<AuthMode>('auth');
const modeLocked = computed(() => phase.value === 'uploading' || phase.value === 'paused');

// ========== 辅助媒资（水印 / 字幕 / 素材）==========
const BUSINESS_TYPES = [
  { value: 'subtitle', label: '字幕' },
  { value: 'watermark', label: '水印' },
  { value: 'material', label: '素材' },
] as const;

/** 勾选后 upload() 带 meta.businessType，SDK 路由到 CreateUploadAttachedMedia */
const attachedEnabled = ref(false);
const businessType = ref<string>('subtitle');
/** demo 后端只有 getAuth 那几个端点，没有 CreateUploadAttachedMedia */
const attachedUnsupported = computed(() => attachedEnabled.value && authMode.value === 'auth');

/**
 * 创建 uploader 实例
 *
 * 关键配置：
 * - getAuth / getSTS: 鉴权回调，两者互斥（getSTS 模式必须传 region）
 * - onReport: 事件回调，SDK 上报埋点事件时调用（用于驱动 Timeline UI）
 */
function createUploaderFor(mode: AuthMode): Uploader | null {
  const onReport = (data: Record<string, string>): void => {
    handleReportEvent(timelineSteps.value, parts.value, data);
  };
  try {
    return mode === 'sts'
      ? createUploader({ getSTS: demoGetSTS, region: 'cn-shanghai', onReport })
      : createUploader({ getAuth: demoGetAuth, onReport });
  } catch (e) {
    // createUploader 构建期配置校验（如 STS 缺 region）是同步抛出，不走 upload 的错误处理，
    // 在此接住并显示到错误卡片，否则会变成未捕获的 promise rejection
    uploadError.value =
      e instanceof UploadError
        ? e
        : new UploadError(e instanceof Error ? e.message : String(e), {
            code: 'UPLOAD.INTERNAL.UNKNOWN',
          });
    phase.value = 'failed';
    return null;
  }
}

let uploader: Uploader | null = createUploaderFor('auth');

// 切换模式时换一个新实例（旧实例的 reporter 要 dispose，否则 SLS 上报器泄漏）
watch(authMode, (mode) => {
  uploader?.dispose();
  uploader = createUploaderFor(mode);
});

// ========== 文件选择 ==========
/** 用户选择文件后重置状态 */
function onFileSelected(file: File) {
  selectedFile.value = file;
  phase.value = 'selected';
  progress.value = { percent: 0, loaded: 0, total: 0 };
  timelineSteps.value = createTimeline();
  parts.value = [];
  result.value = null;
  uploadError.value = null;
}

// ========== 上传控制 ==========
/**
 * 开始上传
 *
 * 核心流程：
 * 1. 调用 uploader.upload(file, options) 返回 UploadTask
 * 2. UploadTask 是 Promise，await 获取结果
 * 3. 通过 options.onProgress 监听进度
 *
 * 错误处理：
 * - AbortError: 用户主动取消，不显示错误卡片
 * - UploadError: SDK 抛出的业务错误，显示错误卡片
 * - 其他错误: 未知错误，包装为 UploadError
 */
async function startUpload() {
  const file = selectedFile.value;
  if (!file) return;
  // 构建期配置错误时 uploader 为 null，错误卡片已显示，直接返回
  if (!uploader) return;

  phase.value = 'uploading';
  result.value = null;
  uploadError.value = null;
  handleUploadStart(timelineSteps.value);

  // 调用 SDK 开始上传
  const task = uploader.upload(file, {
    onProgress: (percent, loaded, total) => {
      progress.value = { percent, loaded, total };
    },
    // 辅助媒资：meta 里出现 businessType 即路由到 CreateUploadAttachedMedia
    ...(attachedEnabled.value ? { meta: { businessType: businessType.value } } : {}),
  });
  currentTask = task;

  handleFileValidationPassed(timelineSteps.value);

  try {
    // 等待上传完成
    const r = await task;
    result.value = r;
    phase.value = 'completed';
  } catch (e) {
    // 处理取消：onPause/onCancel 已在 abort() 前同步设置了 phase，直接 return
    if (e instanceof DOMException && e.name === 'AbortError') {
      return;
    }
    // 处理业务错误
    if (e instanceof UploadError) {
      uploadError.value = e;
      handleUploadError(timelineSteps.value, e.code);
    } else {
      // 未知错误包装
      uploadError.value = new UploadError(
        e instanceof Error ? e.message : String(e),
        { code: 'UPLOAD.INTERNAL.UNKNOWN' },
      );
    }
    phase.value = 'failed';
  } finally {
    currentTask = null;
  }
}

/**
 * 暂停上传
 *
 * 调用 task.abort() 暂停，SDK 会自动保存 checkpoint。
 * 下次调用 upload() 同一文件时自动续传。
 */
function onPause() {
  phase.value = 'paused';
  currentTask?.abort();
  currentTask = null;
}

/** 恢复上传（重新调用 upload()，SDK 自动从 checkpoint 续传） */
function onResume() {
  startUpload();
}

/** 取消上传（与暂停的区别：不显示续传提示） */
function onCancel() {
  currentTask?.abort();
  currentTask = null;
  phase.value = 'cancelled';
}
</script>

<template>
  <div class="shell">
    <!-- 环境兼容性检查 -->
    <EnvCheck />

    <!-- 鉴权模式切换 -->
    <section class="mode-card">
      <div class="mode-title">鉴权模式</div>
      <div class="mode-options">
        <label :class="['mode-option', { active: authMode === 'auth' }]">
          <input v-model="authMode" type="radio" value="auth" :disabled="modeLocked" />
          <span>getAuth</span>
        </label>
        <label :class="['mode-option', { active: authMode === 'sts' }]">
          <input v-model="authMode" type="radio" value="sts" :disabled="modeLocked" />
          <span>getSTS</span>
        </label>
      </div>
      <p class="mode-hint">
        {{
          authMode === 'auth'
            ? '你的后端调用 VOD OpenAPI 换回 UploadAuth / UploadAddress，前端只负责上传。'
            : '后端只给一行 STS 临时凭证，SDK 在浏览器签名直接调 VOD OpenAPI（region: cn-shanghai）。'
        }}
      </p>
    </section>

    <!-- 辅助媒资开关（水印 / 字幕 / 素材） -->
    <section v-if="phase === 'idle' || phase === 'selected'" class="mode-card">
      <div class="mode-title">辅助媒资</div>
      <div class="mode-options">
        <label :class="['mode-option', { active: attachedEnabled }]">
          <input v-model="attachedEnabled" type="checkbox" />
          <span>上传辅助媒资（水印 / 字幕 / 素材）</span>
        </label>
      </div>
      <div v-if="attachedEnabled" class="mode-options type-options">
        <label
          v-for="t in BUSINESS_TYPES"
          :key="t.value"
          :class="['mode-option', { active: businessType === t.value }]"
        >
          <input v-model="businessType" type="radio" :value="t.value" />
          <span>{{ t.label }}</span>
        </label>
      </div>
      <p class="mode-hint">
        {{
          attachedEnabled
            ? attachedUnsupported
              ? '注意：demo 后端（getAuth 模式）没有 CreateUploadAttachedMedia 端点，请切到「前端直传（getSTS）」体验，或者对接你自己后端的 CreateUploadAttachedMedia 接口'
              : 'STS 模式：SDK 在浏览器签名调 CreateUploadAttachedMedia，成功后返回 mediaId（无 Refresh 接口，不参与续传）。'
            : '不勾选则按文件类型走视频 / 图片链路。'
        }}
      </p>
    </section>

    <!-- 文件选择区（仅 idle/selected 状态显示） -->
    <FileDropZone
      v-if="phase === 'idle' || phase === 'selected'"
      @file-selected="onFileSelected"
    />

    <!-- 文件预览 -->
    <FilePreview v-if="selectedFile" :file="selectedFile" />

    <!-- 操作按钮 -->
    <ActionBar
      :phase="phase"
      :start-disabled="attachedUnsupported"
      @start="startUpload"
      @pause="onPause"
      @resume="onResume"
      @cancel="onCancel"
    />

    <!-- 进度条（上传/暂停/完成/失败/取消状态显示） -->
    <ProgressBar
      v-if="phase === 'uploading' || phase === 'paused' || phase === 'completed' || phase === 'failed' || phase === 'cancelled'"
      :progress="progress"
    />

    <!-- Timeline（选择文件后显示） -->
    <Timeline
      v-if="phase !== 'idle' && phase !== 'selected'"
      :steps="timelineSteps"
      :parts="parts"
    />

    <!-- 上传成功结果卡片 -->
    <ResultCard v-if="result" :result="result" />

    <!-- 上传失败错误卡片 -->
    <ErrorCard v-if="uploadError" :error="uploadError" />
  </div>
</template>

<style scoped>
.shell {
  max-width: 720px;
  margin: 0 auto;
  padding: 24px 20px 48px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.mode-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 12px 14px;
  box-shadow: var(--shadow-sm);
}
.mode-title {
  font-size: 0.85rem;
  font-weight: 600;
  margin-bottom: 8px;
}
.mode-options {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.type-options { margin-top: 8px }
.mode-option {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.85rem;
  padding: 6px 12px;
  border: 1px solid var(--border);
  border-radius: 6px;
  cursor: pointer;
  transition: all .12s;
}
.mode-option.active {
  border-color: var(--accent);
  background: var(--accent-light);
  color: var(--accent);
}
.mode-option:has(input:disabled) { opacity: .5; cursor: not-allowed }
.mode-option input { accent-color: var(--accent) }
.mode-hint {
  margin-top: 8px;
  font-size: 0.78rem;
  color: var(--text-secondary);
}

@media (max-width: 640px) {
  .shell { padding: 16px 12px 32px }
  .mode-options { flex-direction: column }
}
</style>
