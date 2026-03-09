#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
RUN_USER="${SUDO_USER:-$USER}"
WEB_ROOT="${WEB_ROOT:-/var/www/flightmanagerpro/www}"
SERVICE_NAME="${SERVICE_NAME:-flightmanager-backend}"
AUTO_POCKETBASE_SETUP="${AUTO_POCKETBASE_SETUP:-1}"
POCKETBASE_REQUIRED="${POCKETBASE_REQUIRED:-1}"
AUTO_SWAP="${AUTO_SWAP:-1}"
SWAP_FILE="${SWAP_FILE:-/swapfile}"
SWAP_SIZE_MB="${SWAP_SIZE_MB:-4096}"
MIN_TOTAL_SWAP_MB="${MIN_TOTAL_SWAP_MB:-2048}"
NODE_MAX_OLD_SPACE_SIZE="${NODE_MAX_OLD_SPACE_SIZE:-}"
SERVICE_FILE="/etc/systemd/system/${SERVICE_NAME}.service"
NGINX_SITE="/etc/nginx/sites-available/flightmanager"
NGINX_SITE_ENABLED="/etc/nginx/sites-enabled/flightmanager"

if [ "$(id -u)" -eq 0 ]; then
  SUDO=""
else
  SUDO="sudo"
fi

if [ -d "$PROJECT_DIR/frontend" ]; then
  FRONTEND_DIR="$PROJECT_DIR/frontend"
elif [ -d "$PROJECT_DIR/FlightmanagerPro-main" ]; then
  FRONTEND_DIR="$PROJECT_DIR/FlightmanagerPro-main"
else
  echo "Frontend directory not found. Expected '$PROJECT_DIR/frontend' or '$PROJECT_DIR/FlightmanagerPro-main'."
  exit 1
fi

if [ "$WEB_ROOT" = "$PROJECT_DIR" ] || [ "$WEB_ROOT" = "$FRONTEND_DIR" ]; then
  echo "Refusing to deploy: WEB_ROOT must not equal project/source directory."
  echo "Current PROJECT_DIR=$PROJECT_DIR"
  echo "Current FRONTEND_DIR=$FRONTEND_DIR"
  echo "Current WEB_ROOT=$WEB_ROOT"
  echo "Use WEB_ROOT=/var/www/flightmanagerpro/www (recommended)."
  exit 1
fi

total_swap_mb() {
  awk '/SwapTotal/ {print int($2/1024)}' /proc/meminfo
}

total_mem_mb() {
  awk '/MemTotal/ {print int($2/1024)}' /proc/meminfo
}

ensure_swap() {
  if [ "$AUTO_SWAP" != "1" ]; then
    return
  fi

  local current_swap
  current_swap="$(total_swap_mb)"
  if [ "$current_swap" -ge "$MIN_TOTAL_SWAP_MB" ]; then
    echo "Swap detected: ${current_swap}MB"
    return
  fi

  echo "Swap is low (${current_swap}MB). Creating ${SWAP_SIZE_MB}MB swap at $SWAP_FILE"
  if [ "$(id -u)" -ne 0 ]; then
    echo "Swap auto-create requires root. Re-run with sudo or set AUTO_SWAP=0"
    exit 1
  fi

  if [ ! -f "$SWAP_FILE" ]; then
    if command -v fallocate >/dev/null 2>&1; then
      fallocate -l "${SWAP_SIZE_MB}M" "$SWAP_FILE"
    else
      dd if=/dev/zero of="$SWAP_FILE" bs=1M count="$SWAP_SIZE_MB" status=progress
    fi
    chmod 600 "$SWAP_FILE"
    mkswap "$SWAP_FILE"
  fi

  swapon "$SWAP_FILE" || true
  if ! grep -q "^$SWAP_FILE\b" /etc/fstab; then
    echo "$SWAP_FILE none swap sw 0 0" >> /etc/fstab
  fi

  echo "Swap now: $(total_swap_mb)MB"
}

pick_node_heap_mb() {
  local mem_mb swap_mb total_mb
  mem_mb="$(total_mem_mb)"
  swap_mb="$(total_swap_mb)"
  total_mb=$((mem_mb + swap_mb))

  if [ "$total_mb" -lt 3000 ]; then
    echo "1024"
  elif [ "$total_mb" -lt 5000 ]; then
    echo "1536"
  elif [ "$total_mb" -lt 7000 ]; then
    echo "2048"
  else
    echo "3072"
  fi
}

echo "[1/9] Installing system packages"
$SUDO apt update
$SUDO apt install -y python3 python3-venv python3-pip nginx rsync unzip curl ca-certificates gnupg

echo "[1.1/9] Ensuring Node.js >= 20"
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

echo "[1.2/9] Checking memory/swap"
ensure_swap

if [ -z "$NODE_MAX_OLD_SPACE_SIZE" ]; then
  NODE_MAX_OLD_SPACE_SIZE="$(pick_node_heap_mb)"
fi
echo "Using NODE_MAX_OLD_SPACE_SIZE=${NODE_MAX_OLD_SPACE_SIZE}MB"

echo "[2/9] Preparing backend env"
if [ ! -f "$PROJECT_DIR/backend/.env" ]; then
  cp "$PROJECT_DIR/backend/.env.example" "$PROJECT_DIR/backend/.env"
  echo "Created backend/.env from example"
  echo "IMPORTANT: fill POCKETBASE_URL and POCKETBASE_ADMIN_TOKEN in $PROJECT_DIR/backend/.env and rerun"
  exit 1
fi

echo "[3/9] Rebuilding Python venv for Linux"
rm -rf "$PROJECT_DIR/backend/.venv"
python3 -m venv "$PROJECT_DIR/backend/.venv"
"$PROJECT_DIR/backend/.venv/bin/python" -m pip install --upgrade pip setuptools wheel
"$PROJECT_DIR/backend/.venv/bin/python" -m pip install -r "$PROJECT_DIR/backend/requirements.txt"

echo "[4/9] Installing frontend deps and building"
cd "$FRONTEND_DIR"
npm ci --no-audit --no-fund
export NODE_OPTIONS="--max-old-space-size=${NODE_MAX_OLD_SPACE_SIZE}"
echo "Build NODE_OPTIONS=$NODE_OPTIONS"
npm run build

echo "[5/9] Deploying static build to $WEB_ROOT"
$SUDO mkdir -p "$WEB_ROOT"
$SUDO rsync -a --delete "$FRONTEND_DIR/dist/" "$WEB_ROOT/"

echo "[6/9] Creating systemd service"
$SUDO tee "$SERVICE_FILE" >/dev/null <<EOF
[Unit]
Description=FlightManagerPro FastAPI Backend
After=network.target

[Service]
Type=simple
User=$RUN_USER
Group=$RUN_USER
WorkingDirectory=$PROJECT_DIR
EnvironmentFile=$PROJECT_DIR/backend/.env
ExecStart=$PROJECT_DIR/backend/.venv/bin/python -m uvicorn backend.main:app --app-dir $PROJECT_DIR --host 127.0.0.1 --port 8000
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
EOF

echo "[7/9] Configuring nginx"
$SUDO tee "$NGINX_SITE" >/dev/null <<EOF
server {
    listen 80;
  server_name flight-manager.org www.flight-manager.org;

    root $WEB_ROOT;
    index index.html;

    location /api/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    location / {
        try_files \$uri \$uri/ /index.html;
    }
}
EOF

$SUDO ln -sf "$NGINX_SITE" "$NGINX_SITE_ENABLED"
$SUDO rm -f /etc/nginx/sites-enabled/default

echo "[7.1/9] Optional PocketBase service setup"
if [ "$AUTO_POCKETBASE_SETUP" = "1" ] && [ -f "$PROJECT_DIR/deploy/linux-nodocker/setup-pocketbase.sh" ]; then
  chmod +x "$PROJECT_DIR/deploy/linux-nodocker/setup-pocketbase.sh"
  if [ "$POCKETBASE_REQUIRED" = "1" ]; then
    PROJECT_DIR="$PROJECT_DIR" SERVICE_USER="$RUN_USER" "$PROJECT_DIR/deploy/linux-nodocker/setup-pocketbase.sh"
  else
    PROJECT_DIR="$PROJECT_DIR" SERVICE_USER="$RUN_USER" "$PROJECT_DIR/deploy/linux-nodocker/setup-pocketbase.sh" --optional || true
  fi
else
  echo "Skipping PocketBase auto setup (AUTO_POCKETBASE_SETUP=$AUTO_POCKETBASE_SETUP)"
fi

echo "[8/9] Enabling and starting services"
$SUDO systemctl daemon-reload
$SUDO systemctl enable "$SERVICE_NAME"
$SUDO systemctl restart "$SERVICE_NAME"
$SUDO nginx -t
$SUDO systemctl restart nginx

echo "[9/9] Health checks"
sleep 1
curl -sS -X POST http://127.0.0.1/api/gateway -H "Content-Type: application/json" -d '{"op":"admin.worlds.list","params":{}}' | head -c 300 || true
echo
echo "DONE"
echo "Project dir: $PROJECT_DIR"
echo "Frontend dir: $FRONTEND_DIR"
echo "Backend service: $SERVICE_NAME"
echo "Site root: $WEB_ROOT"
