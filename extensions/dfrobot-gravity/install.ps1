# Install the DFRobot mPython custom extension(s) described by the
# block_other_data.json beside this script into the current user's mPython
# profile.  No administrator rights are required and the mPython application
# files are never touched.
#
# A per-device ZIP contains exactly one entry, so install.cmd adds one
# extension.  The root folder (all entries) can still install every extension
# while keeping them as independent entries in mPython's extension list.
$ErrorActionPreference = 'Stop'

$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$userHome = $env:USERPROFILE
if (-not $userHome) { $userHome = [Environment]::GetFolderPath('UserProfile') }
if (-not $userHome) { throw '无法确定当前用户目录（USERPROFILE）。' }

$mPythonHome = Join-Path $userHome '.mPython'
$resources = Join-Path $mPythonHome 'resources'
$target = Join-Path $resources 'blockly_other'
$metadataPath = Join-Path $target 'block_other_data.json'
$sourceRoot = Join-Path $here 'blockly_other'
$manifestPath = Join-Path $here 'block_other_data.json'

Write-Host ''
Write-Host '=== DFRobot mPython 自制扩展安装 ==='
Write-Host "安装到：$target"

if (-not (Test-Path -LiteralPath $sourceRoot)) { throw "扩展文件不完整：找不到 $sourceRoot。请确认 ZIP 已完整解压。" }
if (-not (Test-Path -LiteralPath $manifestPath)) { throw '扩展文件不完整：缺少 block_other_data.json。' }

$newEntries = @()
try {
  $parsedNew = Get-Content -Raw -Encoding UTF8 -LiteralPath $manifestPath | ConvertFrom-Json
  foreach ($item in $parsedNew) { if ($null -ne $item) { $newEntries += $item } }
} catch { throw 'block_other_data.json 不是有效的 JSON；未做任何修改。' }
if ($newEntries.Count -eq 0) { throw 'block_other_data.json 中没有扩展条目；未做任何修改。' }
$ids = @($newEntries | ForEach-Object { $_.id })
if ($ids.Count -eq 0) { throw 'block_other_data.json 中没有有效的扩展 id；未做任何修改。' }

foreach ($id in $ids) {
  if (-not $id -or $id -notmatch '^[A-Za-z0-9_]+$') { throw "扩展 id 不合法：$id" }
  if (-not (Test-Path -LiteralPath (Join-Path $sourceRoot $id))) { throw "扩展文件不完整：缺少 $id 文件夹。" }
}

New-Item -ItemType Directory -Force -Path $target | Out-Null
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
if (Test-Path -LiteralPath $metadataPath) {
  $backup = "$metadataPath.bak-$stamp"
  Copy-Item -LiteralPath $metadataPath -Destination $backup -Force
  Write-Host "已备份原扩展登记表：$backup"
}

foreach ($id in $ids) {
  $dest = Join-Path $target $id
  if (Test-Path -LiteralPath $dest) { Remove-Item -LiteralPath $dest -Recurse -Force }
  Copy-Item -LiteralPath (Join-Path $sourceRoot $id) -Destination $dest -Recurse -Force
}

$existing = @()
if (Test-Path -LiteralPath $metadataPath) {
  $raw = Get-Content -Raw -Encoding UTF8 -LiteralPath $metadataPath
  if ($raw -and $raw.Trim().Length -gt 0) {
    # Windows PowerShell 5.1's ConvertFrom-Json emits a JSON array as one
    # object; enumerate it explicitly so our filtering sees each entry.
    try {
      $parsedExisting = $raw | ConvertFrom-Json
      foreach ($item in $parsedExisting) { if ($null -ne $item) { $existing += $item } }
    }
    catch { throw "现有 block_other_data.json 不是有效的 JSON 数组；已保留原备份 $backup，未修改它。请修复或删除该文件后重试。" }
  }
}
$merged = @()
foreach ($item in $existing) {
  if ($item -and ($ids -notcontains $item.id)) { $merged += $item }
}
foreach ($item in $newEntries) { $merged += $item }

$json = ConvertTo-Json -InputObject @($merged) -Depth 12
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($metadataPath, $json, $utf8NoBom)

Write-Host '已登记的扩展：'
foreach ($item in $newEntries) { Write-Host "  - $($item.id)：$($item.title)（扩展分类 $($item.type)）" }
$running = @(Get-Process -Name 'mPython' -ErrorAction SilentlyContinue)
if ($running.Count -gt 0) {
  Write-Host ''
  Write-Host '注意：mPython 当前正在运行。请完全退出 mPython 后重新打开，新扩展才会载入。' -ForegroundColor Yellow
} else {
  Write-Host '安装完成。重新打开 mPython，在「扩展」中查看新扩展。'
}
Write-Host '卸载：运行同目录的 uninstall.cmd / uninstall.ps1。'
Write-Host ''
