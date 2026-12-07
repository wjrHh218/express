---
name: code-review
description: 对 express 系列工程做结构化代码审核，覆盖鉴权、注入、密钥、错误处理、数据一致性。输出带 文件:行号 的分级问题单，可直接转 issue 或 PR 评论。
version: 1.0.0
scope: E:\MSKJ\Project\express
---

# 代码审核

## 何时使用

命中任意一条就走本技能：

- 用户说「审核 / review / 看看有没有问题 / 合并前检查一下」
- 新增或修改了 `router/`、`controller/`、`middleware/`、`model/` 下的文件
- 改动涉及 `req.body`、`req.query`、`req.params`、`jwt`、`password`、`mongoose` 查询
- 提 PR 前自查

不适用：纯样式/文案改动、`node_modules`、`yarn.lock`、`package-lock.json`。

## 执行流程

严格按顺序，不要跳步：

1. **跑脚本拿基线**
   ```powershell
   pwsh -File .agent\skills\code-review\scripts\review.ps1 -Project express-fm
   ```
   脚本负责机械可判定的规则（正则/文件级），结果是**候选问题**，不是结论。
2. **逐条读原文确认**：对脚本报出的每一处，用 `read_file` 读该位置前后 20 行，判断是真问题还是误报。
3. **补脚本查不到的问题**：逻辑错误、事务一致性、越权访问、并发竞态、N+1 查询。这部分只能靠读代码。
4. **按模板出报告**，问题按 P0 → P1 → P2 排序，同类合并。
5. **给修复方案**：每条问题必须附最小改动片段，不写「建议优化」这种空话。

## 分级

| 级别 | 判定 | 处理 |
| --- | --- | --- |
| P0 | 可被利用的安全漏洞、会导致线上报错/数据损坏 | 必须修复才能合并 |
| P1 | 明确的 bug、缺校验、弱加密、日志泄漏 | 本次迭代内修 |
| P2 | 可维护性、约定不一致、死代码、调试残留 | 可延后，记 issue |

不确定严重度时按**低一级**报，并在结论里说明「需人工确认」。

## 检查清单

### 鉴权与权限
- 需要登录的路由是否都挂了 `verifyToken`，逐个路由核对，不能只看同文件里有一个就算
- 中间件里「返回响应」后是否 `return`，否则会继续执行 `next()` 之后的逻辑，触发 `ERR_HTTP_HEADERS_SENT`
- token 解析是否容忍 `Bearer ` 缺失、大小写、多空格
- 写操作（delete/put/patch）是否校验了「当前用户是否有权操作该资源」，而不是只校验登录

### 注入
- `findOne(req.body)`、`find(req.query)` 这类**把请求对象直接当查询条件**——NoSQL 注入，`{"$ne": null}` 可绕过
- `$where`、`$expr` 是否接收了用户输入
- 原生 SQL 是否字符串拼接（用 `?` 或命名参数）

### 密钥与敏感数据
- JWT secret、数据库连接串、第三方 appkey 是否硬编码在源码里（应在 `.env` + `process.env`，且 `.env` 进 `.gitignore`）
- secret 被替换时是否所有已签发 token 立即失效（说明 secret 就是唯一吊销手段）
- 密码哈希是否用了 md5/sha1（必须改 bcrypt/argon2，加盐 + 慢哈希）
- `console.log` 是否打印了 `authorization`、`password`、完整用户对象
- 接口返回体是否把 `password`、`__v`、内部字段吐给前端（注意 `select: false` 只影响默认查询，`toJSON` 之后仍可能带出）

### 错误处理
- 每个 `async` controller 是否可能抛错，是否有全局 `(err, req, res, next)` 错误中间件兜底
- Express 5 会自动转发 async 错误，但**没有错误中间件就等于把堆栈暴露给客户端**
- 唯一键冲突、校验失败、数据库断连是否映射成了可读的业务错误码
- `catch` 里是否吞掉了异常（空 catch）

### 数据一致性
- `Schema` 里 `default: Date.now()` 少写箭头函数 → 所有文档共享同一个时间戳（`default: Date.now` 才对）
- `updateAt` 是否真的在更新时刷新（`pre('save')` 或 `timestamps: true`）
- 唯一约束是否在 Schema 上声明了 `unique: true`，还是只靠应用层 `findOne` 查重（并发下会写重）

### 约定
- HTTP 状态码是否用对：认证失败 `401`、无权限 `403`、参数错误 `400`/`422`、业务失败 `400`；不要用 `402`
- 路由命名是否单复数一致、动词是否用对
- 是否残留 `TODO` / 注释掉的代码块 / 0 字节空文件

## 输出格式

固定模板，方便直接贴进 PR：

```md
## 代码审核报告
范围：express-fm（router/ controller/ middleware/ model/ util/）
结论：不通过（P0 × 2、P1 × 5、P2 × 7）

### P0

1. `util/jwt.js:12` 无 token 时未 return
   - 现象：`if (!token)` 分支只返回 402，函数继续执行 `verify(null)`，进入 catch 再次 `res.json()` → `ERR_HTTP_HEADERS_SENT`
   - 修复：
     ```js
     if (!token) {
       return res.status(401).json({ error: "请传入token" });
     }
     ```

### P1
...

### P2
...
```

## 边界

- 脚本是**正则匹配**，会漏也会误报（例如注释里的 `console.log`）。每条必须人/模型读原文复核后才能进报告。
- 不做性能压测、不做依赖漏洞扫描（那是 `npm audit` / `snyk` 的活）。
- 只审核改动涉及的目录时，在报告开头注明「未覆盖范围」。
- 发现的 P0 如果已存在于线上且难当场修，先标「已知风险」并给出临时缓解措施（如网关层拦截），不要静默放过。
