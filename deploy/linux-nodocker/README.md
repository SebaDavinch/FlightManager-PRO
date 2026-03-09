# FlightManagerPro Linux Deploy (без Docker)

Этот вариант для обычного Linux-хостинга через:

- `systemd` для backend (FastAPI)
- `nginx` для фронтенда + reverse proxy `/api/*`

## 0) Что получится

- backend слушает `127.0.0.1:8000`
- nginx слушает `:80`, обслуживает `flight-manager.org` и отдаёт SPA из `/var/www/flightmanagerpro/www`
- код проекта хранится в `/var/www/flightmanagerpro/app`
- PocketBase работает как `systemd` сервис и хранит данные в `/var/www/flightmanagerpro/pocketbase_data`
- `/api/*` проксируется в backend

## Быстрый запуск (одной командой после распаковки)

```bash
cd /var/www/flightmanagerpro/app
chmod +x deploy/linux-nodocker/quick-install.sh
./deploy/linux-nodocker/quick-install.sh
```

Скрипт автоматически:

- ставит системные пакеты,
- пересоздаёт Linux `backend/.venv`,
- ставит Python-зависимости,
- собирает frontend,
- настраивает `systemd` и `nginx`,
- запускает сервисы.

Если на сборке фронтенда появляется `JavaScript heap out of memory` или процесс просто `Killed`:

- скрипты теперь автоматически создают swap при нехватке (по умолчанию до `4G`),
- и автоматически подбирают `NODE_MAX_OLD_SPACE_SIZE`.

Можно задать вручную:

```bash
NODE_MAX_OLD_SPACE_SIZE=6144 ./deploy/linux-nodocker/quick-install.sh
```

Для обычного обновления:

```bash
NODE_MAX_OLD_SPACE_SIZE=6144 ./deploy/linux-nodocker/update.sh
```

Если не хочешь автосвап:

```bash
AUTO_SWAP=0 ./deploy/linux-nodocker/quick-install.sh
```

Если нужно вручную/по шагам — используй секции ниже.

## Готовые скрипты

- `deploy/linux-nodocker/install-deps.sh` — ставит системные и проектные зависимости
- `deploy/linux-nodocker/update.sh` — билдит фронт, выкладывает `www`, перезапускает backend, reload nginx
- `deploy/linux-nodocker/setup-service.sh` — создаёт `systemd` сервис и подключает nginx конфиг
- `deploy/linux-nodocker/setup-pocketbase.sh` — поднимает PocketBase как `systemd` сервис из папки проекта
- `deploy/linux-nodocker/quick-install.sh` — полный one-shot сценарий

## PocketBase (в папке с игрой)

Если бинарник PocketBase лежит в проекте (`pocketbase/pocketbase`, `pocketbase`, `backend/pocketbase` или `bin/pocketbase`),
`quick-install.sh` подхватит его автоматически и создаст сервис `flightmanager-pocketbase`.

Можно запустить отдельно:

```bash
chmod +x deploy/linux-nodocker/setup-pocketbase.sh
PROJECT_DIR=/var/www/flightmanagerpro/app SERVICE_USER=www-data ./deploy/linux-nodocker/setup-pocketbase.sh
```

Проверка:

```bash
systemctl status flightmanager-pocketbase --no-pager -l
curl http://127.0.0.1:8090/api/health
```

Если `flightmanager-pocketbase` уходит в `auto-restart`, проверь что используется корректный бинарник:

```bash
find /var/www/flightmanagerpro/app -maxdepth 4 -type f -name pocketbase -executable
POCKETBASE_BIN=/var/www/flightmanagerpro/app/pocketbase/pocketbase PROJECT_DIR=/var/www/flightmanagerpro/app SERVICE_USER=www-data ./deploy/linux-nodocker/setup-pocketbase.sh
journalctl -u flightmanager-pocketbase -n 80 --no-pager
```

Быстрая проверка бинарника вручную:

```bash
file /var/www/flightmanagerpro/app/pocketbase/pocketbase
/var/www/flightmanagerpro/app/pocketbase/pocketbase --version
/var/www/flightmanagerpro/app/pocketbase/pocketbase serve --http 127.0.0.1:8090 --dir /var/www/flightmanagerpro/pocketbase_data
```

Если команда сразу возвращает `0` и не держит процесс, это нерабочий бинарник для сервиса — подставь корректный через `POCKETBASE_BIN=...`.

Важно: для admin-записей backend ожидает `POCKETBASE_ADMIN_TOKEN` в `backend/.env`.

По умолчанию `setup-pocketbase.sh` запускает PocketBase в safe-mode (`APPLY_PB_MIGRATIONS=0`) и не подхватывает `pb_migrations` из корня проекта.
Это защищает от падений вида `failed to apply migration ... sql: no rows in result set`.

Если нужно применить project-миграции осознанно:

```bash
APPLY_PB_MIGRATIONS=1 PROJECT_DIR=/var/www/flightmanagerpro/app SERVICE_USER=www-data ./deploy/linux-nodocker/setup-pocketbase.sh
```

## 1) Установка пакетов (Ubuntu/Debian)

```bash
sudo apt update
sudo apt install -y python3 python3-venv python3-pip nginx rsync curl ca-certificates gnupg
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

Проверь версию Node.js перед сборкой фронта (должна быть `>=20`):

```bash
node -v
npm -v
```

## 2) Заливка проекта на сервер

Пример целевой папки:

- `/var/www/flightmanagerpro/app` — проект
- `/var/www/flightmanagerpro/www` — статический фронт
- `/var/www/flightmanagerpro/pocketbase_data` — данные PocketBase

## 3) Настройка backend env

```bash
cd /var/www/flightmanagerpro/app
cp backend/.env.example backend/.env
nano backend/.env
```

Заполни:

- `POCKETBASE_URL`
- `POCKETBASE_ADMIN_TOKEN`

## 4) Первый запуск/сборка

```bash
cd /var/www/flightmanagerpro/app
chmod +x deploy/linux-nodocker/update.sh
./deploy/linux-nodocker/update.sh
```

## 4.1) Подключить PocketBase service (обязательно для полного теста)

```bash
sudo cp deploy/linux-nodocker/flightmanager-pocketbase.service /etc/systemd/system/flightmanager-pocketbase.service
sudo systemctl daemon-reload
sudo systemctl enable flightmanager-pocketbase
sudo systemctl start flightmanager-pocketbase
sudo systemctl status flightmanager-pocketbase --no-pager -l
```

## 5) Подключить systemd backend

```bash
sudo cp deploy/linux-nodocker/flightmanager-backend.service /etc/systemd/system/flightmanager-backend.service
sudo systemctl daemon-reload
sudo systemctl enable flightmanager-backend
sudo systemctl start flightmanager-backend
sudo systemctl status flightmanager-backend --no-pager -l
```

## 6) Подключить nginx сайт

```bash
sudo cp deploy/linux-nodocker/nginx-flightmanager.conf /etc/nginx/sites-available/flightmanager
sudo ln -sf /etc/nginx/sites-available/flightmanager /etc/nginx/sites-enabled/flightmanager
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
```

## 7) Проверка

```bash
curl -I http://127.0.0.1/
curl -X POST http://127.0.0.1/api/gateway -H "Content-Type: application/json" -d '{"op":"admin.worlds.list","params":{}}'
```

## 8) Обновление после нового кода

```bash
cd /var/www/flightmanagerpro/app
git pull
./deploy/linux-nodocker/update.sh
```

## Логи

```bash
sudo journalctl -u flightmanager-backend -f
sudo journalctl -u flightmanager-pocketbase -f
sudo tail -f /var/log/nginx/error.log
```
