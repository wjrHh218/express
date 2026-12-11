<script setup lang="ts">
/**
 * 文件预览组件
 *
 * 展示选中文件的基本信息：文件名、大小、类型
 * 帮助用户确认选择了正确的文件后再开始上传
 */
defineProps<{ file: File }>();

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}
</script>

<template>
  <div class="preview">
    <span class="preview-name">{{ file.name }}</span>
    <span class="preview-size">{{ formatSize(file.size) }}</span>
    <span class="preview-type">{{ file.type || '(unknown)' }}</span>
  </div>
</template>

<style scoped>
.preview {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 10px 16px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  font-size: 0.85rem;
  flex-wrap: wrap;
}
.preview-name {
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 300px;
}
.preview-size {
  font-family: var(--mono);
  color: var(--text-secondary);
}
.preview-type {
  color: var(--text-tertiary);
  font-family: var(--mono);
  font-size: 0.8rem;
}
</style>
