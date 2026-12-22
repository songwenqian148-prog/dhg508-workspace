# 安装 Unity（G 盘）：Hub + 编辑器
# 用法：在仓库根目录执行  powershell -ExecutionPolicy Bypass -File week-10\code\install_unity.ps1

$ErrorActionPreference = 'Stop'
$root = 'G:\Unity'
$hubDir = Join-Path $root 'Hub'
$editorDir = Join-Path $root '2022.3.62f1'
$installer = 'tools\UnitySetup64-2022.3.62f1.exe'
$hubSetup = 'tools\UnityHubSetup.exe'

New-Item -ItemType Directory -Force -Path $root | Out-Null

# 1) Hub（可选：只用来管许可证与模块）
if (Test-Path $hubSetup) {
    if (Test-Path $hubDir) { Remove-Item $hubDir -Recurse -Force -ErrorAction SilentlyContinue }
    Write-Host 'Installing Unity Hub to' $hubDir
    $p = Start-Process -FilePath (Resolve-Path $hubSetup).Path -ArgumentList '/S', "/D=$hubDir" -Wait -PassThru
    Write-Host 'Hub exit:' $p.ExitCode
    Write-Host 'Hub exe:' (Test-Path (Join-Path $hubDir 'UnityHub.exe'))
}

# 2) 编辑器
if (-not (Test-Path $installer)) { throw "缺少安装包：$installer" }
$size = [math]::Round((Get-Item $installer).Length / 1MB, 1)
if ($size -lt 3500) { throw "安装包不完整：$size MB（应约 3580 MB）" }

Write-Host 'Installing Unity Editor to' $editorDir
$p = Start-Process -FilePath (Resolve-Path $installer).Path -ArgumentList '/S', "/D=$editorDir" -Wait -PassThru
Write-Host 'Editor exit:' $p.ExitCode
Write-Host 'Unity.exe:' (Test-Path (Join-Path $editorDir 'Editor\Unity.exe'))
