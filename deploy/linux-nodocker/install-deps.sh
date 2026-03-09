#!/usr/bin/env bash
set -euo pipefail

BASE_DIR="${BASE_DIR:-/var/www/flightmanagerpro}"
PROJECT_DIR="${PROJECT_DIR:-$BASE_DIR/app}"

if [ "$(id -u)" -eq 0 ]; then
  SUDO=""
else
  SUDO="sudo"
fi

echo "[1/4] Install system packages"
$SUDO apt update
$SUDO apt install -y python3 python3-venv python3-pip nginx rsync curl unzip ca-certificates gnupg

echo "[1.1/4] Ensure Node.js >= 20"
if command -v node >/dev/null 2>&1; then
  NODE_MAJOR="$(node -v | sed -E 's/^v([0-9]+).*/\1/')"
else
  NODE_MAJOR="0"
fi

if [ "$NODE_MAJOR" -lt 20 ]; then
  if [ -n "$SUDO" ]; then
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  else
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  fi
  $SUDO apt install -y nodejs
fi

echo "Node version: $(node -v)"
echo "npm version: $(npm -v)"

if [ -d "$PROJECT_DIR/frontend" ]; then
  FRONTEND_DIR="$PROJECT_DIR/frontend"
elif [ -d "$PROJECT_DIR/FlightmanagerPro-main" ]; then
  FRONTEND_DIR="$PROJECT_DIR/FlightmanagerPro-main"
else
  echo "Frontend directory not found in $PROJECT_DIR"
  exit 1
fi

echo "[2/4] Recreate backend venv"
cd "$PROJECT_DIR"
rm -rf backend/.venv
python3 -m venv backend/.venv
backend/.venv/bin/python -m pip install --upgrade pip setuptools wheel
backend/.venv/bin/python -m pip install -r backend/requirements.txt

echo "[3/4] Install frontend deps"
cd "$FRONTEND_DIR"
npm ci --no-audit --no-fund

echo "[4/4] Done"
echo "System dependencies and project dependencies are installed."
