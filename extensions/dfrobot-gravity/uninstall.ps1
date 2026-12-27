# Remove only the extension(s) listed in the block_other_data.json beside this
# script.  Other custom extensions and their block_other_data.json entries are
# kept.  A per-device package uninstalls exactly that device; the root folder
# uninstalls all DFRobot devices built from this repository.
$ErrorActionPreference = 'Stop'

$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$userHome = $env:USERPROFILE
if (-not $userHome) { $userHome = [Environment]::GetFolderPath('UserProfile') }
if (-not $userHome) { throw '无法确定当前用户目录（USERPROFILE）。' }

$target = Join-Path $userHome '.mPython\resources\blockly_other'
$metadataPath = Join-Path $target 'block_other_data.json'
$manifestPath = Join-Path $here 'block_other_data.json'

if (-not (Test-Path -LiteralPath $manifestPath)) { throw '缺少 block_other_data.json，无法确定要卸载哪些扩展。' }
$entries = @()
try {
  $parsed = Get-Content -Raw -Encoding UTF8 -LiteralPath $manifestPath | ConvertFrom-Json
  foreach ($item in $parsed) { if ($null -ne $item) { $entries += $item } }
} catch { throw 'block_other_data.json 不是有效的 JSON；未做任何修改。' }
$ids = @($entries | ForEach-Object { $_.id })
if ($ids.Count -eq 0) { throw 'block_other_data.json 中没有扩展 id；未做任何修改。' }

Write-Host ''
Write-Host '=== 卸载 DFRobot mPython 自制扩展 ==='
Write-Host "目标目录：$target"

foreach ($id in $ids) {
  if (-not $id -or $id -notmatch '^[A-Za-z0-9_]+$') { continue }
  $dest = Join-Path $target $id
  if (Test-Path -LiteralPath $dest) {
    Remove-Item -LiteralPath $dest -Recurse -Force
    Write-Host "已删除目录：$id"
  }
}

if (Test-Path -LiteralPath $metadataPath) {
  $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
  $backup = "$metadataPath.bak-$stamp"
  Copy-Item -LiteralPath $metadataPath -Destination $backup -Force
  $raw = Get-Content -Raw -Encoding UTF8 -LiteralPath $metadataPath
  $existing = @()
  if ($raw -and $raw.Trim().Length -gt 0) {
    try {
      $parsedExisting = $raw | ConvertFrom-Json
      foreach ($item in $parsedExisting) { if ($null -ne $item) { $existing += $item } }
    }
    catch { throw "现有 block_other_data.json 不是有效的 JSON；未修改它，请手动检查。备份：$backup" }
  }
  $remaining = @()
  foreach ($item in $existing) {
    if ($item -and ($ids -notcontains $item.id)) { $remaining += $item }
  }
  $json = if ($remaining.Count -eq 0) { '[]' } else { ConvertTo-Json -InputObject @($remaining) -Depth 12 }
  [System.IO.File]::WriteAllText($metadataPath, $json, (New-Object System.Text.UTF8Encoding($false)))
  Write-Host "已从扩展登记表中移除 $($ids.Count) 个所述扩展（备份：$backup）。"
}

Write-Host '卸载完成。mPython 若正在运行，需完全退出并重新打开后才会反映。'
Write-Host ''
