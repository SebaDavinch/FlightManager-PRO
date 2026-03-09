# FlightManagerPro Discord Bot (MVP)

Отдельный сервис Discord-бота, связанный с игровыми данными в PocketBase.

## Что реализовано

- Привязка игрового аккаунта к Discord: `/link account_id`
- Профиль игрока: `/profile`
- Статистика авиакомпании: `/airline [number]`
  - если авиакомпания одна — показывается сразу
  - если их несколько — бот показывает список `1) 2) 3)` и просит выбрать номер
- Таблица лидеров по миру: `/leaderboard world:<id|name>`
- Информация об альянсе: `/alliance`
- Ссылка приглашения бота для сервера альянса: `/alliance_invite_bot`
- Настройка каналов альянса в Discord: `/alliance_channels`
  - можно вызвать без параметров для просмотра текущих каналов
  - можно передать каналы `leaderboard`, `roster`, `announcements`, `logs` для сохранения
- Уведомления в ЛС о новом игровом ходе: `/alerts off|dm`
- Язык бота для пользователя: `/language ru|en`
- Тикет-система:
  - `/ticket_panel` (admin)
  - выбор языка + кнопка темы + модалка
  - автоматическое создание ветки с тикетом
- Базовые мод-команды (контекстное меню пользователя):
  - `Profile Info`
  - `Kick Member`
  - `Ban Member`
- Новости через команды:
  - `/news_config channel [color_hex]`
  - `/news_post title content [channel] [color_hex]`
- Синхронизация с игровым backend (`/api/admin/discord`):
  - актуальный статус бота (latency/guilds/users/uptime)
  - журнал событий бота в админ-панели
  - счётчики использования slash-команд

## Требования

- Python 3.10+
- Доступ к PocketBase (тот же, что использует игра)
- Discord bot token

## Установка

```powershell
cd discord-bot
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

## Конфиг

1. Скопируй `.env.example` в `.env`
2. Заполни:
   - `DISCORD_BOT_TOKEN`
   - `POCKETBASE_URL`
   - `POCKETBASE_ADMIN_TOKEN`
  - `GAME_BACKEND_URL`
  - `GAME_ADMIN_TOKEN` (тот же админ-токен, что для `/api/admin/*`)

Опционально:
- `DISCORD_GUILD_ID` (быстрый sync slash-команд в одном сервере)
- `ALERT_POLL_SECONDS`
- `DEFAULT_EMBED_COLOR`

## Запуск

```powershell
cd discord-bot
.\.venv\Scripts\Activate.ps1
python bot.py
```

## Важные поля в `fm_users`

Бот использует следующие поля:
- Discord ID: один из `Discord` / `discord` / `discord_id` / `discordId`
- `discord_alerts`: `off` | `dm`
- `discord_lang`: `ru` | `en`

## Примечания MVP

- Уведомления о ходе отправляются по последней записи `airline_daily_finance` для авиакомпании.
- Формат DM уведомления:
  - RU: `Новый ход. Дата дд.мм.гггг ...`
  - EN: `New turn. Date dd.mm.yyyy ...`
- Тикеты создаются как thread в том канале, где опубликована ticket-панель.
