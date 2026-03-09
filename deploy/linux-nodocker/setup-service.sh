#!/usr/bin/env bash
set -euo pipefail

BASE_DIR="${BASE_DIR:-/var/www/flightmanagerpro}"
PROJECT_DIR="${PROJECT_DIR:-$BASE_DIR/app}"
SERVICE_NAME="${SERVICE_NAME:-flightmanager-backend}"
SERVICE_USER="${SERVICE_USER:-$USER}"
WEB_ROOT="${WEB_ROOT:-$BASE_DIR/www}"
AUTO_POCKETBASE_SETUP="${AUTO_POCKETBASE_SETUP:-1}"

if [ "$(id -u)" -eq 0 ]; then
  SUDO=""
else
  SUDO="sudo"
fi

if [ ! -f "$PROJECT_DIR/backend/.env" ]; then
  echo "Missing $PROJECT_DIR/backend/.env"
  echo "Create it from backend/.env.example before configuring service."
  exit 1
fi

TMP_SERVICE="/tmp/${SERVICE_NAME}.service"
cat > "$TMP_SERVICE" <<EOF
[Unit]
Description=FlightManagerPro FastAPI Backend
After=network.target

[Service]
Type=simple
User=${SERVICE_USER}
Group=${SERVICE_USER}
WorkingDirectory=${PROJECT_DIR}
EnvironmentFile=${PROJECT_DIR}/backend/.env
ExecStart=${PROJECT_DIR}/backend/.venv/bin/python -m uvicorn backend.main:app --app-dir ${PROJECT_DIR} --host 127.0.0.1 --port 8000
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
EOF

echo "[1/4] Install systemd service"
$SUDO cp "$TMP_SERVICE" "/etc/systemd/system/${SERVICE_NAME}.service"
$SUDO systemctl daemon-reload
$SUDO systemctl enable "$SERVICE_NAME"

echo "[2/4] Install nginx config"
$SUDO mkdir -p "$WEB_ROOT"
$SUDO cp "$PROJECT_DIR/deploy/linux-nodocker/nginx-flightmanager.conf" /etc/nginx/sites-available/flightmanager
$SUDO ln -sf /etc/nginx/sites-available/flightmanager /etc/nginx/sites-enabled/flightmanager
$SUDO rm -f /etc/nginx/sites-enabled/default
$SUDO nginx -t

echo "[3/4] Restart services"
$SUDO systemctl restart "$SERVICE_NAME"
$SUDO systemctl restart nginx

if [ "$AUTO_POCKETBASE_SETUP" = "1" ] && [ -f "$PROJECT_DIR/deploy/linux-nodocker/setup-pocketbase.sh" ]; then
  echo "[3.1/4] Setup PocketBase service"
  chmod +x "$PROJECT_DIR/deploy/linux-nodocker/setup-pocketbase.sh"
  PROJECT_DIR="$PROJECT_DIR" SERVICE_USER="$SERVICE_USER" "$PROJECT_DIR/deploy/linux-nodocker/setup-pocketbase.sh"
fi

echo "[4/4] Status"
$SUDO systemctl status "$SERVICE_NAME" --no-pager -l | sed -n '1,20p'
echo "Service setup complete."
