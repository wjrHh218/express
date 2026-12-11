<script setup lang="ts">
/**
 * 上传错误卡片
 *
 * 展示上传失败时的错误信息，帮助用户诊断问题：
 * - 错误码: SDK 定义的结构化错误码（如 UPLOAD.AUTH.GET_AUTH_FAILED）
 * - 错误描述: 人类可读的错误信息
 * - 修复建议: 针对该错误的修复建议
 * - 排查 ID: uploadTaskId，用于联系技术支持时追踪日志
 *
 * 数据来源：SDK 抛出的 UploadError 异常
 *
 * 错误处理示例：
 * ```ts
 * try {
 *   await uploader.upload(file);
 * } catch (e) {
 *   if (e instanceof UploadError) {
 *     console.error(e.code, e.message, e.suggestion);
 *   }
 * }
 * ```
 *
 * 支持复制完整错误信息到剪贴板，方便用户提交工单
 */
import { UploadError } from 'aliyun-vod-upload-sdk';

const props = defineProps<{ error: UploadError }>();

/** 构建用于复制的完整错误文本 */
function buildErrorText(): string {
  const lines = [
    `错误码: ${props.error.code}`,
    `错误描述: ${props.error.message}`,
    `修复建议: ${props.error.suggestion || '（待 SDK 补全）'}`,
  ];
  if (props.error.uploadTaskId) {
    lines.push(`排查 ID: ${props.error.uploadTaskId}`);
  }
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
  <div class="card error">
    <div class="card-header">
      <span class="card-title">上传失败</span>
      <button class="copy-btn" @click="copy(buildErrorText())">复制</button>
    </div>
    <table class="card-table"><tbody>
      <tr>
        <td class="label">错误码</td>
        <td class="value mono code-tag">{{ error.code }}</td>
      </tr>
      <tr>
        <td class="label">错误描述</td>
        <td class="value">{{ error.message }}</td>
      </tr>
      <tr>
        <td class="label">修复建议</td>
        <td class="value suggestion">
          {{ error.suggestion || '（待 SDK 补全）' }}
        </td>
      </tr>
      <tr v-if="error.uploadTaskId">
        <td class="label">排查 ID</td>
        <td class="value mono">{{ error.uploadTaskId }}</td>
      </tr>
    </tbody></table>
  </div>
</template>

<style scoped>
.card {
  border-radius: var(--radius);
  padding: 16px;
}
.card.error {
  background: var(--danger-bg);
  border: 1px solid #fecaca;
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
  color: var(--danger);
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
  width: 80px;
  white-space: nowrap;
}
.value { color: var(--text) }
.value.mono { font-family: var(--mono); font-size: 0.8rem; word-break: break-all }
.code-tag { font-weight: 600; color: var(--danger) }
.suggestion { color: var(--text-secondary); font-style: italic }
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
