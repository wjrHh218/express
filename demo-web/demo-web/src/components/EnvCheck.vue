<script setup lang="ts">
/**
 * 环境兼容性检查组件
 *
 * 在页面加载时自动检测浏览器是否支持 SDK 运行所需的 ES 语法和 Web API。
 * 帮助用户判断当前浏览器环境是否适合使用 SDK。
 *
 * 显示内容：
 * - SDK 版本号（从 aliyun-vod-upload-sdk 导入）
 * - User Agent 信息
 * - 环境检查结果（可折叠展开）
 *
 * 检测项目见 env-check.ts（11 项：5 项语法 + 6 项 API）
 */
import { ref, onMounted } from 'vue';
import { SDK_VERSION } from 'aliyun-vod-upload-sdk';
import { runChecks } from '../env-check';
import type { EnvironmentCheck } from '../types';

const checks = ref<EnvironmentCheck[]>([]);
const expanded = ref(false);
const allPass = ref(true);
const ua = navigator.userAgent;
const sdkVersion = SDK_VERSION;

onMounted(() => {
  checks.value = runChecks();
  allPass.value = checks.value.every(c => c.pass);
  if (!allPass.value) expanded.value = true;
});

const passCount = () => checks.value.filter(c => c.pass).length;
</script>

<template>
  <div class="env-section">
    <div class="title-row">
      <h1 class="title">VOD Upload SDK v2</h1>
      <span class="badge">v{{ sdkVersion }}</span>
    </div>

    <div class="ua">{{ ua }}</div>

    <div
      class="status-bar"
      :class="{ pass: allPass, fail: !allPass }"
      @click="expanded = !expanded"
    >
      <span v-if="allPass" class="status-icon">✓</span>
      <span v-else class="status-icon">✗</span>
      <span v-if="allPass">环境就绪 ({{ passCount() }}/{{ checks.length }})</span>
      <span v-else>环境检查未通过 ({{ passCount() }}/{{ checks.length }})</span>
      <span class="toggle">{{ expanded ? '▾' : '▸' }}</span>
    </div>

    <div v-if="expanded" class="check-list">
      <div
        v-for="c in checks"
        :key="c.name"
        class="check-item"
        :class="{ pass: c.pass, fail: !c.pass }"
      >
        <span class="check-icon">{{ c.pass ? '✓' : '✗' }}</span>
        <span class="check-name">{{ c.name }}</span>
        <span class="check-category">{{ c.category }}</span>
        <span v-if="!c.pass" class="check-hint">{{ c.hint }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.env-section { margin-bottom: 16px }
.title-row {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 4px;
}
.title {
  font-size: 1.4rem;
  font-weight: 600;
}
.badge {
  font-family: var(--mono);
  font-size: 0.7rem;
  font-weight: 500;
  color: var(--accent);
  background: var(--accent-light);
  padding: 2px 8px;
  border-radius: 4px;
}

.ua {
  font-family: var(--mono);
  font-size: 0.8rem;
  color: var(--text-tertiary);
  word-break: break-all;
  margin-bottom: 8px;
  line-height: 1.4;
}

.status-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: var(--radius);
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  user-select: none;
  transition: background .15s;
}
.status-bar.pass { background: var(--success-bg); color: var(--success); border: 1px solid #bbf7d0 }
.status-bar.fail { background: var(--danger-bg); color: var(--danger); border: 1px solid #fecaca }
.status-bar:hover { opacity: .9 }
.toggle { margin-left: auto; font-size: 0.7rem }

.check-list {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  margin-top: 6px;
  padding: 8px 12px;
}
.check-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 3px 0;
  font-size: 0.8rem;
  flex-wrap: wrap;
}
.check-icon { width: 16px; text-align: center; font-size: 0.75rem }
.check-item.pass .check-icon { color: var(--success) }
.check-item.fail .check-icon { color: var(--danger) }
.check-name { font-weight: 500 }
.check-category {
  font-family: var(--mono);
  font-size: 0.65rem;
  color: var(--text-tertiary);
  background: #f5f5f5;
  padding: 0 5px;
  border-radius: 3px;
}
.check-hint {
  font-size: 0.75rem;
  color: var(--danger);
  flex-basis: 100%;
  padding-left: 24px;
}
</style>
