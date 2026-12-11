<script setup lang="ts">
/**
 * 上传进度条组件
 *
 * 展示当前上传的进度信息：
 * - 进度条（0-100%）
 * - 百分比数值
 * - 已上传/总大小（格式化后的文件大小）
 *
 * 数据来源：SDK 的 onProgress 回调
 * 在 uploader.upload(file, { onProgress }) 中配置
 */
import type { UploadProgress } from '../types';

defineProps<{ progress: UploadProgress }>();

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}
</script>

<template>
  <div class="progress-row">
    <progress :value="progress.percent" max="1" />
    <span class="progress-text">
      {{ (progress.percent * 100).toFixed(0) }}%
      ({{ formatSize(progress.loaded) }} / {{ formatSize(progress.total) }})
    </span>
  </div>
</template>

<style scoped>
.progress-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
}
progress {
  flex: 1;
  height: 8px;
  border: none;
  border-radius: 4px;
  background: #e5e5e5;
  appearance: none;
  -webkit-appearance: none;
}
progress::-webkit-progress-bar { background: #e5e5e5; border-radius: 4px }
progress::-webkit-progress-value { background: var(--accent); border-radius: 4px; transition: width .3s ease }
progress::-moz-progress-bar { background: var(--accent); border-radius: 4px }
.progress-text {
  font-family: var(--mono);
  font-size: 0.8rem;
  color: var(--text);
  white-space: nowrap;
}
@media (max-width: 640px) {
  .progress-row { flex-direction: column; align-items: stretch; gap: 6px }
}
</style>
