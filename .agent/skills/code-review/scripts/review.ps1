<#
.SYNOPSIS
  express 工程静态审核扫描器。零依赖，PowerShell 7+。

.DESCRIPTION
  正则 + 文件级规则扫描，输出 `文件:行号 [级别] 规则ID 说明`。
  结果是「候选问题」，必须配合 .agent\skills\code-review\SKILL.md 的人工/模型复核。

.PARAMETER Project
  子项目目录名（如 express-fm）。不传则扫描工作区下所有含 package.json 的目录。

.PARAMETER Severity
  只输出指定级别，逗号分隔，如 P0,P1。默认全部。

.PARAMETER Path
  扫描根目录，默认脚本上溯的工作区根。

.EXAMPLE
  pwsh -File .agent\skills\code-review\scripts\review.ps1 -Project express-fm

.EXAMPLE
  pwsh -File .agent\skills\code-review\scripts\review.ps1 -Project express-fm -Severity P0,P1
#>
[CmdletBinding()]
param(
  [string]$Project,
  [string]$Severity = 'P0,P1,P2',
  [string]$Path
)

$ErrorActionPreference = 'Stop'

# ---------- 定位根目录 ----------
if (-not $Path) {
  # .agent\skills\code-review\scripts -> 上溯 4 层到 workspace root
  $Path = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..\..')).Path
}
if (-not (Test-Path -LiteralPath $Path)) { throw "扫描根目录不存在: $Path" }

$targets = @()
if ($Project) {
  $dir = Join-Path $Path $Project
  if (-not (Test-Path -LiteralPath $dir)) { throw "子项目不存在: $dir" }
  $targets = @(Get-Item -LiteralPath $dir)
} else {
  $targets = @(Get-ChildItem -LiteralPath $Path -Directory |
    Where-Object { Test-Path -LiteralPath (Join-Path $_.FullName 'package.json') })
}

$wantSev = $Severity.Split(',') | ForEach-Object { $_.Trim().ToUpper() } | Where-Object { $_ }

# ---------- 规则表 ----------
# Pattern  : 正则，编译时启用 (?m) 多行
# Require  : 文件内必须同时存在该正则，规则才生效（缩小范围）
# Where    : 额外断言，接收 [Match]，返回 $true 表示命中
# Files    : 只对匹配该通配的文件生效
$rules = @(
  @{ Id='R001'; Sev='P0'; Files='*.js'
     Msg='密钥硬编码在源码中（JWT secret / app secret），应改为 process.env 并确认 .env 未被提交'
     Pattern='(?m)^\s*(?:module\.exports\.)?(?:jwt_?secret|app_?secret|secret|uuid)\s*=\s*["''][^"'']{8,}["'']' }

  @{ Id='R002'; Sev='P0'; Files='*.js'
     Msg='用 md5/sha1 存密码，可被彩虹表破解，应改 bcrypt/argon2'
     Pattern='(?m)createHash\(\s*["''](?:md5|sha1)["'']' }

  @{ Id='R003'; Sev='P0'; Files='*.js'
     Msg='把 req.body/req.query/req.params 直接当查询条件 → NoSQL 注入（{"$ne":null} 可绕过校验），应显式取字段'
     Pattern='(?m)\b(?:findOne|find|findById|updateOne|updateMany|findOneAndUpdate|findByIdAndUpdate|deleteOne|deleteMany)\s*\(\s*req\.(?:body|query|params)\b' }

  @{ Id='R004'; Sev='P0'; Files='*.js'
     Msg='分支内返回响应后没有 return/next，会继续执行后续逻辑并触发 ERR_HTTP_HEADERS_SENT'
     Pattern='(?m)if\s*\([^)]*\)\s*\{[ \t]*\r?\n[ \t]*res\.[^\r\n]*\r?\n[ \t]*\}'
     Require='(?m)\bnext\s*\(' }

  @{ Id='R005'; Sev='P0'; Files='*.js'
     Msg='日志打印了 authorization / password / token 等凭据'
     Pattern='(?mi)console\.(?:log|info|debug)\([^)]*(?:authorization|password|token)' }

  @{ Id='R006'; Sev='P0'; Files='*.js'
     Msg='SQL 字符串拼接，存在注入风险'
     Pattern='(?mi)(?:SELECT|INSERT|UPDATE|DELETE)\s[^"'']*\$\{' }

  @{ Id='R007'; Sev='P1'; Files='*.js'
     Msg='Schema default 传入了 Date.now() 的返回值，所有文档会共享同一时间戳，应写 default: Date.now（不加括号）'
     Pattern='(?m)default\s*:\s*Date\.now\(\s*\)' }

  @{ Id='R008'; Sev='P1'; Files='*.js'
     Msg='写操作路由第二个参数不是鉴权中间件，可能未授权可访问'
     Pattern='(?m)\.(?:delete|put|patch)\s*\(\s*["''][^"'']+["'']\s*,\s*([A-Za-z_$][\w.$]*)'
     Where={ param($m) $m.Groups[1].Value -notmatch '(?i)auth|verify|token|guard|validate|middleware' } }

  @{ Id='R009'; Sev='P1'; Files='*.js'
     Msg='空 catch 吞掉异常，出错时无任何线索'
     Pattern='(?m)catch\s*(?:\([^)]*\))?\s*\{\s*(?://[^\r\n]*\s*)?\}' }

  @{ Id='R010'; Sev='P1'; Files='*.js'
     Msg='HTTP 状态码误用：402 是 Payment Required，认证失败应为 401'
     Pattern='(?m)status\(\s*402\s*\)' }

  @{ Id='R011'; Sev='P2'; Files='*.js'
     Msg='数据库连接串硬编码；本地 127.0.0.1/localhost 可忽略，指向内网或含账号密码时必须移入环境变量'
     Pattern='(?mi)["''](?:mongodb|mysql|postgres|redis)://[^"'']{6,}["'']' }

  @{ Id='R012'; Sev='P2'; Files='*.js'
     Msg='express.urlencoded() 未指定 extended，行为依赖版本，建议显式声明'
     Pattern='(?m)express\.urlencoded\(\s*\)' }

  @{ Id='R013'; Sev='P2'; Files='*.js'
     Msg='调试日志残留'
     Pattern='(?m)^\s*console\.(?:log|info|debug)\(' }

  @{ Id='R014'; Sev='P2'; Files='*.js'
     Msg='TODO/FIXME 未处理'
     Pattern='(?m)\b(?:TODO|FIXME|XXX)\b' }

  @{ Id='R015'; Sev='P2'; Files='*.js'
     Msg='路由命名用复数动词化，建议统一单复数与语义（如 /registers → /register）'
     Pattern='(?m)\.(?:get|post|put|delete|patch)\s*\(\s*["''][^"'']*(?:registers|logins|lists)["'']' }
)

$excludeRe = '\\(?:node_modules|\.git|dist|build|coverage|\.next|\.agent)\\|\.min\.js$'
$findings = New-Object System.Collections.Generic.List[object]

function Get-LineNumber {
  param([string]$Text, [int]$Index)
  if ($Index -le 0) { return 1 }
  return ([regex]::Matches($Text.Substring(0, $Index), "`n")).Count + 1
}

function Add-Finding {
  param($File, $Line, $Sev, $Id, $Msg, $Text)
  $findings.Add([pscustomobject]@{
    Sev   = $Sev
    Id    = $Id
    File  = $File
    Line  = $Line
    Msg   = $Msg
    Snippet = ($Text -replace '\s+', ' ').Trim()
  })
}

foreach ($t in $targets) {
  $rootName = $t.Name
  $files = Get-ChildItem -LiteralPath $t.FullName -Recurse -File -Include *.js,*.mjs,*.cjs -ErrorAction SilentlyContinue |
    Where-Object { $_.FullName -notmatch $excludeRe }

  $hasErrorHandler = $false
  $hasListen = $false
  $appFiles = @()

  foreach ($f in $files) {
    $rel = "$rootName/" + $f.FullName.Substring($t.FullName.Length + 1) -replace '\\', '/'
    $text = Get-Content -LiteralPath $f.FullName -Raw -Encoding utf8
    if ($null -eq $text) { $text = '' }

    # 注释预处理：把注释字符替换为空格（保留换行），索引与行号不变，避免匹配到注释里的示例代码
    $scanText = [regex]::Replace($text, '(?s)/\*.*?\*/', { param($m) ($m.Value -replace '[^\r\n]', ' ') })
    $scanText = [regex]::Replace($scanText, '(?m)^([ \t]*)//[^\r\n]*', { param($m) ($m.Value -replace '[^\r\n]', ' ') })

    # 文件级：空文件
    if ($f.Length -eq 0) {
      Add-Finding $rel 1 'P2' 'R016' '空文件（0 字节），确认是否为占位或应删除' ''
    }

    if ($scanText -match '(?m)^\s*(?:const|let|var)\s+\w+\s*=\s*express\s*\(|require\(\s*["'']express["'']\s*\)') { $appFiles += $f.FullName }
    if ($scanText -match '(?m)app\.listen\s*\(') { $hasListen = $true }
    if ($scanText -match '(?m)\(\s*err(?:or)?\s*,\s*req\s*,\s*res\s*,\s*next\s*\)') { $hasErrorHandler = $true }

    foreach ($r in $rules) {
      if ($r.Files -and -not ($f.Name -like $r.Files)) { continue }
      if ($r.Require -and $scanText -notmatch $r.Require) { continue }

      $ms = [regex]::Matches($scanText, $r.Pattern)
      foreach ($m in $ms) {
        if ($r.Where) {
          $ok = & $r.Where $m
          if (-not $ok) { continue }
        }
        $line = Get-LineNumber -Text $scanText -Index $m.Index
        $snippet = $text.Substring($m.Index, [Math]::Min($m.Length, $text.Length - $m.Index))
        Add-Finding $rel $line $r.Sev $r.Id $r.Msg $snippet
      }
    }
  }

  # 文件级：缺全局错误处理中间件
  if ($hasListen -and -not $hasErrorHandler) {
    $appRel = "$rootName/" + ([System.IO.Path]::GetFileName($appFiles[0])) -replace '\\', '/'
    if (-not $appFiles -or $appFiles.Count -eq 0) { $appRel = "$rootName/app.js" }
    Add-Finding $appRel 1 'P1' 'R017' '无全局错误处理中间件 (err, req, res, next)，异常会以默认 HTML + 堆栈返回客户端' ''
  }
}

# ---------- 输出 ----------
$filtered = $findings | Where-Object { $wantSev -contains $_.Sev } |
  Sort-Object @{ Expression={ switch ($_.Sev) { 'P0' {0} 'P1' {1} default {2} } } }, File, Line

if (-not $filtered) {
  Write-Host "未发现 $Severity 级问题（正则扫描范围有限，仍需人工复核）。" -ForegroundColor Green
  exit 0
}

$filtered | ForEach-Object {
  $color = switch ($_.Sev) { 'P0' { 'Red' } 'P1' { 'Yellow' } default { 'DarkGray' } }
  $where = "$($_.File):$($_.Line)"
  Write-Host ("{0,-4} {1,-5} {2}" -f $_.Sev, $_.Id, $where) -ForegroundColor $color -NoNewline
  Write-Host "  $($_.Msg)"
  if ($_.Snippet) { Write-Host "        > $($_.Snippet)" -ForegroundColor DarkGray }
}

$stat = $filtered | Group-Object Sev | Sort-Object Name
Write-Host ''
Write-Host ('汇总: ' + (($stat | ForEach-Object { "$($_.Name) x$($_.Count)" }) -join '  ')) -ForegroundColor Cyan
Write-Host '提示: 以上为候选问题，请按 SKILL.md 逐条读原文确认后出报告。' -ForegroundColor DarkCyan

if ($stat | Where-Object { $_.Name -eq 'P0' }) { exit 1 } else { exit 0 }
