<script setup lang="ts">
/**
 * 上传成功结果卡片
 *
 * 展示上传成功后的结果信息：
 * - videoId/imageId/mediaId: 阿里云 VOD 返回的资源 ID（用于后续播放、管理）；
 *   mediaId 是三路统一字段（视频 = VideoId、图片 = ImageId、辅助媒资 = MediaId）
 * - etag: OSS 返回的文件 ETag
 * - requestId: 请求追踪 ID（用于排查问题）
 * - durationMs: 上传耗时
 * - uploadTaskId: SDK 生成的上传任务 ID（用于日志追踪）
 *
 * 数据来源：SDK 的 upload() 方法返回的 UploadResult
 *
 * 支持复制完整结果信息到剪贴板，方便用户提交工单或分享
 */
import type { UploadResult } from 'aliyun-vod-upload-sdk';

const props = defineProps<{ result: UploadResult }>();

function formatDuration(ms: number): string {
  return `${(ms / 1000).toFixed(1)}s`;
}

/** 构建用于复制的完整结果文本 */
function buildResultText(): string {
  const lines: string[] = [];
  if (props.result.videoId) lines.push(`videoId: ${props.result.videoId}`);
  if (props.result.imageId) lines.push(`imageId: ${props.result.imageId}`);
  if (props.result.mediaId) lines.push(`mediaId: ${props.result.mediaId}`);
  lines.push(`etag: ${props.result.etag}`);
  lines.push(`requestId: ${props.result.requestId}`);
  lines.push(`耗时: ${formatDuration(props.result.durationMs)}`);
  lines.push(`uploadTaskId: ${props.result.uploadTaskId}`);
  return lines.join('\n');
}

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const el = document.createElement('textarea');
    el.value = text;
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
  }
}
</script>

<template>
  <div class="card success">
    <div class="card-header">
      <span class="card-title">上传成功</span>
      <button class="copy-btn" @click="copy(buildResultText())">复制</button>
    </div>
    <table class="card-table"><tbody>
      <tr v-if="result.videoId">
        <td class="label">videoId</td>
        <td class="value highlight">{{ result.videoId }}</td>
      </tr>
      <tr v-if="result.imageId">
        <td class="label">imageId</td>
        <td class="value highlight">{{ result.imageId }}</td>
      </tr>
      <tr v-if="result.mediaId">
        <td class="label">mediaId</td>
        <td class="value highlight">{{ result.mediaId }}</td>
      </tr>
      <tr>
        <td class="label">etag</td>
        <td class="value mono">{{ result.etag }}</td>
      </tr>
      <tr>
        <td class="label">requestId</td>
        <td class="value mono">{{ result.requestId }}</td>
      </tr>
      <tr>
        <td class="label">耗时</td>
        <td class="value">{{ formatDuration(result.durationMs) }}</td>
      </tr>
      <tr>
        <td class="label">uploadTaskId</td>
        <td class="value mono">{{ result.uploadTaskId }}</td>
      </tr>
    </tbody></table>
  </div>
</template>

<style scoped>
.card {
  border-radius: var(--radius);
  padding: 16px;
}
.card.success {
  background: var(--success-bg);
  border: 1px solid #bbf7d0;
}
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}
.card-title {
  font-weight: 600;
  font-size: 0.95rem;
  color: var(--success);
}
.card-table {
  width: 100%;
  font-size: 0.85rem;
  border-collapse: collapse;
}
.card-table td {
  padding: 4px;
  padding-left: 0;
  vertical-align: top;
  word-break: break-all;
}
.label {
  color: var(--text-secondary);
  width: 120px;
  white-space: nowrap;
}
.value { color: var(--text) }
.value.highlight { font-weight: 600; font-size: 1rem }
.value.mono { font-family: var(--mono); font-size: 0.8rem; word-break: break-all }
.copy-btn {
  font-size: 0.7rem;
  padding: 2px 8px;
  border: 1px solid var(--border);
  border-radius: 4px;
  background: var(--surface);
  cursor: pointer;
  color: var(--text-secondary);
}
.copy-btn:hover { background: #f5f5f5 }
</style>
