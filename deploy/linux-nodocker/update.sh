#!/usr/bin/env bash
set -euo pipefail

BASE_DIR="${BASE_DIR:-/var/www/flightmanagerpro}"
PROJECT_DIR="${PROJECT_DIR:-$BASE_DIR/app}"
WEB_ROOT="${WEB_ROOT:-$BASE_DIR/www}"
BACKEND_SERVICE="${BACKEND_SERVICE:-flightmanager-backend}"
AUTO_SWAP="${AUTO_SWAP:-1}"
SWAP_FILE="${SWAP_FILE:-/swapfile}"
SWAP_SIZE_MB="${SWAP_SIZE_MB:-4096}"
MIN_TOTAL_SWAP_MB="${MIN_TOTAL_SWAP_MB:-2048}"
NODE_MAX_OLD_SPACE_SIZE="${NODE_MAX_OLD_SPACE_SIZE:-}"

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
    if command -v sudo >/dev/null 2>&1; then
      sudo bash -c "set -e; if [ ! -f '$SWAP_FILE' ]; then if command -v fallocate >/dev/null 2>&1; then fallocate -l '${SWAP_SIZE_MB}M' '$SWAP_FILE'; else dd if=/dev/zero of='$SWAP_FILE' bs=1M count='$SWAP_SIZE_MB' status=progress; fi; chmod 600 '$SWAP_FILE'; mkswap '$SWAP_FILE'; fi; swapon '$SWAP_FILE' || true; grep -q '^$SWAP_FILE\\b' /etc/fstab || echo '$SWAP_FILE none swap sw 0 0' >> /etc/fstab"
    else
      echo "Swap auto-create requires root or sudo. Re-run with sudo or set AUTO_SWAP=0"
      exit 1
    fi
  else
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

if [ -d "$PROJECT_DIR/frontend" ]; then
  FRONTEND_DIR="$PROJECT_DIR/frontend"
elif [ -d "$PROJECT_DIR/FlightmanagerPro-main" ]; then
  FRONTEND_DIR="$PROJECT_DIR/FlightmanagerPro-main"
else
  echo "Frontend directory not found. Expected '$PROJECT_DIR/frontend' or '$PROJECT_DIR/FlightmanagerPro-main'"
  exit 1
fi

if [ "$WEB_ROOT" = "$PROJECT_DIR" ] || [ "$WEB_ROOT" = "$FRONTEND_DIR" ]; then
  echo "Refusing to deploy: WEB_ROOT must not equal project/source directory."
  echo "Current PROJECT_DIR=$PROJECT_DIR"
  echo "Current FRONTEND_DIR=$FRONTEND_DIR"
  echo "Current WEB_ROOT=$WEB_ROOT"
  exit 1
fi

echo "[1/5] Backend venv + dependencies"
cd "$PROJECT_DIR"
if [ ! -x "backend/.venv/bin/python" ]; then
  python3 -m venv backend/.venv
fi
backend/.venv/bin/pip install --upgrade pip
backend/.venv/bin/pip install -r backend/requirements.txt

echo "[1.1/5] Checking memory/swap"
ensure_swap

if [ -z "$NODE_MAX_OLD_SPACE_SIZE" ]; then
  NODE_MAX_OLD_SPACE_SIZE="$(pick_node_heap_mb)"
fi
echo "Using NODE_MAX_OLD_SPACE_SIZE=${NODE_MAX_OLD_SPACE_SIZE}MB"

echo "[2/5] Frontend dependencies + build"
cd "$FRONTEND_DIR"
npm ci --no-audit --no-fund
export NODE_OPTIONS="--max-old-space-size=${NODE_MAX_OLD_SPACE_SIZE}"
echo "Build NODE_OPTIONS=$NODE_OPTIONS"
npm run build

echo "[3/5] Deploy static files -> $WEB_ROOT"
sudo mkdir -p "$WEB_ROOT"
sudo rsync -a --delete dist/ "$WEB_ROOT/"

echo "[4/5] Restart backend service"
sudo systemctl restart "$BACKEND_SERVICE"
sudo systemctl status "$BACKEND_SERVICE" --no-pager -l | sed -n '1,20p'

echo "[5/5] Reload nginx"
sudo nginx -t
sudo systemctl reload nginx

echo "Done."
