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
