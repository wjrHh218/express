import type { STSCredential } from 'aliyun-vod-upload-sdk';

/**
 * STS 凭证回调示例（前端直传模式）
 *
 * 与 getAuth 的区别：getAuth 是"后端换好 UploadAuth 再给前端"，getSTS 是"后端只给一行
 * STS 临时凭证，前端自己签名调 VOD OpenAPI"。适合没有后端、或想省掉那一跳的场景。
 *
 * 生产环境替换方案：换成你自己的后端接口（后端调 STS AssumeRole 返回临时凭证）：
 * ```ts
 * export async function demoGetSTS(): Promise<STSCredential> {
 *   const res = await fetch('/api/sts');
 *   const { AccessKeyId, AccessKeySecret, SecurityToken } = await res.json();
 *   return { accessKeyId: AccessKeyId, accessKeySecret: AccessKeySecret, securityToken: SecurityToken };
 * }
 * ```
 *
 * 注意返回的是三元组、不含 expiration——SDK 不主动判断 STS 凭证是否过期，
 * 只在 VOD 报 InvalidSecurityToken.Expired 时自动重新调用一次。
 */

// 阿里云官方 Demo 后端（仅供测试，生产环境请替换为自己的后端）
// http://127.0.0.1:3000/api/v1/video/getvod
// const STS_URL =
//   'https://demo-vod.cn-shanghai.aliyuncs.com/voddemo/CreateSecurityToken' +
//   '?BusinessType=vodai&TerminalType=pc&DeviceModel=iPhone9,2' +
//   '&UUID=59ECA-4193-4695-94DD-7E1247288&AppVersion=1.0.0';

const STS_URL = 'http://127.0.0.1:3000/api/v1/video/getvod';

export async function demoGetSTS(): Promise<STSCredential> {
  const res = await fetch(STS_URL);
  console.log('res:', res);

  if (!res.ok) throw new Error(`STS demo backend HTTP ${res.status}`);

  const { SecurityTokenInfo } = (await res.json()) as {
    SecurityTokenInfo: {
      AccessKeyId: string;
      AccessKeySecret: string;
      SecurityToken: string;
    };
  };

  return {
    accessKeyId: SecurityTokenInfo.AccessKeyId,
    accessKeySecret: SecurityTokenInfo.AccessKeySecret,
    securityToken: SecurityTokenInfo.SecurityToken,
  };
}
