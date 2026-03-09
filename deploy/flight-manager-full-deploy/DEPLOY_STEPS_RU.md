# Инструкция по установке Flight Manager PRO на хостинг

Эта инструкция рассчитана на Ubuntu 22.04/24.04 и путь установки:
- /var/www/flightmanagerpro

## 0) Что должно быть заранее

1. Домен `flight-manager.org` (и желательно `www.flight-manager.org`) направлен на IP сервера.
2. Доступ по SSH под пользователем с sudo.
3. На сервер загружен архив `flight-manager-full-deploy.zip`.

## 1) Распаковка

```sh
cd /root
unzip -o flight-manager-full-deploy.zip -d flight-manager-full-deploy
cd flight-manager-full-deploy
```

## 2) Установка зависимостей

```sh
sudo sh scripts/install_dependencies.sh
```

Скрипт установит:
- nginx
- python3, venv, pip
- nodejs + npm
- certbot
- вспомогательные утилиты

## 3) Деплой приложения

```sh
sudo sh scripts/deploy.sh
```

Скрипт:
- копирует backend/frontend в `/var/www/flightmanagerpro`
- собирает фронт (`npm ci && npm run build`)
- создаёт backend venv и ставит `requirements.txt`
- ставит PocketBase
- ставит systemd-сервисы
- ставит nginx-конфиг и перезапускает nginx

## 4) Проверка после деплоя

```sh
sudo sh scripts/check.sh
```

Также вручную:

```sh
systemctl status pocketbase
systemctl status flightmanager-backend
nginx -t
curl -I http://127.0.0.1:8000/api/_debug_pb
```

## 5) Заполнить backend .env

Открой файл:

```sh
sudo nano /var/www/flightmanagerpro/backend/.env
```

Минимально нужно:

```env
POCKETBASE_URL=http://127.0.0.1:8090
POCKETBASE_ADMIN_TOKEN=ВАШ_ТОКЕН_АДМИНА
```

После изменения env перезапусти backend:

```sh
sudo systemctl restart flightmanager-backend
```

## 6) Выпуск SSL сертификата

```sh
sudo certbot --nginx -d flight-manager.org -d www.flight-manager.org
```

Проверка:

```sh
curl -I https://flight-manager.org
curl -I https://flight-manager.org/api/_debug_pb
```

## 7) Полезные команды эксплуатации

Логи:

```sh
journalctl -u pocketbase -n 200 --no-pager
journalctl -u flightmanager-backend -n 200 --no-pager
journalctl -u nginx -n 200 --no-pager
```

Перезапуск:

```sh
sudo systemctl restart pocketbase
sudo systemctl restart flightmanager-backend
sudo systemctl restart nginx
```

Автозапуск:

```sh
sudo systemctl enable pocketbase
sudo systemctl enable flightmanager-backend
```

## 8) Где что лежит

- Backend: `/var/www/flightmanagerpro/backend`
- Frontend (исходники): `/var/www/flightmanagerpro/frontend`
- Frontend build: `/var/www/flightmanagerpro/frontend/dist`
- PocketBase binary + data: `/var/www/flightmanagerpro/pocketbase`
- nginx site config: `/etc/nginx/sites-available/flight-manager.org`
- systemd units:
  - `/etc/systemd/system/pocketbase.service`
  - `/etc/systemd/system/flightmanager-backend.service`

## 9) Обновление проекта

При обновлении загружаешь новый архив и повторяешь:

```sh
cd /root/flight-manager-full-deploy
sudo sh scripts/deploy.sh
sudo sh scripts/check.sh
```

Если менялся env — проверь `/var/www/flightmanagerpro/backend/.env`.
