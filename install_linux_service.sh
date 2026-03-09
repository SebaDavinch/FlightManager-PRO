#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if [ ! -f "$ROOT_DIR/deploy/linux-nodocker/quick-install.sh" ]; then
  echo "quick-install.sh not found: $ROOT_DIR/deploy/linux-nodocker/quick-install.sh"
  exit 1
fi

chmod +x "$ROOT_DIR/deploy/linux-nodocker/quick-install.sh"
exec "$ROOT_DIR/deploy/linux-nodocker/quick-install.sh"
