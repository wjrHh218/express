# VOD Upload SDK v2 — 体验 Demo

在浏览器中快速体验阿里云 VOD 上传 SDK v2 的完整上传流程，零配置即可运行。

## 启动

```bash
npm install
npm run dev
```

浏览器打开 `http://localhost:5173`。


## 替换鉴权

默认使用阿里云公网测试后端，无需自建。替换为自己的后端时，编辑 `src/get-auth.ts`：

```ts
import type { AuthContext, AuthResult } from 'aliyun-vod-upload-sdk';

export async function demoGetAuth(ctx: AuthContext): Promise<AuthResult> {
  // 将整个 ctx 透传给你的后端，后端调用阿里云 VOD OpenAPI 后返回原始 JSON
  const res = await fetch('YOUR_BACKEND_URL', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(ctx),
  });
  return await res.json();
}
```

## 基础 API

```ts
import { createUploader, UploadError } from 'aliyun-vod-upload-sdk';

// 1. 创建 uploader
const uploader = createUploader({
  getAuth: demoGetAuth,
});

// 2. 上传文件
try {
  const result = await uploader.upload(file);
  console.log('成功', result.videoId);
} catch (e) {
  if (e instanceof UploadError) {
    console.error('失败', e.code, e.message, e.suggestion);
  }
}

// 3. 销毁（页面卸载时调用）
uploader.dispose();
```

## 切换鉴权模式

页面顶部有「后端换凭证（getAuth） / 前端直传（getSTS）」切换。两者的差别：

| 模式 | 回调 | 谁来调 VOD OpenAPI | 必填配置 |
|---|---|---|---|
| 后端换凭证 | `getAuth` | 你的后端 | — |
| 前端直传 | `getSTS` | 浏览器里的 SDK（自带 V3 签名） | `region` |

前端直传模式的回调实现见 `src/get-sts.ts`：只需返回 STS 临时凭证三元组
（`accessKeyId` / `accessKeySecret` / `securityToken`），SDK 会用它签名调
`CreateUploadVideo` / `CreateUploadImage` / `CreateUploadAttachedMedia` /
`RefreshUploadVideo`，并把拿到的 `UploadAuth` / `UploadAddress` 解出来续上 OSS
上传与断点续传。

## 体验辅助媒资（水印 / 字幕 / 素材）

页面上勾选「上传辅助媒资（水印 / 字幕 / 素材）」并选一种业务类型，再选一个文件
（如 `.srt` 字幕、png 水印图、zip 素材），`upload()` 就会带上 `meta.businessType`
走 `CreateUploadAttachedMedia` 链路，成功后结果卡片会显示 `mediaId`。

- **请用「前端直传（getSTS）」模式体验**：公网 demo 后端没有
  `CreateUploadAttachedMedia` 端点，getAuth 模式下 SDK 会明确报错并提示切换模式
  （勾选辅助媒资后「开始上传」按钮在 getAuth 模式下会被禁用）
- 该链路**不参与断点续传**：VOD 没有对应的 Refresh 接口，中断后重传是全新一次
  Create（新 `MediaId`），Timeline 里「读取 Checkpoint」会标注「跳过（辅助媒资无
  续传接口）」
- 上传的文件会落在 demo 账号的「素材 / 字幕 / 水印」分类下，而不是「视频」分类

> ⚠️ 前端直传模式需要 SDK **≥ 2.1.0**（`getSTS` 是 011 切片新增的入口）。
> 若 `npm install` 装到的是更早的版本，`getSTS` 会被忽略，`createUploader`
> 不会立即报错，但首次调用 `upload()` 时会以
> `UPLOAD.AUTH.GET_AUTH_FAILED: this.getAuth is not a function` 失败——升级 SDK 即可。
