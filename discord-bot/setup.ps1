Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

Push-Location $PSScriptRoot
try {
  if (-not (Test-Path ".venv/Scripts/python.exe")) {
    Write-Host "[setup] creating venv..."
    C:/Users/grish/AppData/Local/Programs/Python/Python312/python.exe -m venv .venv
  }

  Write-Host "[setup] installing requirements..."
  ./.venv/Scripts/python.exe -m pip install --upgrade pip
  ./.venv/Scripts/python.exe -m pip install -r requirements.txt

  Write-Host "[setup] compile check..."
  ./.venv/Scripts/python.exe -m py_compile bot.py pb_client.py config.py localization.py state_store.py
  Write-Host "[setup] OK"
}
finally {
  Pop-Location
}
