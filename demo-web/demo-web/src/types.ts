/**
 * Demo 内部类型定义
 *
 * 这些类型用于 Demo 的状态管理和 UI 展示，不是 SDK 的一部分。
 * SDK 的类型定义见 aliyun-vod-upload-sdk。
 */

// Timeline 步骤状态
export type StepStatus = 'pending' | 'running' | 'done' | 'error';

// Timeline 步骤
export interface TimelineStep {
  index: number;
  name: string;
  status: StepStatus;
  annotations: string[]; // 子状态标注，如"命中续传记录"
}

// 分片状态
export interface PartStatus {
  partNumber: number;
  partSize: number;
  status: 'completed' | 'failed';
}

// 上传阶段状态机
export type UploadPhase = 'idle' | 'selected' | 'uploading' | 'paused' | 'completed' | 'failed' | 'cancelled';

// 上传进度
export interface UploadProgress {
  percent: number;
  loaded: number;
  total: number;
}

// 环境检查项
export interface EnvironmentCheck {
  name: string;
  category: 'syntax' | 'api';
  pass: boolean;
  hint: string;
}
