# 把本项目复制到 H:\drawer-cabinet-calculator（不访问远程）
#   Set-ExecutionPolicy -Scope Process Bypass
#   .\copy-to-H-drive.ps1

$ErrorActionPreference = "Stop"
$Source = Split-Path $PSScriptRoot -Parent
$Target = "H:\drawer-cabinet-calculator"

if (-not (Test-Path "H:\")) {
    Write-Host "未找到 H: 盘。" -ForegroundColor Red
    exit 1
}

Write-Host "从 $Source 复制到 $Target ..."

if (Test-Path $Target) {
    $ans = Read-Host "$Target 已存在，覆盖? (y/N)"
    if ($ans -ne "y" -and $ans -ne "Y") { exit 0 }
    Remove-Item -Recurse -Force $Target
}

New-Item -ItemType Directory -Path $Target | Out-Null
robocopy $Source $Target /E /XD node_modules .next .git /NFL /NDL /NJH /NJS /nc /ns /np
if ($LASTEXITCODE -ge 8) { throw "robocopy 失败，代码: $LASTEXITCODE" }

Set-Location $Target
if (-not (Test-Path "node_modules")) { npm install }

Write-Host "完成: $Target" -ForegroundColor Green
Write-Host "  npm run dev -- -H 127.0.0.1 -p 3456"