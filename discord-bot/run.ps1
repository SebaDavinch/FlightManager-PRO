Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

Push-Location $PSScriptRoot
try {
  if (-not (Test-Path ".venv/Scripts/python.exe")) {
    Write-Host "[run] venv not found, running setup..."
    ./setup.ps1
  }

  if (-not (Test-Path ".env")) {
    Write-Error "Missing .env. Copy .env.example to .env and set DISCORD_BOT_TOKEN."
  }

  Write-Host "[run] starting bot..."
  ./.venv/Scripts/python.exe bot.py
}
finally {
  Pop-Location
}
