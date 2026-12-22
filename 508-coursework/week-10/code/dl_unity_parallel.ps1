# 16 路并行分块下载 Unity 编辑器安装包，然后按序合并
$ErrorActionPreference = 'Continue'
$url = 'https://download.unity3d.com/download_unity/4af31df58517/Windows64EditorInstaller/UnitySetup64-2022.3.62f1.exe'
$total = 3754412664
$dir = 'G:\Unity'
$parts = Join-Path $dir 'parts'
$out = Join-Path $dir 'UnitySetup64-2022.3.62f1.exe'
$n = 16
$chunk = [math]::Ceiling($total / $n)

New-Item -ItemType Directory -Force -Path $dir, $parts | Out-Null

function Part-Path($i) { Join-Path $parts ("part{0:D2}" -f $i) }
function Chunk-Range($i) {
    $start = $i * $chunk
    $end = [math]::Min($start + $chunk - 1, $total - 1)
    return @($start, $end, ($end - $start + 1))
}

for ($round = 1; $round -le 4; $round++) {
    $procs = @()
    for ($i = 0; $i -lt $n; $i++) {
        $r = Chunk-Range $i
        $part = Part-Path $i
        if ((Test-Path $part) -and ((Get-Item $part).Length -eq $r[2])) { continue }
        if (Test-Path $part) { Remove-Item $part -Force -ErrorAction SilentlyContinue }
        $argLine = '-sS -L --fail --max-time 3600 -r "{0}-{1}" -o "{2}" "{3}"' -f $r[0], $r[1], $part, $url
        $procs += Start-Process -FilePath 'curl.exe' -ArgumentList $argLine -NoNewWindow -PassThru
        Write-Host ("round $round start part $i range {0}-{1}" -f $r[0], $r[1])
    }
    if ($procs.Count -eq 0) { break }
    $procs | Wait-Process -Timeout 3600 -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 2
}

$ok = $true
for ($i = 0; $i -lt $n; $i++) {
    $r = Chunk-Range $i
    $part = Part-Path $i
    $have = if (Test-Path $part) { (Get-Item $part).Length } else { 0 }
    if ($have -ne $r[2]) { Write-Host "BAD part $i : $have / $($r[2])"; $ok = $false }
}
if (-not $ok) { Write-Host 'DOWNLOAD FAILED'; exit 1 }

if (Test-Path $out) { Remove-Item $out -Force }
$outFs = [System.IO.File]::Create($out)
for ($i = 0; $i -lt $n; $i++) {
    $in = [System.IO.File]::OpenRead((Part-Path $i))
    $in.CopyTo($outFs, 1048576)
    $in.Close()
}
$outFs.Close()

$size = (Get-Item $out).Length
Write-Host "FINAL: $size / $total"
if ($size -eq $total) { Write-Host 'DOWNLOAD OK' } else { Write-Host 'SIZE MISMATCH' }
