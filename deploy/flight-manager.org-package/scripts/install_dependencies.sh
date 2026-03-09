#!/usr/bin/env sh
set -eu

export DEBIAN_FRONTEND=noninteractive

apt-get update
apt-get install -y \
  curl \
  wget \
  git \
  rsync \
  unzip \
  nginx \
  certbot \
  python3-certbot-nginx \
  python3 \
  python3-venv \
  python3-pip \
  build-essential

if ! command -v node >/dev/null 2>&1; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  apt-get install -y nodejs
fi

if ! id -u www-data >/dev/null 2>&1; then
  useradd --system --no-create-home --shell /usr/sbin/nologin www-data || true
fi

echo "[OK] dependencies installed"
