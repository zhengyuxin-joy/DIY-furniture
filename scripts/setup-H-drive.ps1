# 在 Windows 上将算料器安装到 H:\drawer-cabinet-calculator
# 用法：在 PowerShell 中执行（建议「以当前用户」运行，不要用管理员除非 H 盘需要）：
#   Set-ExecutionPolicy -Scope Process Bypass
#   cd <你解压或克隆本项目的路径>\scripts
#   .\setup-H-drive.ps1

$ErrorActionPreference = "Stop"
$Target = "H:\drawer-cabinet-calculator"
$RepoUrl = "https://origin.cursor.com/zhengyuxin75/tmp-768304e4d609b2cf.git"

if (-not (Test-Path "H:\")) {
    Write-Host "未找到 H: 盘。请确认 H 盘已连接后再运行本脚本。" -ForegroundColor Red
    exit 1
}

if (Test-Path $Target) {
    Write-Host "目录已存在: $Target"
    $ans = Read-Host "是否删除后重新克隆? (y/N)"
    if ($ans -eq "y" -or $ans -eq "Y") {
        Remove-Item -Recurse -Force $Target
    } else {
        Write-Host "取消。你可以在已有目录里执行: npm install && npm run dev"
        exit 0
    }
}

Write-Host "正在克隆到 $Target ..."
git clone $RepoUrl $Target
Set-Location $Target

# 避免误推到 Cursor 临时仓（仅本地开发）
git remote remove origin 2>$null
if ($LASTEXITCODE -ne 0) { git remote | ForEach-Object { git remote remove $_ } }

Write-Host "安装依赖（需要已安装 Node.js 18+）..."
npm install

Write-Host ""
Write-Host "完成。启动开发服务器：" -ForegroundColor Green
Write-Host "  cd $Target"
Write-Host "  npm run dev -- -H 127.0.0.1 -p 3456"
Write-Host "浏览器打开 http://127.0.0.1:3456"