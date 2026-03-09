# Backend: FlightManagerPro

This backend uses FastAPI to provide simple endpoints for the frontend.

Quick start (Windows PowerShell):

```powershell
cd 'C:\Users\grish\Documents\FlightManagerPro\backend'
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

API endpoints:
- `GET /api/state` - returns `{ company, worlds }`
- `POST /api/company` - body `{ name }` to create/set company
- `GET /api/worlds` - list worlds
- `POST /api/worlds` - create world `{ name, players? }`
- `GET /api/worlds/{idx}` - get world by index

Notes:
- Data is persisted to `data.json` in the `backend` folder. This is a simple prototype storage for development.
- Later we can replace storage with a real DB (SQLite/Postgres) and add auth.

Discord bot integration:
- Link flow endpoints:
	- `POST /api/discord/link/generate`
	- `GET /api/discord/link/status`
	- `POST /api/discord/link/disconnect`
	- `POST /api/discord/link/claim`
- Notification endpoints for bot commands (`/notify`, DM delivery):
	- `GET /api/discord/notify/preferences?discord_id=...`
	- `POST /api/discord/notify/preferences`
	- `GET /api/discord/notify/feed?discord_id=...&limit=20`
	- `POST /api/discord/notify/ack`
- Optional bot auth token:
	- set env `DISCORD_BOT_API_TOKEN`
	- send token as `Authorization: Bearer <token>` or `X-Discord-Bot-Token: <token>`
