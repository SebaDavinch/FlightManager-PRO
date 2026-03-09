#!/usr/bin/env sh
set -eu

echo "=== SYSTEMD ==="
systemctl --no-pager --full status pocketbase.service | sed -n '1,20p' || true
systemctl --no-pager --full status flightmanager-backend.service | sed -n '1,20p' || true

echo "=== NGINX TEST ==="
nginx -t

echo "=== HTTP CHECKS ==="
curl -fsS http://127.0.0.1:8090/api/health >/dev/null && echo "PocketBase OK" || echo "PocketBase check failed"
curl -fsS http://127.0.0.1:8000/api/_debug_pb >/dev/null && echo "Backend OK" || echo "Backend check failed"

echo "Done"
