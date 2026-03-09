#!/usr/bin/env bash
set -euo pipefail

BASE_DIR="${BASE_DIR:-/var/www/flightmanagerpro}"
PROJECT_DIR="${PROJECT_DIR:-$BASE_DIR/app}"
SERVICE_NAME="${SERVICE_NAME:-flightmanager-pocketbase}"
SERVICE_USER="${SERVICE_USER:-}"
POCKETBASE_ADDR="${POCKETBASE_ADDR:-127.0.0.1:8090}"
POCKETBASE_DATA_DIR="${POCKETBASE_DATA_DIR:-$BASE_DIR/pocketbase_data}"
POCKETBASE_BIN="${POCKETBASE_BIN:-}"
APPLY_PB_MIGRATIONS="${APPLY_PB_MIGRATIONS:-0}"
OPTIONAL_MODE=0

for arg in "$@"; do
  case "$arg" in
    --optional)
      OPTIONAL_MODE=1
      ;;
  esac
done

if [ -z "$SERVICE_USER" ]; then
  SERVICE_USER="$(stat -c '%U' "$PROJECT_DIR" 2>/dev/null || echo "${SUDO_USER:-$USER}")"
fi

if [ "$(id -u)" -eq 0 ]; then
  SUDO=""
else
  SUDO="sudo"
fi

find_pocketbase_bin() {
  if [ -n "$POCKETBASE_BIN" ]; then
    echo "$POCKETBASE_BIN"
    return 0
  fi

  local candidates=(
    "$PROJECT_DIR/pocketbase/pocketbase"
    "$PROJECT_DIR/pocketbase"
    "$PROJECT_DIR/backend/pocketbase"
    "$PROJECT_DIR/bin/pocketbase"
  )

  for candidate in "${candidates[@]}"; do
    if [ -f "$candidate" ]; then
      chmod +x "$candidate" || true
      echo "$candidate"
      return 0
    fi
  done

  if command -v pocketbase >/dev/null 2>&1; then
    command -v pocketbase
    return 0
  fi

  return 1
}

is_valid_pocketbase_bin() {
  local bin_path="$1"
  if [ ! -f "$bin_path" ] || [ ! -x "$bin_path" ]; then
    return 1
  fi

  local file_out
  file_out="$(file -b "$bin_path" 2>/dev/null || true)"
  if ! echo "$file_out" | grep -Eiq 'ELF|Mach-O|PE32'; then
    return 1
  fi

  local out
  out="$($bin_path --version 2>/dev/null || true)"
  if echo "$out" | grep -Eiq 'pocketbase|[0-9]+\.[0-9]+'; then
    return 0
  fi

  return 1
}

preflight_run_check() {
  local bin_path="$1"
  local addr="$2"
  local dir="$3"

  mkdir -p "$dir"

  "$bin_path" serve --http "$addr" --dir "$dir" >/tmp/fmp-pocketbase-preflight.log 2>&1 &
  local pb_pid=$!
  local ok=0

  for _ in 1 2 3 4 5 6; do
    sleep 1
    if curl -fsS "http://$addr/api/health" >/dev/null 2>&1; then
      ok=1
      break
    fi
    if ! kill -0 "$pb_pid" >/dev/null 2>&1; then
      break
    fi
  done

  if kill -0 "$pb_pid" >/dev/null 2>&1; then
    kill "$pb_pid" >/dev/null 2>&1 || true
    wait "$pb_pid" 2>/dev/null || true
  fi

  if [ "$ok" -ne 1 ]; then
    echo "PocketBase preflight failed for binary: $bin_path"
    echo "--- preflight log ---"
    tail -n 50 /tmp/fmp-pocketbase-preflight.log || true
    echo "---------------------"
    return 1
  fi

  return 0
}

ensure_env_key() {
  local file="$1"
  local key="$2"
  local value="$3"

  if [ ! -f "$file" ]; then
    touch "$file"
  fi

  if grep -q "^${key}=" "$file"; then
    sed -i "s|^${key}=.*|${key}=${value}|" "$file"
  else
    echo "${key}=${value}" >> "$file"
  fi
}

resolve_workdir() {
  if [ "$APPLY_PB_MIGRATIONS" = "1" ]; then
    echo "$PROJECT_DIR"
  else
    echo "$POCKETBASE_DATA_DIR"
  fi
}

PB_BIN=""
if ! PB_BIN="$(find_pocketbase_bin)"; then
  if [ "$OPTIONAL_MODE" = "1" ]; then
    echo "PocketBase binary not found in project. Skipping PocketBase service setup (optional mode)."
    exit 0
  fi

  echo "PocketBase binary not found. Expected one of:"
  echo "  - $PROJECT_DIR/pocketbase/pocketbase"
  echo "  - $PROJECT_DIR/pocketbase"
  echo "  - $PROJECT_DIR/backend/pocketbase"
  echo "  - $PROJECT_DIR/bin/pocketbase"
  echo "Or provide explicit path: POCKETBASE_BIN=/path/to/pocketbase $0"
  exit 1
fi

if ! is_valid_pocketbase_bin "$PB_BIN"; then
  echo "PocketBase binary looks invalid or not executable: $PB_BIN"
  echo "Try explicit binary path, for example:"
  echo "POCKETBASE_BIN=$PROJECT_DIR/pocketbase/pocketbase $0"
  exit 1
fi

echo "Preflight PocketBase run check..."
if ! preflight_run_check "$PB_BIN" "$POCKETBASE_ADDR" "$POCKETBASE_DATA_DIR"; then
  echo "PocketBase binary failed preflight. Use another binary path via POCKETBASE_BIN=..."
  exit 1
fi

if [ "$SERVICE_USER" = "root" ]; then
  echo "WARNING: PocketBase will run as root. Set SERVICE_USER=<linux_user> if you want non-root service."
fi

SERVICE_WORKDIR="$(resolve_workdir)"

echo "[1/5] Preparing PocketBase directories"
$SUDO mkdir -p "$POCKETBASE_DATA_DIR"
$SUDO mkdir -p "$SERVICE_WORKDIR"
$SUDO chown -R "$SERVICE_USER":"$SERVICE_USER" "$POCKETBASE_DATA_DIR" || true
$SUDO chown -R "$SERVICE_USER":"$SERVICE_USER" "$SERVICE_WORKDIR" || true

if [ "$APPLY_PB_MIGRATIONS" != "1" ] && [ -d "$PROJECT_DIR/pb_migrations" ]; then
  echo "NOTICE: '$PROJECT_DIR/pb_migrations' exists but is ignored in safe mode (APPLY_PB_MIGRATIONS=0)."
fi

SERVICE_FILE="/etc/systemd/system/${SERVICE_NAME}.service"

echo "[2/5] Installing PocketBase systemd service"
$SUDO tee "$SERVICE_FILE" >/dev/null <<EOF
[Unit]
Description=FlightManagerPro PocketBase
After=network.target

[Service]
Type=simple
User=$SERVICE_USER
Group=$SERVICE_USER
WorkingDirectory=$SERVICE_WORKDIR
ExecStart=$PB_BIN serve --http $POCKETBASE_ADDR --dir $POCKETBASE_DATA_DIR
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
EOF

echo "[3/5] Enabling and starting PocketBase"
$SUDO systemctl daemon-reload
$SUDO systemctl enable "$SERVICE_NAME"
$SUDO systemctl restart "$SERVICE_NAME"

ENV_FILE="$PROJECT_DIR/backend/.env"
echo "[4/5] Syncing backend env with PocketBase URL"
ensure_env_key "$ENV_FILE" "POCKETBASE_URL" "http://$POCKETBASE_ADDR"
if ! grep -q '^POCKETBASE_ADMIN_TOKEN=' "$ENV_FILE"; then
  echo "POCKETBASE_ADMIN_TOKEN=" >> "$ENV_FILE"
fi

if grep -q '^POCKETBASE_ADMIN_TOKEN=$' "$ENV_FILE"; then
  echo "NOTICE: POCKETBASE_ADMIN_TOKEN is empty in $ENV_FILE"
  echo "Fill it for admin write operations."
fi

echo "[5/5] PocketBase health/status"
$SUDO systemctl status "$SERVICE_NAME" --no-pager -l | sed -n '1,20p'
curl -fsS "http://$POCKETBASE_ADDR/api/health" || true
echo

echo "PocketBase setup complete."
echo "Service: $SERVICE_NAME"
echo "Binary:  $PB_BIN"
echo "Addr:    http://$POCKETBASE_ADDR"
echo "Data:    $POCKETBASE_DATA_DIR"
echo "Workdir: $SERVICE_WORKDIR"
