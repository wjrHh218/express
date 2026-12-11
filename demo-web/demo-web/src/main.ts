import { createApp } from 'vue';
import App from './App.vue';

/**
 * Demo 应用入口
 *
 * 这是 VOD Upload SDK v2 体验 Demo，展示：
 * - 完整的上传流程（文件校验 → 鉴权 → 分片上传 → 完成）
 * - 环境兼容性检查
 * - 断点续传（暂停/恢复）
 * - 错误诊断与建议
 *
 * 核心 SDK 用法见 App.vue
 */
createApp(App).mount('#app');
