import type { AuthContext, AuthResult } from 'aliyun-vod-upload-sdk';

/**
 * 鉴权回调函数示例
 *
 * 这是 SDK 最核心的配置项。每次上传时，SDK 会调用 getAuth 获取凭证。
 *
 * SDK 会根据场景自动决定 ctx.kind：
 * - 'create-video': 首次上传视频
 * - 'refresh-video': 续传时刷新凭证
 * - 'create-image': 上传图片
 * - 'create-attached-media': 辅助媒资（水印 / 字幕 / 素材）——本地 demo 后端没有这个端点
 *
 * 生产环境替换方案：
 * 1. 将 ctx 透传给你的后端
 * 2. 后端根据 ctx.kind 调用对应的阿里云 VOD OpenAPI
 * 3. 将 OpenAPI 返回的 JSON 直接返回给前端
 *
 * 后端示例（Node.js）：
 * ```js
 * app.post('/api/vod/auth', async (req, res) => {
 *   const { kind, file, videoId } = req.body;
 *   let result;
 *   if (kind === 'create-video') {
 *     result = await aliyunClient.CreateUploadVideo({ Title: file.name });
 *   } else if (kind === 'refresh-video') {
 *     result = await aliyunClient.RefreshUploadVideo({ VideoId: videoId });
 *   } else {
 *     result = await aliyunClient.CreateUploadImage({ ImageType: 'default' });
 *   }
 *   res.json(result); // 直接返回 OpenAPI 响应
 * });
 * ```
 */

// 阿里云官方 Demo 后端（仅供测试，生产环境请替换为自己的后端）
// const VOD_BASE = 'https://demo-vod.cn-shanghai.aliyuncs.com/voddemo';
const VOD_BASE = 'http://127.0.0.1:3000/api/v1/video/getvod';
const VOD_COMMON_PARAMS =
  'BusinessType=vodai&TerminalType=pc&DeviceModel=iPhone9,2' +
  '&UUID=59ECA-4193-4695-94DD-7E1247288&AppVersion=1.0.0';

// 将非 ASCII 文件名转为安全的 fallback 名称
function safeFileName(name: string): string {
  const ext = name.split('.').pop() ?? 'mp4';
  if (/^[\x20-\x7E]+$/.test(name)) return name;
  return `upload_${Date.now()}.${ext}`;
}

/**
 * getAuth 回调实现
 *
 * 注意：
 * - 必须返回 AuthResult 类型（包含 UploadAuth、UploadAddress、VideoId/ImageId）
 * - 后端调用的是阿里云 VOD OpenAPI，不是 OSS STS
 * - 返回的 JSON 直接透传 OpenAPI 响应即可，SDK 会自动处理 base64 解码
 */
export async function demoGetAuth(ctx: AuthContext): Promise<AuthResult> {
  let url: string;

  // 根据 SDK 传入的 kind 决定调用哪个 OpenAPI
  if (ctx.kind === 'create-video') {
    // 首次上传视频
    const raw = ctx.file instanceof File ? ctx.file.name : 'unknown.mp4';
    const safe = safeFileName(raw);
    url = `${VOD_BASE}/CreateUploadVideo?Title=${encodeURIComponent(safe)}&FileName=${encodeURIComponent(safe)}&${VOD_COMMON_PARAMS}`;
  } else if (ctx.kind === 'refresh-video') {
    // 续传时刷新凭证（SDK 自动处理，用户无需感知）
    const raw = ctx.file instanceof File ? ctx.file.name : 'unknown.mp4';
    const safe = safeFileName(raw);
    url = `${VOD_BASE}/RefreshUploadVideo?${VOD_COMMON_PARAMS}&Title=resume&FileName=${encodeURIComponent(safe)}&VideoId=${encodeURIComponent(ctx.videoId)}`;
  } else if (ctx.kind === 'create-attached-media') {
    // demo 后端没有 CreateUploadAttachedMedia 端点；辅助媒资请用 STS 模式体验。或者对接你自己后端的 CreateUploadAttachedMedia 接口
    throw new Error(
      'demo backend has no CreateUploadAttachedMedia endpoint, switch to STS mode (getSTS)',
    );
  } else {
    // 上传图片
    const raw = ctx.file instanceof File ? ctx.file.name : 'unknown.png';
    const safe = safeFileName(raw);
    url = `${VOD_BASE}/CreateUploadImage?ImageType=default&Title=${encodeURIComponent(safe)}&${VOD_COMMON_PARAMS}`;
  }
  url = 'http://127.0.0.1:3000/api/v1/video/getvod';

  const res = await fetch(url);
  const resJson = await res.json()
  const { vod } = resJson;
  console.log('res:', vod);

  if (!res.ok) throw new Error(`VOD demo backend HTTP ${res.status}`);

  // 直接返回 OpenAPI 的 JSON 响应
  // SDK 会自动解析 UploadAuth/UploadAddress 并解码其中的 base64 凭证

  return (vod) as AuthResult;
}
