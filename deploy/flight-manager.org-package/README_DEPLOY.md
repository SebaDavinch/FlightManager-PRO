# Flight Manager PRO — Production Deploy Kit (`flight-manager.org`)

Этот пакет предназначен для Ubuntu 22.04/24.04 и включает:
- `nginx` конфиг для домена `flight-manager.org`
- `systemd` сервис для `PocketBase`
- `systemd` сервис для backend (FastAPI/Uvicorn)
- скрипт установки зависимостей
- скрипт деплоя приложения
- примеры `.env`

## 1) Целевая структура на сервере

```bash
/opt/flightmanager/
  backend/               # код из backend/
  frontend/              # код из FlightmanagerPro-main/
  frontend/dist/         # собранный фронт
  pocketbase/            # pocketbase binary + pb_data
```

## 2) DNS

У домена и `www` должны быть A/AAAA записи на этот сервер:
- `flight-manager.org`
- `www.flight-manager.org`

## 3) Быстрый запуск

Скопируй этот пакет на сервер, затем:

```bash
cd deploy/flight-manager.org-package
sudo sh scripts/install_dependencies.sh
sudo sh scripts/deploy_app.sh
```

## 4) Что делает `deploy_app.sh`

- копирует backend и frontend в `/opt/flightmanager`
- собирает frontend (`npm ci && npm run build`)
- настраивает Python venv и зависимости backend
- ставит `systemd` юниты:
  - `pocketbase.service`
  - `flightmanager-backend.service`
- ставит `nginx` конфиг `flight-manager.org`
- включает сервисы и перезапускает `nginx`

## 5) Проверка

```bash
systemctl status pocketbase
systemctl status flightmanager-backend
nginx -t
curl -I https://flight-manager.org
curl -I https://flight-manager.org/api/_debug_pb
```

## 6) SSL

После первого запуска выполните:

```bash
sudo certbot --nginx -d flight-manager.org -d www.flight-manager.org
```

## 7) Важно

- Проверь `POCKETBASE_ADMIN_TOKEN` и `POCKETBASE_URL` в `/opt/flightmanager/backend/.env`
- В конфиге backend `POCKETBASE_URL` должен быть `http://127.0.0.1:8090`
- Если нужно хранить `pb_data` отдельно — скорректируй `systemd/pocketbase.service`
