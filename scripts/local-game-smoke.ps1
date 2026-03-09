param(
  [int]$BackendPort = 8002,
  [switch]$SkipNpmCi
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$backendDir = Join-Path $root 'backend'
$frontendDir = Join-Path $root 'FlightmanagerPro-main'

$pythonCandidates = @(
  (Join-Path $backendDir '.venv\Scripts\python.exe'),
  (Join-Path $root '.venv\Scripts\python.exe')
)

$pythonExe = $pythonCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $pythonExe) {
  throw "Python executable not found. Checked: $($pythonCandidates -join ', ')"
}

if (-not (Test-Path $backendDir)) { throw "Missing backend directory: $backendDir" }
if (-not (Test-Path $frontendDir)) { throw "Missing frontend directory: $frontendDir" }

$backendProcess = $null

try {
  Write-Host "[1/5] Backend dependencies"
  & $pythonExe -m pip install -r (Join-Path $backendDir 'requirements.txt') | Out-Host

  Write-Host "[2/5] Start backend on 127.0.0.1:$BackendPort"
  $backendProcess = Start-Process -FilePath $pythonExe -ArgumentList @('-m', 'uvicorn', 'backend.main:app', '--host', '127.0.0.1', '--port', "$BackendPort") -WorkingDirectory $root -PassThru

  $healthOk = $false
  for ($i = 0; $i -lt 40; $i++) {
    Start-Sleep -Milliseconds 500
    try {
      $null = Invoke-RestMethod -Uri "http://127.0.0.1:$BackendPort/api/_debug_pb" -Method Get -TimeoutSec 3
      $healthOk = $true
      break
    }
    catch {
      if ($backendProcess.HasExited) {
        throw "Backend exited early with code $($backendProcess.ExitCode)"
      }
    }
  }
  if (-not $healthOk) { throw "Backend health check failed on port $BackendPort" }

  Write-Host "[3/5] Frontend build"
  Push-Location $frontendDir
  try {
    if (-not $SkipNpmCi) {
      npm ci | Out-Host
    }
    npm run build | Out-Host
  }
  finally {
    Pop-Location
  }

  Write-Host "[4/5] API worlds checks"
  $worlds = Invoke-RestMethod -Uri "http://127.0.0.1:$BackendPort/api/pb/worlds" -Method Get -TimeoutSec 10
  $gatewayBody = @{ op = 'worlds.list'; params = @{} } | ConvertTo-Json -Depth 5
  $gatewayWorlds = Invoke-RestMethod -Uri "http://127.0.0.1:$BackendPort/api/gateway" -Method Post -ContentType 'application/json' -Body $gatewayBody -TimeoutSec 10

  if ($null -eq $worlds) { throw "Worlds API returned null" }
  if ($null -eq $gatewayWorlds) { throw "Gateway worlds.list returned null" }

  Write-Host "[5/5] Dist markers checks"
  $distDir = Join-Path $frontendDir 'dist'
  $worldFetchHits = Get-ChildItem -Path $distDir -Recurse -File | Select-String -Pattern '/api/pb/worlds'
  if (-not $worldFetchHits) {
    throw "No '/api/pb/worlds' marker in dist"
  }

  $forbiddenHits = Get-ChildItem -Path $distDir -Recurse -File | Select-String -Pattern 'Europe Express|server-eu-01'
  if ($forbiddenHits) {
    $firstHit = $forbiddenHits | Select-Object -First 1
    throw "Forbidden marker found in dist: $($firstHit.Path):$($firstHit.LineNumber)"
  }

  $worldsJson = $worlds | ConvertTo-Json -Depth 8 -Compress
  $gatewayJson = $gatewayWorlds | ConvertTo-Json -Depth 8 -Compress

  Write-Output "SMOKE_OK=true"
  Write-Output "BACKEND_PORT=$BackendPort"
  Write-Output "WORLDS_API=$worldsJson"
  Write-Output "WORLDS_GATEWAY=$gatewayJson"
}
finally {
  if ($backendProcess -and -not $backendProcess.HasExited) {
    Stop-Process -Id $backendProcess.Id -Force
  }
}
