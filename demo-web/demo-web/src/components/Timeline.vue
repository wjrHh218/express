<script setup lang="ts">
/**
 * 上传流程可视化组件
 *
 * 展示 SDK 上传的 6 个关键步骤，帮助用户理解上传过程中发生了什么：
 * 1. 文件校验 - 检查文件是否有效
 * 2. 读取 Checkpoint - 检查是否有断点续传记录
 * 3. 获取鉴权 - 调用 getAuth 获取上传凭证
 * 4. 构造上传器 - 初始化 OSS 上传器
 * 5. 分片上传 - 上传文件分片
 * 6. 上传完成 - 文件上传成功
 *
 * 每个步骤有 4 种状态：
 * - pending: 未开始（灰色）
 * - running: 进行中（蓝色，带闪烁动画）
 * - done: 已完成（绿色）
 * - error: 出错（红色）
 *
 * 数据来源：SDK 的 onReport 事件回调
 * 通过 timeline.ts 中的 handleReportEvent 转换事件为 UI 状态
 */
import type { TimelineStep, PartStatus } from '../types';

defineProps<{
  steps: TimelineStep[];
  parts: PartStatus[];
}>();

const statusIcon: Record<TimelineStep['status'], string> = {
  pending: '○',
  running: '●',
  done: '✓',
  error: '✗',
};
</script>

<template>
  <div class="timeline">
    <div
      v-for="step in steps"
      :key="step.index"
      class="step"
      :class="step.status"
    >
      <div class="step-header">
        <span class="step-icon" :class="{ spin: step.status === 'running' }">
          {{ statusIcon[step.status] }}
        </span>
        <span class="step-number">{{ step.index }}.</span>
        <span class="step-name">{{ step.name }}</span>
      </div>
      <!-- 子状态标注（如"命中续传记录"、"凭证已刷新"等） -->
      <div v-if="step.annotations.length" class="annotations">
        <span v-for="(a, i) in step.annotations" :key="i" class="annotation">
          {{ a }}
        </span>
      </div>
      <!-- 分片上传步骤显示分片统计摘要 -->
      <div v-if="step.index === 5 && parts.length > 0" class="part-summary-line">
        <span>已完成 {{ parts.filter(p => p.status === 'completed').length }} 个分片</span>
        <span v-if="parts.some(p => p.status === 'failed')" class="part-failed">
          ，失败 {{ parts.filter(p => p.status === 'failed').length }} 个
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.timeline {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 12px 16px;
}
.step {
  padding: 6px 0;
  border-bottom: 1px solid #f5f5f5;
}
.step:last-child { border-bottom: none }
.step-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
}
.step-icon {
  width: 20px;
  text-align: center;
  font-size: 0.85rem;
}
.step-number {
  color: var(--text-tertiary);
  font-family: var(--mono);
  font-size: 0.8rem;
  min-width: 20px;
}
.step-name { font-weight: 500 }

.step.pending .step-icon { color: var(--text-tertiary) }
.step.running .step-icon { color: var(--accent) }
.step.done .step-icon { color: var(--success) }
.step.error .step-icon { color: var(--danger) }
.step.done .step-name { color: var(--success) }
.step.error .step-name { color: var(--danger) }

.spin { animation: pulse 1s ease-in-out infinite }
@keyframes pulse { 0%, 100% { opacity: 1 } 50% { opacity: .3 } }

.annotations {
  padding-left: 48px;
  margin-top: 2px;
}
.annotation {
  display: inline-block;
  font-size: 0.75rem;
  color: var(--text-secondary);
  background: #f5f5f5;
  padding: 1px 8px;
  border-radius: 3px;
  margin-right: 6px;
  margin-bottom: 2px;
}

.part-summary-line {
  padding-left: 48px;
  margin-top: 2px;
  font-size: 0.8rem;
  color: var(--text-secondary);
}
.part-failed { color: var(--danger) }
</style>
