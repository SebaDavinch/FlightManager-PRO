#!/usr/bin/env sh
set -eu

if [ "$(id -u)" -ne 0 ]; then
  echo "Run as root: sudo sh scripts/install_dependencies.sh"
  exit 1
fi

export DEBIAN_FRONTEND=noninteractive

apt-get update
apt-get install -y \
  curl \
  wget \
  unzip \
  ca-certificates \
  gnupg \
  rsync \
  nginx \
  certbot \
  python3-certbot-nginx \
  python3 \
  python3-venv \
  python3-pip \
  build-essential

if ! command -v node >/dev/null 2>&1; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | sh -
  apt-get install -y nodejs
fi

echo "[OK] system dependencies installed"
node -v
npm -v
python3 --version
