<script setup lang="ts">
/**
 * 操作按钮组件
 *
 * 根据上传阶段（phase）控制按钮的可用状态：
 * - 开始上传：仅 selected 状态可用
 * - 暂停：仅 uploading 状态可用
 * - 恢复：仅 paused 状态可用（SDK 自动续传）
 * - 取消：uploading/paused 状态可用
 *
 * SDK 用法：
 * - 开始：调用 uploader.upload(file) 返回 UploadTask
 * - 暂停：调用 task.abort()（SDK 自动保存 checkpoint）
 * - 恢复：再次调用 upload() 同一文件（SDK 自动从 checkpoint 续传）
 * - 取消：调用 task.abort()
 */
import type { UploadPhase } from '../types';

const props = defineProps<{ phase: UploadPhase; startDisabled?: boolean }>();
const emit = defineEmits<{
  start: [];
  pause: [];
  resume: [];
  cancel: [];
}>();
</script>

<template>
  <div class="btn-row">
    <button
      class="btn btn-primary"
      :disabled="props.phase !== 'selected' || props.startDisabled"
      @click="emit('start')"
    >
      开始上传
    </button>
    <button
      class="btn"
      :disabled="props.phase !== 'uploading'"
      @click="emit('pause')"
    >
      暂停
    </button>
    <button
      class="btn"
      :disabled="props.phase !== 'paused'"
      @click="emit('resume')"
    >
      恢复
    </button>
    <button
      class="btn btn-danger"
      :disabled="props.phase !== 'uploading' && props.phase !== 'paused'"
      @click="emit('cancel')"
    >
      取消
    </button>
  </div>
</template>

<style scoped>
.btn-row {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.btn {
  font-size: 0.85rem;
  font-weight: 500;
  padding: 8px 20px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--surface);
  color: var(--text);
  cursor: pointer;
  transition: all .12s;
}
.btn:hover:not(:disabled) { border-color: var(--border-strong); box-shadow: var(--shadow-sm) }
.btn:active:not(:disabled) { transform: translateY(1px) }
.btn:disabled { opacity: .4; cursor: not-allowed }
.btn-primary { background: var(--accent); color: #fff; border-color: var(--accent) }
.btn-primary:hover:not(:disabled) { background: #1d4ed8; border-color: #1d4ed8 }
.btn-danger { color: var(--danger); border-color: #fca5a5; background: var(--danger-bg) }
.btn-danger:hover:not(:disabled) { background: #fee2e2 }

@media (max-width: 640px) {
  .btn-row { flex-direction: column }
  .btn { width: 100% }
}
</style>
