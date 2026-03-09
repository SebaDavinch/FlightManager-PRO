# Flight Manager PRO — Full Hosting Deploy Bundle

Полный deploy-бандл для Ubuntu 22.04/24.04.

## Что внутри
- `app/backend` — backend код
- `app/frontend` — frontend код
- `scripts/install_dependencies.sh` — установка системных зависимостей
- `scripts/deploy.sh` — полный деплой приложения в `/var/www/flightmanagerpro`
- `scripts/check.sh` — базовая валидация после деплоя
- `systemd/*.service` — сервисы PocketBase и backend
- `nginx/flight-manager.org.conf` — nginx vhost
- `env/*.example` — шаблоны env

## Быстрый запуск (без chmod +x)

```sh
cd flight-manager-full-deploy
sudo sh scripts/install_dependencies.sh
sudo sh scripts/deploy.sh
sudo sh scripts/check.sh
```

## SSL

```sh
sudo certbot --nginx -d flight-manager.org -d www.flight-manager.org
```

## Итоговые пути на сервере

- `/var/www/flightmanagerpro/backend`
- `/var/www/flightmanagerpro/frontend`
- `/var/www/flightmanagerpro/pocketbase`

## Важно

1. После деплоя открой и заполни:
   - `/var/www/flightmanagerpro/backend/.env`
2. Минимум нужно задать:
   - `POCKETBASE_URL=http://127.0.0.1:8090`
   - `POCKETBASE_ADMIN_TOKEN=...`
3. Если меняешь домен, поправь:
   - `nginx/flight-manager.org.conf`
