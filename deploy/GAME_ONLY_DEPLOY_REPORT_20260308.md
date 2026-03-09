# Отчёт по готовности: game-only деплой (без Discord-бота)

Дата: 2026-03-08

## 1) Что уже готово

- Подготовлен отдельный архив для деплоя игры:
  - `deploy/flight-manager-game-only-deploy-20260308.zip`
- Архив собран из `deploy/flight-manager-full-deploy` и содержит:
  - frontend (Vite)
  - backend (FastAPI)
  - PocketBase
  - nginx-конфиг и systemd-юниты
- Проверено, что папка `app/discord-bot` в архив не входит.

## 2) Что ещё не доделано в самой игре (по исходникам)

Незакрытые TODO/Coming Soon, не блокирующие базовый деплой, но влияющие на полноту функционала:

1. Fleet — заглушки вместо реальной логики:
   - `Aircraft upgrade system coming soon`
   - `Route assignment system coming soon`
   - Файл: `FlightmanagerPro-main/src/app/pages/Fleet.tsx`

2. Routes — создание маршрута ещё не реализовано полностью:
   - `// TODO: Add proper route creation logic`
   - Файл: `FlightmanagerPro-main/src/app/pages/Routes.tsx`

3. GameContext — текущий ход и язык для fuel-news пока с заглушками:
   - `currentTurn = 0 // TODO: Track turn number properly`
   - `'en' // TODO: Get from language context`
   - Файл: `FlightmanagerPro-main/src/app/contexts/GameContext.tsx`

4. ReportPlayerModal — отправка жалобы не подключена к backend:
   - `// TODO: Implement actual report submission to backend`
   - Файл: `FlightmanagerPro-main/src/app/components/ReportPlayerModal.tsx`

5. Admin-раздел (часть вкладок) в состоянии Coming soon:
   - пример: `FlightmanagerPro-main/src/app/components/admin/AdminUsers.tsx`

## 3) Что обязательно закрыть перед production запуском

1. Заполнить backend env на сервере:
   - `/var/www/flightmanagerpro/backend/.env`
   - минимум: `POCKETBASE_URL`, `POCKETBASE_ADMIN_TOKEN`

2. Выпустить SSL сертификат:
   - `certbot --nginx -d flight-manager.org -d www.flight-manager.org`

3. Прогнать post-deploy checks:
   - `scripts/check.sh`
   - `systemctl status pocketbase`
   - `systemctl status flightmanager-backend`
   - `nginx -t`

## 4) Что переносим на этап «бот позже»

- Деплой и запуск Discord-бота
- systemd-юнит/секреты/healthchecks для бота
- Интеграционные сценарии game <-> bot

## 5) Вывод

Для задачи «сейчас деплоим только игру» текущий пакет готов.
Бот корректно вынесен в следующий этап и не блокирует запуск сайта + API + PocketBase.
