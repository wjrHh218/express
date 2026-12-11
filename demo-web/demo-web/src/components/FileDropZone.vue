<script setup lang="ts">
/**
 * 文件选择区组件
 *
 * 支持两种选择方式：
 * 1. 点击选择 - 通过隐藏的 input[type="file"] 触发系统文件选择器
 * 2. 拖拽选择 - 监听 dragover/drop 事件
 *
 * SDK 用法：
 * - 选择文件后传递给 uploader.upload(file) 开始上传
 * - SDK 会自动检测文件类型（图片/视频）并调用对应的鉴权接口
 */
import { ref } from 'vue';

const emit = defineEmits<{ 'file-selected': [file: File] }>();
const dragging = ref(false);

function handleFiles(files: FileList | null) {
  if (files?.[0]) emit('file-selected', files[0]);
}

function onDrop(e: DragEvent) {
  dragging.value = false;
  handleFiles(e.dataTransfer?.files ?? null);
}
</script>

<template>
  <div
    class="drop-zone"
    :class="{ dragging }"
    @dragover.prevent="dragging = true"
    @dragleave="dragging = false"
    @drop.prevent="onDrop"
  >
    <input
      type="file"
      class="file-input"
      @change="handleFiles(($event.target as HTMLInputElement).files)"
    />
    <p class="drop-text"><strong>点击选择</strong>或拖入文件</p>
    <p class="drop-hint">支持视频 / 图片；开启「辅助媒资」后也可上传字幕 / 水印 / 素材</p>
  </div>
</template>

<style scoped>
.drop-zone {
  border: 2px dashed var(--border-strong);
  border-radius: var(--radius);
  padding: 32px 20px;
  text-align: center;
  cursor: pointer;
  position: relative;
  transition: border-color .15s, background .15s;
}
.drop-zone:hover, .drop-zone.dragging {
  border-color: var(--accent);
  background: var(--accent-light);
}
.file-input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}
.drop-text {
  font-size: 0.95rem;
  color: var(--text-secondary);
  margin-bottom: 4px;
}
.drop-text strong { color: var(--accent) }
.drop-hint {
  font-size: 0.8rem;
  color: var(--text-tertiary);
}
</style>
