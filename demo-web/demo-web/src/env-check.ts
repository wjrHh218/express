import type { EnvironmentCheck } from './types';

/**
 * 环境兼容性检查模块
 *
 * SDK 构建目标是 Chrome 60+，但实际运行依赖一些特定的 ES 语法和 Web API。
 * 这个模块在页面加载时自动检测，帮助用户判断当前浏览器是否支持 SDK。
 *
 * 检测分两类：
 * 1. ES 语法 - 通过 eval 探测，SyntaxError 表示不支持
 * 2. Web API - 通过 typeof 检测全局对象
 *
 * 注意：这些检查仅用于 Demo 展示，不影响 SDK 实际运行。
 * 生产环境建议通过 Babel polyfill 或浏览器版本提示来处理兼容性。
 */

/**
 * 检测 ES 语法支持
 * 通过 new Function() 动态执行代码，捕获 SyntaxError
 */
function checkSyntax(name: string, code: string, hint: string): EnvironmentCheck {
  try {
    new Function(code)();
    return { name, category: 'syntax', pass: true, hint: '' };
  } catch {
    return { name, category: 'syntax', pass: false, hint };
  }
}

/**
 * 检测 Web API 支持
 * 检查全局对象是否存在
 */
function checkApi(name: string, test: () => boolean, hint: string): EnvironmentCheck {
  try {
    return { name, category: 'api', pass: test(), hint: test() ? '' : hint };
  } catch {
    return { name, category: 'api', pass: false, hint };
  }
}

/**
 * 执行全部环境检查
 * 返回 11 项检查结果（5 项语法 + 6 项 API）
 */
export function runChecks(): EnvironmentCheck[] {
  return [
    // ES 语法检测（SDK 构建目标 Chrome 60+，以下语法必须支持）
    checkSyntax('Arrow Function', 'return (()=>1)()', '不支持箭头函数（需要 Chrome 45+）'),
    checkSyntax('Promise', 'return typeof Promise === "function"', '不支持 Promise（需要 Chrome 32+）'),
    checkSyntax('class', 'class A{}; return true', '不支持 class 语法（需要 Chrome 49+）'),
    checkSyntax('async/await', 'return (async()=>1)()', '不支持 async/await（需要 Chrome 55+）'),
    checkSyntax('Object spread', 'return ({...{a:1}}).a', '不支持对象展开运算符（需要 Chrome 60+）'),

    // Web API 检测（SDK 运行时依赖）
    checkApi('File', () => typeof File === 'function', 'File API 不可用，无法选择文件'),
    checkApi('fetch', () => typeof fetch === 'function', 'fetch API 不可用，鉴权请求将失败'),
    checkApi('AbortController', () => typeof AbortController === 'function', 'AbortController 不可用，无法取消上传'),
    checkApi('XMLHttpRequest', () => typeof XMLHttpRequest === 'function', 'XMLHttpRequest 不可用，上传将失败'),
    checkApi('localStorage', () => typeof localStorage !== 'undefined', 'localStorage 不可用，断点续传功能将无法工作'),
    checkApi('performance.now', () => typeof performance?.now === 'function', 'performance.now 不可用，耗时统计将失效'),
  ];
}
