# FlightManagerPro Linux Deploy

Готовый production-набор для развёртывания на Linux через Docker Compose.

## Что разворачивается

- `web` — Nginx + собранный фронтенд (`FlightmanagerPro-main/dist`)
- `backend` — FastAPI (`backend.main:app`)

Nginx проксирует API:

- `/api/*` -> `backend:8000`
- остальное -> SPA (`index.html` fallback)

## Требования на хостинге

- Ubuntu/Debian/CentOS с Docker + Docker Compose plugin
- Открыт порт `80/tcp`

## 1) Подготовка env

В папке `deploy/linux`:

```bash
cp backend.env.example backend.env
```

Заполни `backend.env`:

- `POCKETBASE_URL`
- `POCKETBASE_ADMIN_TOKEN`

## 2) Сборка и запуск

Из папки `deploy/linux`:

```bash
docker compose up -d --build
```

Проверка:

```bash
docker compose ps
curl -I http://127.0.0.1/
curl -X POST http://127.0.0.1/api/gateway -H "Content-Type: application/json" -d '{"op":"admin.worlds.list","params":{}}'
```

## 3) Обновление после нового кода

```bash
docker compose down
docker compose up -d --build
```

## 4) Логи

```bash
docker compose logs -f web
docker compose logs -f backend
```

## 5) Заливка проекта на сервер

С локальной машины (пример):

```bash
scp -r ./FlightManagerPro user@your-server:/opt/flightmanagerpro
```

Дальше на сервере:

```bash
cd /opt/flightmanagerpro/deploy/linux
cp backend.env.example backend.env
docker compose up -d --build
```
