#!/usr/bin/env sh
set -eu

if [ "$(id -u)" -ne 0 ]; then
  echo "Run as root: sudo sh scripts/deploy.sh"
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PKG_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
APP_SRC="$PKG_ROOT/app"

APP_ROOT="/var/www/flightmanagerpro"
BACKEND_SRC="$APP_SRC/backend"
FRONTEND_SRC="$APP_SRC/frontend"
BACKEND_DST="$APP_ROOT/backend"
FRONTEND_DST="$APP_ROOT/frontend"
POCKETBASE_DIR="$APP_ROOT/pocketbase"

if [ ! -d "$BACKEND_SRC" ] || [ ! -d "$FRONTEND_SRC" ]; then
  echo "[ERROR] app sources not found in bundle"
  exit 1
fi

mkdir -p "$APP_ROOT"

if [ -f "$POCKETBASE_DIR" ]; then
  LEGACY_PB_BIN="$APP_ROOT/pocketbase_legacy_$(date +%Y%m%d_%H%M%S)"
  mv "$POCKETBASE_DIR" "$LEGACY_PB_BIN"
  echo "[INFO] Legacy pocketbase binary moved to: $LEGACY_PB_BIN"
fi

mkdir -p "$POCKETBASE_DIR"

rsync -a --delete "$BACKEND_SRC/" "$BACKEND_DST/"
rsync -a --delete --exclude node_modules --exclude dist "$FRONTEND_SRC/" "$FRONTEND_DST/"

if [ ! -f "$BACKEND_DST/.env" ]; then
  cp "$PKG_ROOT/env/backend.env.example" "$BACKEND_DST/.env"
fi

if [ ! -f "$POCKETBASE_DIR/.env" ]; then
  cp "$PKG_ROOT/env/pocketbase.env.example" "$POCKETBASE_DIR/.env"
fi

python3 -m venv "$BACKEND_DST/.venv"
"$BACKEND_DST/.venv/bin/pip" install --upgrade pip
"$BACKEND_DST/.venv/bin/pip" install -r "$BACKEND_DST/requirements.txt"

cd "$FRONTEND_DST"
npm ci
npm run build

PB_VER="0.36.4"
PB_BIN="$POCKETBASE_DIR/pocketbase"
PB_NEEDS_INSTALL="1"

if [ -x "$PB_BIN" ]; then
  CURRENT_PB_VER="$($PB_BIN --version 2>/dev/null | awk '{print $1}' | sed 's/^v//')"
  if [ "$CURRENT_PB_VER" = "$PB_VER" ]; then
    PB_NEEDS_INSTALL="0"
  fi
fi

if [ "$PB_NEEDS_INSTALL" = "1" ]; then
  TMP_ZIP="/tmp/pocketbase_${PB_VER}_linux_amd64.zip"
  wget -O "$TMP_ZIP" "https://github.com/pocketbase/pocketbase/releases/download/v${PB_VER}/pocketbase_${PB_VER}_linux_amd64.zip"
  unzip -o "$TMP_ZIP" -d "$POCKETBASE_DIR"
  chmod +x "$PB_BIN"
fi

PB_ACTUAL_VER="$($PB_BIN --version 2>/dev/null | awk '{print $1}')"
echo "[INFO] PocketBase version: ${PB_ACTUAL_VER:-unknown} (target: v$PB_VER)"

sed "s|__APP_ROOT__|$APP_ROOT|g" "$PKG_ROOT/systemd/pocketbase.service" > /etc/systemd/system/pocketbase.service
sed "s|__APP_ROOT__|$APP_ROOT|g" "$PKG_ROOT/systemd/flightmanager-backend.service" > /etc/systemd/system/flightmanager-backend.service

sed "s|__APP_ROOT__|$APP_ROOT|g" "$PKG_ROOT/nginx/flight-manager.org.conf" > /etc/nginx/sites-available/flight-manager.org
ln -sf /etc/nginx/sites-available/flight-manager.org /etc/nginx/sites-enabled/flight-manager.org
rm -f /etc/nginx/sites-enabled/default || true

systemctl daemon-reload
systemctl enable pocketbase.service
systemctl enable flightmanager-backend.service
systemctl restart pocketbase.service
systemctl restart flightmanager-backend.service

nginx -t
systemctl restart nginx

echo "[OK] deploy finished"
echo "Next: sudo certbot --nginx -d flight-manager.org -d www.flight-manager.org"
