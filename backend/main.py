from fastapi import FastAPI, HTTPException, UploadFile, File, Form, Request
from pydantic import BaseModel
from typing import List, Optional, Dict, Any, Tuple, Set
import json
import os
import time
import threading
import datetime
from dateutil import parser
from dotenv import load_dotenv
try:
    from . import pocketbase_client
except Exception:
    import pocketbase_client
try:
    print(f"[backend] pocketbase_client POCKETBASE_URL={pocketbase_client.POCKETBASE_URL}, ADMIN_TOKEN_SET={bool(pocketbase_client.ADMIN_TOKEN)}")
except Exception as _e:
    print(f"[backend] pocketbase_client import error: {_e}")
from fastapi.staticfiles import StaticFiles
import re
import math
import random
import requests
import shutil
from urllib.parse import quote, urlparse

BASE_DIR = os.path.dirname(__file__)
load_dotenv(os.path.join(BASE_DIR, '.env'))

BASE_DIR = os.path.dirname(__file__)
DATA_FILE = os.path.join(BASE_DIR, 'data.json')
PAGES_CONTENT_FILE = os.path.join(BASE_DIR, 'pages_content.json')
WIKI_CONTENT_FILE = os.path.join(BASE_DIR, 'wiki_content.json')
PROFILE_CONTENT_FILE = os.path.join(BASE_DIR, 'profile_content.json')
NEWS_DIR = os.path.join(BASE_DIR, 'news')
NEWS_CONTENT_FILE = os.path.join(NEWS_DIR, 'content.json')
LEGACY_NEWS_CONTENT_FILE = os.path.join(BASE_DIR, 'news_content.json')
ADMIN_DIR = os.path.join(BASE_DIR, 'admin')
ADMIN_STAFF_FILE = os.path.join(ADMIN_DIR, 'staff.json')
ADMIN_REGISTRATION_FILE = os.path.join(ADMIN_DIR, 'registration.json')
ADMIN_DISCORD_FILE = os.path.join(ADMIN_DIR, 'discord.json')
ADMIN_FINANCES_FILE = os.path.join(ADMIN_DIR, 'finances.json')
ALLIANCE_SETTINGS_FILE = os.path.join(ADMIN_DIR, 'alliance_settings.json')
ALLIANCE_CLIENT_STATE_FILE = os.path.join(ADMIN_DIR, 'alliance_client_state.json')
ALLIANCE_LOGS_DIR = os.path.join(BASE_DIR, 'alliance_logs')
DISCORD_LINK_FILE = os.path.join(ADMIN_DIR, 'discord_links.json')
LANDING_DIR = os.path.join(BASE_DIR, 'landing')
LANDING_CONTENT_FILE = os.path.join(LANDING_DIR, 'content.json')

ALLIANCE_LOG_MAX_BYTES = max(256 * 1024, int(os.getenv('ALLIANCE_LOG_MAX_BYTES', '2097152') or 2097152))
ALLIANCE_LOG_MAX_LIMIT = max(10, int(os.getenv('ALLIANCE_LOG_MAX_LIMIT', '200') or 200))
_alliance_logs_lock = threading.Lock()

class Company(BaseModel):
    name: str

class World(BaseModel):
    name: str
    players: int = 1
    created: Optional[int] = None

app = FastAPI(title='FlightManagerPro API')


@app.get('/api/_debug_pb')
def api_debug_pb():
    """Debug endpoint: report PocketBase client URL and health status."""
    try:
        return {'POCKETBASE_URL': pocketbase_client.POCKETBASE_URL, 'health': pocketbase_client.health()}
    except Exception as e:
        return {'error': str(e)}

# Serve uploaded airline logos
LOGO_DIR = os.path.join(BASE_DIR, 'airline_logos')
os.makedirs(LOGO_DIR, exist_ok=True)
app.mount('/static/airline_logos', StaticFiles(directory=LOGO_DIR), name='airline_logos')

# Serve uploaded alliance logos
ALLIANCE_LOGO_DIR = os.path.join(BASE_DIR, 'alliance_logos')
os.makedirs(ALLIANCE_LOGO_DIR, exist_ok=True)
app.mount('/static/alliance_logos', StaticFiles(directory=ALLIANCE_LOGO_DIR), name='alliance_logos')
os.makedirs(ALLIANCE_LOGS_DIR, exist_ok=True)


@app.on_event('startup')
def startup_restore_worlds():
    """On API startup, restore PB-driven worlds only."""
    if os.getenv('POCKETBASE_ADMIN_TOKEN'):
        try:
            # call existing sync which starts threads for PB records
            try:
                api_pb_game_sync('worlds')
            except Exception:
                # ignore errors during startup
                pass
        except Exception:
            pass

# Background game loop control (per-world threads)
_game_threads = {}
_game_thread_stops = {}
_pb_game_threads = {}
_pb_game_thread_stops = {}
_json_write_lock = threading.Lock()


def _write_json_atomic(file_path: str, payload: Dict[str, Any]) -> None:
    directory = os.path.dirname(file_path)
    if directory:
        os.makedirs(directory, exist_ok=True)

    temp_path = f"{file_path}.tmp-{int(time.time() * 1000)}-{random.randint(1000, 9999)}"
    with _json_write_lock:
        with open(temp_path, 'w', encoding='utf-8') as f:
            json.dump(payload, f, ensure_ascii=False, indent=2)
        os.replace(temp_path, file_path)

def read_data():
    if not os.path.exists(DATA_FILE):
        return {"company": None, "worlds": []}
    with open(DATA_FILE, 'r', encoding='utf-8') as f:
        raw = f.read()

    try:
        payload = json.loads(raw)
        if isinstance(payload, dict):
            return payload
    except Exception:
        pass

    try:
        normalized = raw.lstrip('\ufeff\r\n\t ')
        decoder = json.JSONDecoder()
        payload, _ = decoder.raw_decode(normalized)
        if isinstance(payload, dict):
            return payload
    except Exception:
        pass

    return {"company": None, "worlds": []}

def write_data(data):
    with open(DATA_FILE, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


def _read_pages_content() -> Optional[dict]:
    if not os.path.exists(PAGES_CONTENT_FILE):
        return None
    try:
        with open(PAGES_CONTENT_FILE, 'r', encoding='utf-8') as f:
            payload = json.load(f)
        if isinstance(payload, dict):
            return payload
    except Exception:
        return None
    return None


def _write_pages_content(payload: dict) -> None:
    with open(PAGES_CONTENT_FILE, 'w', encoding='utf-8') as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)


def _read_discord_link_content() -> Optional[dict]:
    if not os.path.exists(DISCORD_LINK_FILE):
        return None
    try:
        with open(DISCORD_LINK_FILE, 'r', encoding='utf-8') as f:
            payload = json.load(f)
        if isinstance(payload, dict):
            return payload
    except Exception:
        return None
    return None


def _write_discord_link_content(payload: dict) -> None:
    with open(DISCORD_LINK_FILE, 'w', encoding='utf-8') as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)


def _read_alliance_settings_content() -> Optional[dict]:
    if not os.path.exists(ALLIANCE_SETTINGS_FILE):
        return None
    try:
        with open(ALLIANCE_SETTINGS_FILE, 'r', encoding='utf-8') as f:
            payload = json.load(f)
        return payload if isinstance(payload, dict) else None
    except Exception:
        return None


def _write_alliance_settings_content(payload: dict) -> None:
    _write_json_atomic(ALLIANCE_SETTINGS_FILE, payload)


def _read_alliance_client_state_content() -> Optional[dict]:
    if not os.path.exists(ALLIANCE_CLIENT_STATE_FILE):
        return None
    try:
        with open(ALLIANCE_CLIENT_STATE_FILE, 'r', encoding='utf-8') as f:
            payload = json.load(f)
        return payload if isinstance(payload, dict) else None
    except Exception:
        return None


def _write_alliance_client_state_content(payload: dict) -> None:
    _write_json_atomic(ALLIANCE_CLIENT_STATE_FILE, payload)


def _read_wiki_content() -> Optional[dict]:
    if not os.path.exists(WIKI_CONTENT_FILE):
        return None
    try:
        with open(WIKI_CONTENT_FILE, 'r', encoding='utf-8') as f:
            payload = json.load(f)
        if isinstance(payload, dict):
            return payload
    except Exception:
        return None
    return None


def _write_wiki_content(payload: dict) -> None:
    with open(WIKI_CONTENT_FILE, 'w', encoding='utf-8') as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)


def _read_profile_content() -> Optional[dict]:
    if not os.path.exists(PROFILE_CONTENT_FILE):
        return None
    try:
        with open(PROFILE_CONTENT_FILE, 'r', encoding='utf-8') as f:
            payload = json.load(f)
        if isinstance(payload, dict):
            return payload
    except Exception:
        return None
    return None


def _write_profile_content(payload: dict) -> None:
    with open(PROFILE_CONTENT_FILE, 'w', encoding='utf-8') as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)


def _read_news_content() -> Optional[dict]:
    source_path = None
    if os.path.exists(NEWS_CONTENT_FILE):
        source_path = NEWS_CONTENT_FILE
    elif os.path.exists(LEGACY_NEWS_CONTENT_FILE):
        source_path = LEGACY_NEWS_CONTENT_FILE

    if not source_path:
        return None

    try:
        with open(source_path, 'r', encoding='utf-8') as f:
            payload = json.load(f)
        if isinstance(payload, dict):
            if source_path == LEGACY_NEWS_CONTENT_FILE and not os.path.exists(NEWS_CONTENT_FILE):
                try:
                    _write_news_content(payload)
                except Exception:
                    pass
            return payload
    except Exception:
        return None
    return None


def _write_news_content(payload: dict) -> None:
    os.makedirs(NEWS_DIR, exist_ok=True)
    with open(NEWS_CONTENT_FILE, 'w', encoding='utf-8') as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)


def _read_admin_staff_content() -> Optional[dict]:
    if not os.path.exists(ADMIN_STAFF_FILE):
        return None
    try:
        with open(ADMIN_STAFF_FILE, 'r', encoding='utf-8') as f:
            payload = json.load(f)
        return payload if isinstance(payload, dict) else None
    except Exception:
        return None


def _validate_admin_token(token: Optional[str]) -> bool:
    """Validate admin token against local `fm_admins` collection in data.json or env var."""
    if not token:
        return False
    try:
        data = read_data()
        admins = data.get('fm_admins') if isinstance(data.get('fm_admins'), list) else []
        for a in admins:
            if str(a.get('tokenKey') or '') == str(token):
                return True
    except Exception:
        pass

    # Allow a fallback token from environment for CI / external bots
    env_token = os.getenv('ADMIN_API_TOKEN') or os.getenv('POCKETBASE_ADMIN_TOKEN')
    if env_token and str(env_token) == str(token):
        return True

    return False


@app.middleware('http')
async def _admin_protect_middleware(request: Request, call_next):
    path = request.url.path or ''
    # Protect any /api/admin endpoints by requiring X-Admin-Token or Bearer token
    if path.startswith('/api/admin'):
        token = request.headers.get('X-Admin-Token') or request.headers.get('Authorization')
        if token and token.lower().startswith('bearer '):
            token = token.split(' ', 1)[1]
        if not _validate_admin_token(token):
            raise HTTPException(status_code=403, detail='admin access required')
    return await call_next(request)


def _write_admin_staff_content(payload: dict) -> None:
    os.makedirs(ADMIN_DIR, exist_ok=True)
    with open(ADMIN_STAFF_FILE, 'w', encoding='utf-8') as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)


def _read_admin_registration_content() -> Optional[dict]:
    if not os.path.exists(ADMIN_REGISTRATION_FILE):
        return None
    try:
        with open(ADMIN_REGISTRATION_FILE, 'r', encoding='utf-8') as f:
            payload = json.load(f)
        return payload if isinstance(payload, dict) else None
    except Exception:
        return None


def _write_admin_registration_content(payload: dict) -> None:
    os.makedirs(ADMIN_DIR, exist_ok=True)
    with open(ADMIN_REGISTRATION_FILE, 'w', encoding='utf-8') as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)


def _read_admin_discord_content() -> Optional[dict]:
    if not os.path.exists(ADMIN_DISCORD_FILE):
        return None
    try:
        with open(ADMIN_DISCORD_FILE, 'r', encoding='utf-8') as f:
            payload = json.load(f)
        return payload if isinstance(payload, dict) else None
    except Exception:
        return None


def _write_admin_discord_content(payload: dict) -> None:
    _write_json_atomic(ADMIN_DISCORD_FILE, payload)


def _read_admin_finances_content() -> Optional[dict]:
    if not os.path.exists(ADMIN_FINANCES_FILE):
        return None
    try:
        with open(ADMIN_FINANCES_FILE, 'r', encoding='utf-8') as f:
            payload = json.load(f)
        return payload if isinstance(payload, dict) else None
    except Exception:
        return None


def _write_admin_finances_content(payload: dict) -> None:
    os.makedirs(ADMIN_DIR, exist_ok=True)
    with open(ADMIN_FINANCES_FILE, 'w', encoding='utf-8') as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)


def _read_landing_content() -> Optional[dict]:
    if not os.path.exists(LANDING_CONTENT_FILE):
        return None
    try:
        with open(LANDING_CONTENT_FILE, 'r', encoding='utf-8') as f:
            payload = json.load(f)
        return payload if isinstance(payload, dict) else None
    except Exception:
        return None


def _write_landing_content(payload: dict) -> None:
    os.makedirs(LANDING_DIR, exist_ok=True)
    with open(LANDING_CONTENT_FILE, 'w', encoding='utf-8') as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)


def _build_landing_content_defaults() -> Dict[str, Any]:
    return {
        'features': [
            {
                'title': 'Fleet Management',
                'desc': 'Purchase, lease, and manage aircraft. Configure seat layouts, IFE systems, and amenities for maximum profit.',
                'color': 'cyan',
                'icon': 'Plane',
            },
            {
                'title': 'Route Network',
                'desc': 'Build global routes with Smart Pair system. Analyze demand, competition, and optimize your network.',
                'color': 'blue',
                'icon': 'Route',
            },
            {
                'title': 'Financial Empire',
                'desc': 'Track revenue, costs, and profits in real-time. Manage fuel hedging, staff salaries, and investments.',
                'color': 'emerald',
                'icon': 'DollarSign',
            },
            {
                'title': 'Alliances',
                'desc': 'Form alliances with other players. Share codeshares, coordinate routes, and dominate the skies together.',
                'color': 'purple',
                'icon': 'Users',
            },
            {
                'title': 'Live World',
                'desc': 'Dynamic weather, fuel prices, and world events affect your airline. Adapt to survive and thrive.',
                'color': 'orange',
                'icon': 'Globe',
            },
            {
                'title': 'Leaderboards',
                'desc': 'Compete with thousands of players worldwide. Climb the ranks and prove your airline management skills.',
                'color': 'amber',
                'icon': 'Trophy',
            },
        ],
        'screenshots': [
            {
                'img': 'https://images.unsplash.com/photo-1728518278514-649c8fe6b949?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhaXJwbGFuZSUyMGNvY2twaXQlMjBuaWdodCUyMGRhc2hib2FyZHxlbnwxfHx8fDE3NzIzNjg2NzZ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
                'label': 'Dashboard & Analytics',
            },
            {
                'img': 'https://images.unsplash.com/photo-1758669246636-17a5f6d972ec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhaXJwb3J0JTIwdGVybWluYWwlMjBtb2Rlcm4lMjBhcmNoaXRlY3R1cmV8ZW58MXx8fHwxNzcyMzUyNTk0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
                'label': 'Airport Operations',
            },
            {
                'img': 'https://images.unsplash.com/photo-1586448911122-f74aa8e3e4b6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3b3JsZCUyMG1hcCUyMGFpcmxpbmUlMjByb3V0ZXMlMjBuZXR3b3JrJTIwZGFya3xlbnwxfHx8fDE3NzIzNjg2Nzh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
                'label': 'Global Route Network',
            },
        ],
    }


@app.get('/api/landing/content')
def api_landing_content_get():
    stored = _read_landing_content()
    defaults = _build_landing_content_defaults()

    if not stored:
        return {'ok': True, **defaults, 'updatedAt': None}

    features = stored.get('features') if isinstance(stored.get('features'), list) else defaults.get('features', [])
    screenshots = stored.get('screenshots') if isinstance(stored.get('screenshots'), list) else defaults.get('screenshots', [])
    return {
        'ok': True,
        'features': features,
        'screenshots': screenshots,
        'updatedAt': stored.get('updatedAt'),
    }


@app.put('/api/landing/content')
def api_landing_content_set(payload: Dict[str, Any]):
    features = payload.get('features')
    screenshots = payload.get('screenshots')

    if not isinstance(features, list):
        raise HTTPException(status_code=400, detail='features list is required')
    if not isinstance(screenshots, list):
        raise HTTPException(status_code=400, detail='screenshots list is required')

    envelope = {
        'features': features,
        'screenshots': screenshots,
        'updatedAt': datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ'),
    }
    _write_landing_content(envelope)
    return {'ok': True, **envelope}

@app.get('/api/state')
def get_state():
    return read_data()


@app.get('/api/pages/content')
def api_pages_content_get():
    stored = _read_pages_content()
    if not stored:
        return {'ok': True, 'pages': None}
    pages = stored.get('pages')
    if not isinstance(pages, list):
        return {'ok': True, 'pages': None}
    return {'ok': True, 'pages': pages, 'updatedAt': stored.get('updatedAt')}


@app.put('/api/pages/content')
def api_pages_content_set(payload: Dict[str, Any]):
    pages = payload.get('pages')
    if not isinstance(pages, list):
        raise HTTPException(status_code=400, detail='pages list is required')

    envelope = {
        'pages': pages,
        'updatedAt': datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ'),
    }
    _write_pages_content(envelope)
    return {'ok': True, 'pages': pages, 'updatedAt': envelope['updatedAt']}


@app.get('/api/wiki/content')
def api_wiki_content_get():
    stored = _read_wiki_content()
    if not stored:
        return {'ok': True, 'categories': None, 'articles': None}

    categories = stored.get('categories')
    articles = stored.get('articles')

    if not isinstance(categories, list):
        categories = None
    if not isinstance(articles, list):
        articles = None

    return {
        'ok': True,
        'categories': categories,
        'articles': articles,
        'updatedAt': stored.get('updatedAt'),
    }


@app.put('/api/wiki/content')
def api_wiki_content_set(payload: Dict[str, Any]):
    categories = payload.get('categories')
    articles = payload.get('articles')

    if not isinstance(categories, list):
        raise HTTPException(status_code=400, detail='categories list is required')
    if not isinstance(articles, list):
        raise HTTPException(status_code=400, detail='articles list is required')

    envelope = {
        'categories': categories,
        'articles': articles,
        'updatedAt': datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ'),
    }
    _write_wiki_content(envelope)
    return {'ok': True, **envelope}


def _extract_bearer_token(request: Request) -> str:
    auth_header = str(request.headers.get('Authorization') or '').strip()
    if not auth_header:
        return ''
    if auth_header.lower().startswith('bearer '):
        return auth_header.split(' ', 1)[1].strip()
    return auth_header


def _resolve_user_record_from_token(token: str) -> dict:
    auth_payload = auth_session(AuthSessionPayload(token=token))
    if not isinstance(auth_payload, dict):
        raise HTTPException(status_code=401, detail='Invalid or expired session token')

    user_record = auth_payload.get('record')
    if not isinstance(user_record, dict):
        raise HTTPException(status_code=401, detail='Invalid or expired session token')
    return user_record


def _find_profile_for_user(profiles: Dict[str, Any], user_id: str, email: str) -> Tuple[str, dict]:
    profile_key = user_id or email
    profile = profiles.get(profile_key) if isinstance(profiles.get(profile_key), dict) else {}
    if not profile and email:
        profile = profiles.get(email) if isinstance(profiles.get(email), dict) else {}
        if profile:
            profile_key = email
    return profile_key, (profile if isinstance(profile, dict) else {})


def _find_profile_by_discord_id(profiles: Dict[str, Any], discord_id: str) -> Tuple[str, dict]:
    target = str(discord_id or '').strip()
    if not target:
        return '', {}

    for key, profile in (profiles or {}).items():
        if not isinstance(profile, dict):
            continue
        connections = profile.get('connections') if isinstance(profile.get('connections'), dict) else {}
        discord = connections.get('discord') if isinstance(connections.get('discord'), dict) else {}
        if str(discord.get('id') or '').strip() == target and bool(discord.get('connected')):
            return str(key), profile

    return '', {}


def _require_discord_bot_auth(request: Request) -> None:
    expected = str(os.getenv('DISCORD_BOT_API_TOKEN') or '').strip()
    if not expected:
        return

    auth_header = str(request.headers.get('Authorization') or '').strip()
    bot_header = str(request.headers.get('X-Discord-Bot-Token') or '').strip()

    provided = bot_header
    if not provided and auth_header.lower().startswith('bearer '):
        provided = auth_header[7:].strip()

    if provided != expected:
        raise HTTPException(status_code=401, detail='Invalid Discord bot token')


def _looks_like_email(value: str) -> bool:
    return '@' in str(value or '')


def _resolve_user_and_airline_ids_for_profile(profile_key: str, profile: Dict[str, Any]) -> Tuple[str, List[str]]:
    resolved_user_id = str((profile or {}).get('user_id') or (profile or {}).get('userId') or '').strip()
    profile_key = str(profile_key or '').strip()

    if not resolved_user_id and profile_key and not _looks_like_email(profile_key):
        resolved_user_id = profile_key

    profile_email = str((profile or {}).get('email') or '').strip().lower()
    if not profile_email and _looks_like_email(profile_key):
        profile_email = profile_key.lower()

    if not resolved_user_id and profile_email:
        try:
            users = _get_items(
                pocketbase_client.get_records(
                    'fm_users',
                    params={'perPage': 50, 'filter': f'email = "{profile_email}"'}
                )
            )
            if users:
                resolved_user_id = str((users[0] or {}).get('id') or '').strip()
        except Exception:
            resolved_user_id = ''

    airline_ids: List[str] = []
    if resolved_user_id:
        try:
            airlines = _get_items(
                pocketbase_client.get_records(
                    'airlines',
                    params={'perPage': 200, 'filter': f'user = "{resolved_user_id}"'}
                )
            )
            airline_ids = [str(item.get('id') or '').strip() for item in (airlines or []) if str(item.get('id') or '').strip()]
        except Exception:
            airline_ids = []

    return resolved_user_id, airline_ids


def _is_discord_notif_enabled(notifications: Dict[str, Any], notification_type: str) -> bool:
    settings = notifications if isinstance(notifications, dict) else {}
    if settings.get('discordDM') is False:
        return False

    n_type = str(notification_type or '').lower().strip()
    if n_type in ('news', 'news_update', 'news_breaking'):
        return bool(settings.get('newsPush', True))
    if n_type in ('event', 'events', 'incident'):
        return bool(settings.get('eventsPush', True))
    if n_type in ('maintenance', 'service', 'maintenance_alert'):
        return bool(settings.get('maintenancePush', True))
    if n_type in ('alliance', 'alliance_message', 'alliance_invite'):
        return bool(settings.get('allianceMessages', True))
    if n_type in ('delivery', 'delivery_pending', 'market', 'market_update'):
        return bool(settings.get('marketUpdates', True))
    return bool(settings.get('gameAlerts', True))


def _normalize_discord_notification_item(item: Dict[str, Any]) -> Dict[str, Any]:
    notification_id = str(item.get('id') or '')
    ts = str(item.get('timestamp') or item.get('created') or '')
    return {
        'id': notification_id,
        'type': str(item.get('type') or 'generic'),
        'title': str(item.get('title') or 'Notification'),
        'message': str(item.get('message') or ''),
        'timestamp': ts,
        'read': bool(item.get('read')),
        'world_id': item.get('world_id'),
        'airline_id': item.get('airline_id'),
    }


def _world_date_from_record(world_record: dict) -> datetime.date:
    year = int((world_record or {}).get('year') or datetime.datetime.utcnow().year)
    world_day = int((world_record or {}).get('day') or 1)
    dt = datetime.datetime(year, 1, 1) + datetime.timedelta(days=max(0, world_day - 1))
    return dt.date()


def _resolve_world_id_local(world_ref: Optional[str]) -> Optional[str]:
    if not world_ref:
        return None

    value = str(world_ref).strip()
    if not value:
        return None

    lowered = value.lower()
    data = read_data()

    worlds = data.get('worlds') if isinstance(data.get('worlds'), list) else []
    for world in worlds:
        if not isinstance(world, dict):
            continue
        candidates = [
            str(world.get('id') or '').strip().lower(),
            str(world.get('name') or '').strip().lower(),
            str(world.get('serverId') or '').strip().lower(),
            str(world.get('slug') or '').strip().lower(),
        ]
        if lowered in [candidate for candidate in candidates if candidate]:
            return str(world.get('id') or value)

    worlds_states = data.get('worlds_states') if isinstance(data.get('worlds_states'), dict) else {}
    for state_id in worlds_states.keys():
        state_key = str(state_id or '').strip()
        if state_key.lower() == lowered:
            return state_key

    return None


def _world_record_from_local(world_id: str) -> dict:
    data = read_data()
    worlds_states = data.get('worlds_states') if isinstance(data.get('worlds_states'), dict) else {}
    state = worlds_states.get(str(world_id)) if isinstance(worlds_states.get(str(world_id)), dict) else None
    if state:
        return {
            'id': str(world_id),
            'name': state.get('name') or str(world_id),
            'year': int(state.get('year') or datetime.datetime.utcnow().year),
            'day': int(state.get('day') or 1),
        }

    worlds = data.get('worlds') if isinstance(data.get('worlds'), list) else []
    lowered = str(world_id or '').strip().lower()
    for world in worlds:
        if not isinstance(world, dict):
            continue
        world_id_value = str(world.get('id') or '').strip()
        world_name_value = str(world.get('name') or '').strip()
        if world_id_value.lower() == lowered or world_name_value.lower() == lowered:
            return {
                'id': world_id_value or str(world_id),
                'name': world_name_value or str(world_id),
                'year': int(world.get('year') or datetime.datetime.utcnow().year),
                'day': int(world.get('day') or 1),
            }

    return {
        'id': str(world_id),
        'name': str(world_id),
        'year': datetime.datetime.utcnow().year,
        'day': 1,
    }


def _resolve_local_airline(airline_id: str) -> Optional[dict]:
    data = read_data()
    airlines = data.get('airlines') if isinstance(data.get('airlines'), list) else []
    for entry in airlines:
        if not isinstance(entry, dict):
            continue
        if str(entry.get('id') or '').strip() != str(airline_id or '').strip():
            continue

        nested = entry.get('airline') if isinstance(entry.get('airline'), dict) else {}
        balance = entry.get('balance')
        if balance in (None, ''):
            balance = nested.get('balance')

        return {
            'id': str(entry.get('id') or airline_id),
            'headquarters': entry.get('headquarters') or nested.get('headquarters') or nested.get('hubAirport'),
            'balance': float(balance or 0),
            'name': entry.get('name') or nested.get('name'),
            'iata_code': entry.get('iata_code') or nested.get('iata') or nested.get('iata_code'),
            'icao_code': entry.get('icao_code') or nested.get('icao') or nested.get('icao_code'),
            'world': entry.get('world') or entry.get('serverId'),
        }

    return None


def _resolve_local_aircraft_type(type_id: str, model_name: Optional[str] = None) -> Optional[dict]:
    candidate_id = str(type_id or '').strip()
    candidate_model = str(model_name or '').strip().lower()

    for idx, reference in enumerate(REFERENCE_AIRCRAFT_TYPES):
        ref_id = f'ref-aircraft-{idx + 1}'
        ref_model = str(reference.get('model') or '').strip().lower()
        if candidate_id and (candidate_id == ref_id or candidate_id.lower() == ref_model):
            return {'id': ref_id, **reference}
        if candidate_model and ref_model == candidate_model:
            return {'id': ref_id, **reference}

    if REFERENCE_AIRCRAFT_TYPES:
        return {'id': 'ref-aircraft-1', **REFERENCE_AIRCRAFT_TYPES[0]}
    return None


def _get_local_aircraft_world_items(airline_id: Optional[str] = None, world_id: Optional[str] = None) -> List[dict]:
    data = read_data()
    items = data.get('aircraft_world_local') if isinstance(data.get('aircraft_world_local'), list) else []
    result: List[dict] = []
    for item in items:
        if not isinstance(item, dict):
            continue
        if airline_id and str(item.get('airline_id') or '') != str(airline_id):
            continue
        if world_id and str(item.get('world_id') or '') != str(world_id):
            continue
        result.append(item)
    return result


def _persist_local_aircraft_world_item(item: dict) -> None:
    data = read_data()
    items = data.get('aircraft_world_local') if isinstance(data.get('aircraft_world_local'), list) else []
    items.append(item)
    data['aircraft_world_local'] = items
    write_data(data)


def _update_local_airline_balance(airline_id: str, new_balance: float) -> dict:
    data = read_data()
    airlines = data.get('airlines') if isinstance(data.get('airlines'), list) else []
    updated: dict = {
        'id': str(airline_id),
        'balance': float(new_balance),
    }

    for entry in airlines:
        if not isinstance(entry, dict):
            continue
        if str(entry.get('id') or '').strip() != str(airline_id or '').strip():
            continue

        if isinstance(entry.get('airline'), dict):
            entry['airline']['balance'] = float(new_balance)
            updated = {
                'id': str(entry.get('id') or airline_id),
                'balance': float(new_balance),
                'name': entry['airline'].get('name'),
            }
        else:
            entry['balance'] = float(new_balance)
            updated = {
                'id': str(entry.get('id') or airline_id),
                'balance': float(new_balance),
                'name': entry.get('name'),
            }
        break

    data['airlines'] = airlines
    write_data(data)
    return updated


def _activate_due_deliveries(world_id: str, current_date_iso: str) -> List[dict]:
    delivered: List[dict] = []
    if not world_id:
        return delivered

    try:
        pending = _get_items(
            pocketbase_client.get_records(
                'aircraft_world',
                params={'perPage': 2000, 'filter': f'world_id = "{world_id}" && on_delivery = true'}
            )
        )
    except Exception:
        try:
            pending = _get_items(
                pocketbase_client.get_records(
                    'aircraft_world',
                    params={'perPage': 2000, 'filter': f'world_id = "{world_id}"'}
                )
            )
        except Exception:
            pending = []

    for aircraft in (pending or []):
        if not bool(aircraft.get('on_delivery')):
            continue

        delivery_date_raw = str(aircraft.get('delivery_date') or '').strip()
        if not delivery_date_raw:
            continue
        delivery_date = delivery_date_raw[:10]
        if delivery_date > current_date_iso:
            continue

        try:
            updated = pocketbase_client.update_record(
                'aircraft_world',
                str(aircraft.get('id')),
                {
                    'on_delivery': False,
                    'status': 'available',
                },
            )
        except Exception:
            continue

        type_rec = {}
        type_id = aircraft.get('type_id') or aircraft.get('modelId')
        if type_id:
            try:
                type_rec = pocketbase_client.get_record('aircraft_types', str(type_id)) or {}
            except Exception:
                type_rec = {}

        notification_payload = {
            'id': f"delivery-{updated.get('id')}",
            'type': 'delivery',
            'title': 'Aircraft Delivered',
            'message': (
                f"{type_rec.get('manufacturer') or ''} {type_rec.get('model') or ''} "
                f"({updated.get('registration') or aircraft.get('registration') or 'N/A'}) has been delivered to your fleet"
            ).strip(),
            'timestamp': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
            'read': False,
            'airline_id': updated.get('airline_id') or aircraft.get('airline_id'),
            'world_id': world_id,
        }
        try:
            pocketbase_client.create_record('notifications', notification_payload)
        except Exception:
            pass

        delivered.append({
            'aircraft_id': str(updated.get('id') or aircraft.get('id') or ''),
            'delivery_date': delivery_date,
        })

    try:
        data = read_data()
        local_items = data.get('aircraft_world_local') if isinstance(data.get('aircraft_world_local'), list) else []
        changed_local = False

        for aircraft in local_items:
            if not isinstance(aircraft, dict):
                continue
            if str(aircraft.get('world_id') or '') != str(world_id):
                continue
            if not bool(aircraft.get('on_delivery')):
                continue

            delivery_date_raw = str(aircraft.get('delivery_date') or '').strip()
            if not delivery_date_raw:
                continue
            delivery_date = delivery_date_raw[:10]
            if delivery_date > current_date_iso:
                continue

            aircraft['on_delivery'] = False
            aircraft['status'] = 'available'
            changed_local = True

            delivered.append({
                'aircraft_id': str(aircraft.get('id') or ''),
                'delivery_date': delivery_date,
            })

        if changed_local:
            data['aircraft_world_local'] = local_items
            write_data(data)
    except Exception:
        pass

    return delivered


@app.get('/api/profile')
def api_profile_get(request: Request):
    token = _extract_bearer_token(request)
    if not token:
        raise HTTPException(status_code=401, detail='Authorization token required')

    user_record = _resolve_user_record_from_token(token)
    user_id = str(user_record.get('id') or '').strip()
    email = str(user_record.get('email') or '').strip().lower()
    default_nickname = str(user_record.get('username') or user_record.get('nickname') or email.split('@')[0] or '').strip()

    stored = _read_profile_content() or {}
    profiles = stored.get('profiles') if isinstance(stored.get('profiles'), dict) else {}

    profile = profiles.get(user_id) if user_id else None
    if not isinstance(profile, dict) and email:
        profile = profiles.get(email)
    if not isinstance(profile, dict):
        profile = {}

    return {
        'ok': True,
        'profile': {
            'nickname': str(profile.get('nickname') or default_nickname),
            'bio': str(profile.get('bio') or ''),
            'timezone': str(profile.get('timezone') or 'UTC'),
            'avatar': profile.get('avatar') if isinstance(profile.get('avatar'), str) else None,
            'notifications': profile.get('notifications') if isinstance(profile.get('notifications'), dict) else {},
            'connections': profile.get('connections') if isinstance(profile.get('connections'), dict) else {},
            'activities': profile.get('activities') if isinstance(profile.get('activities'), list) else [],
            'updatedAt': profile.get('updatedAt'),
        },
        'user': {
            'id': user_id,
            'email': email,
            'nickname': default_nickname,
        },
    }


@app.put('/api/profile')
def api_profile_set(payload: Dict[str, Any], request: Request):
    token = _extract_bearer_token(request)
    if not token:
        raise HTTPException(status_code=401, detail='Authorization token required')

    user_record = _resolve_user_record_from_token(token)
    user_id = str(user_record.get('id') or '').strip()
    email = str(user_record.get('email') or '').strip().lower()
    if not user_id and not email:
        raise HTTPException(status_code=400, detail='Unable to resolve current user')

    stored = _read_profile_content() or {}
    profiles = stored.get('profiles') if isinstance(stored.get('profiles'), dict) else {}
    profile_key = user_id or email

    existing = profiles.get(profile_key) if isinstance(profiles.get(profile_key), dict) else {}

    updated_profile = dict(existing)
    for key in ('nickname', 'bio', 'timezone', 'avatar'):
        if key in payload:
            value = payload.get(key)
            if value is None:
                updated_profile[key] = None
            else:
                updated_profile[key] = str(value)

    for key in ('notifications', 'connections'):
        if key in payload:
            value = payload.get(key)
            if not isinstance(value, dict):
                raise HTTPException(status_code=400, detail=f'{key} must be an object')
            updated_profile[key] = value

    if 'activities' in payload:
        activities = payload.get('activities')
        if not isinstance(activities, list):
            raise HTTPException(status_code=400, detail='activities must be a list')
        updated_profile['activities'] = activities

    updated_profile['updatedAt'] = datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ')

    profiles[profile_key] = updated_profile
    envelope = {
        'profiles': profiles,
        'updatedAt': updated_profile['updatedAt'],
    }
    _write_profile_content(envelope)

    return {
        'ok': True,
        'profile': updated_profile,
        'updatedAt': updated_profile['updatedAt'],
    }


@app.post('/api/discord/link/generate')
def api_discord_link_generate(request: Request):
    token = _extract_bearer_token(request)
    if not token:
        raise HTTPException(status_code=401, detail='Authorization token required')

    user_record = _resolve_user_record_from_token(token)
    user_id = str(user_record.get('id') or '').strip()
    email = str(user_record.get('email') or '').strip().lower()
    if not user_id and not email:
        raise HTTPException(status_code=400, detail='Unable to resolve current user')

    now = datetime.datetime.utcnow()
    expires_at = now + datetime.timedelta(minutes=10)
    code = ''.join(random.choice('ABCDEFGHJKLMNPQRSTUVWXYZ23456789') for _ in range(8))

    stored = _read_discord_link_content() or {}
    links = stored.get('links') if isinstance(stored.get('links'), dict) else {}

    cleaned_links: Dict[str, Any] = {}
    now_iso = now.strftime('%Y-%m-%dT%H:%M:%SZ')
    for existing_code, entry in links.items():
        if not isinstance(entry, dict):
            continue
        expires_existing = str(entry.get('expiresAt') or '')
        if expires_existing and expires_existing < now_iso:
            continue
        if str(entry.get('status') or 'pending') != 'pending':
            continue
        cleaned_links[str(existing_code)] = entry

    cleaned_links[code] = {
        'code': code,
        'user_id': user_id,
        'email': email,
        'status': 'pending',
        'createdAt': now.strftime('%Y-%m-%dT%H:%M:%SZ'),
        'expiresAt': expires_at.strftime('%Y-%m-%dT%H:%M:%SZ'),
    }

    _write_discord_link_content({
        'links': cleaned_links,
        'updatedAt': now.strftime('%Y-%m-%dT%H:%M:%SZ'),
    })

    return {
        'ok': True,
        'code': code,
        'expiresAt': expires_at.strftime('%Y-%m-%dT%H:%M:%SZ'),
        'command': f'/link {code}',
    }


@app.get('/api/discord/link/status')
def api_discord_link_status(request: Request):
    token = _extract_bearer_token(request)
    if not token:
        raise HTTPException(status_code=401, detail='Authorization token required')

    user_record = _resolve_user_record_from_token(token)
    user_id = str(user_record.get('id') or '').strip()
    email = str(user_record.get('email') or '').strip().lower()

    profile_store = _read_profile_content() or {}
    profiles = profile_store.get('profiles') if isinstance(profile_store.get('profiles'), dict) else {}
    profile_key, profile = _find_profile_for_user(profiles, user_id, email)
    _ = profile_key
    connections = profile.get('connections') if isinstance(profile.get('connections'), dict) else {}
    discord = connections.get('discord') if isinstance(connections.get('discord'), dict) else {}

    pending_code = None
    pending_expires_at = None
    now_iso = datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ')
    links_store = _read_discord_link_content() or {}
    links = links_store.get('links') if isinstance(links_store.get('links'), dict) else {}
    for entry in links.values():
        if not isinstance(entry, dict):
            continue
        if str(entry.get('status') or '') != 'pending':
            continue
        if str(entry.get('expiresAt') or '') < now_iso:
            continue
        if str(entry.get('user_id') or '') == user_id or (email and str(entry.get('email') or '').lower() == email):
            pending_code = str(entry.get('code') or '')
            pending_expires_at = str(entry.get('expiresAt') or '')
            break

    return {
        'ok': True,
        'connected': bool(discord.get('connected')),
        'discord': {
            'id': discord.get('id'),
            'username': discord.get('username'),
            'linkedAt': discord.get('linkedAt'),
        },
        'pending': {
            'code': pending_code,
            'expiresAt': pending_expires_at,
        }
    }


@app.post('/api/discord/link/disconnect')
def api_discord_link_disconnect(request: Request):
    token = _extract_bearer_token(request)
    if not token:
        raise HTTPException(status_code=401, detail='Authorization token required')

    user_record = _resolve_user_record_from_token(token)
    user_id = str(user_record.get('id') or '').strip()
    email = str(user_record.get('email') or '').strip().lower()
    if not user_id and not email:
        raise HTTPException(status_code=400, detail='Unable to resolve current user')

    stored = _read_profile_content() or {}
    profiles = stored.get('profiles') if isinstance(stored.get('profiles'), dict) else {}
    profile_key, profile = _find_profile_for_user(profiles, user_id, email)

    connections = profile.get('connections') if isinstance(profile.get('connections'), dict) else {}
    connections['discord'] = {
        'connected': False,
        'username': None,
        'id': None,
        'linkedAt': None,
    }
    profile['connections'] = connections
    profile['updatedAt'] = datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ')
    profiles[profile_key] = profile

    _write_profile_content({
        'profiles': profiles,
        'updatedAt': profile['updatedAt'],
    })

    return {'ok': True, 'connected': False}


@app.post('/api/discord/link/claim')
def api_discord_link_claim(payload: Dict[str, Any]):
    code = str(payload.get('code') or '').strip().upper()
    discord_id = str(payload.get('discord_id') or payload.get('discordId') or '').strip()
    discord_username = str(payload.get('discord_username') or payload.get('discordUsername') or '').strip()

    if not code:
        raise HTTPException(status_code=400, detail='code is required')
    if not discord_id:
        raise HTTPException(status_code=400, detail='discord_id is required')

    links_store = _read_discord_link_content() or {}
    links = links_store.get('links') if isinstance(links_store.get('links'), dict) else {}
    entry = links.get(code) if isinstance(links.get(code), dict) else None
    if not entry:
        raise HTTPException(status_code=404, detail='Link code not found')
    if str(entry.get('status') or '') != 'pending':
        raise HTTPException(status_code=400, detail='Link code already used')

    now_iso = datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ')
    expires_at = str(entry.get('expiresAt') or '')
    if expires_at and expires_at < now_iso:
        raise HTTPException(status_code=400, detail='Link code expired')

    user_id = str(entry.get('user_id') or '').strip()
    email = str(entry.get('email') or '').strip().lower()
    if not user_id and not email:
        raise HTTPException(status_code=400, detail='Invalid link code payload')

    profile_store = _read_profile_content() or {}
    profiles = profile_store.get('profiles') if isinstance(profile_store.get('profiles'), dict) else {}
    profile_key, profile = _find_profile_for_user(profiles, user_id, email)

    connections = profile.get('connections') if isinstance(profile.get('connections'), dict) else {}
    connections['discord'] = {
        'connected': True,
        'id': discord_id,
        'username': discord_username or None,
        'linkedAt': now_iso,
    }
    profile['connections'] = connections
    profile['updatedAt'] = now_iso
    profiles[profile_key] = profile

    _write_profile_content({
        'profiles': profiles,
        'updatedAt': now_iso,
    })

    entry['status'] = 'linked'
    entry['usedAt'] = now_iso
    entry['discord_id'] = discord_id
    entry['discord_username'] = discord_username or None
    links[code] = entry
    _write_discord_link_content({
        'links': links,
        'updatedAt': now_iso,
    })

    try:
        if user_id:
            pocketbase_client.update_record('fm_users', user_id, {'discord_id': discord_id})
    except Exception:
        pass

    return {
        'ok': True,
        'linked': True,
        'user_id': user_id,
        'discord': {
            'id': discord_id,
            'username': discord_username or None,
            'linkedAt': now_iso,
        }
    }


@app.get('/api/discord/notify/preferences')
def api_discord_notify_preferences(discord_id: str, request: Request):
    _require_discord_bot_auth(request)

    discord_id = str(discord_id or '').strip()
    if not discord_id:
        raise HTTPException(status_code=400, detail='discord_id is required')

    profile_store = _read_profile_content() or {}
    profiles = profile_store.get('profiles') if isinstance(profile_store.get('profiles'), dict) else {}
    profile_key, profile = _find_profile_by_discord_id(profiles, discord_id)
    if not profile_key:
        raise HTTPException(status_code=404, detail='Linked profile not found for discord_id')

    notifications = profile.get('notifications') if isinstance(profile.get('notifications'), dict) else {}
    return {
        'ok': True,
        'profile_key': profile_key,
        'discord_id': discord_id,
        'notifications': {
            'discordDM': bool(notifications.get('discordDM', False)),
            'newsPush': bool(notifications.get('newsPush', True)),
            'eventsPush': bool(notifications.get('eventsPush', True)),
            'maintenancePush': bool(notifications.get('maintenancePush', True)),
            'gameAlerts': bool(notifications.get('gameAlerts', True)),
            'allianceMessages': bool(notifications.get('allianceMessages', True)),
            'marketUpdates': bool(notifications.get('marketUpdates', True)),
        },
    }


@app.post('/api/discord/notify/preferences')
def api_discord_notify_preferences_set(payload: Dict[str, Any], request: Request):
    _require_discord_bot_auth(request)

    discord_id = str(payload.get('discord_id') or payload.get('discordId') or '').strip()
    raw_notifications = payload.get('notifications')
    if not discord_id:
        raise HTTPException(status_code=400, detail='discord_id is required')
    if not isinstance(raw_notifications, dict):
        raise HTTPException(status_code=400, detail='notifications object is required')

    allowed_keys = {
        'discordDM',
        'newsPush',
        'eventsPush',
        'maintenancePush',
        'gameAlerts',
        'allianceMessages',
        'marketUpdates',
    }

    profile_store = _read_profile_content() or {}
    profiles = profile_store.get('profiles') if isinstance(profile_store.get('profiles'), dict) else {}
    profile_key, profile = _find_profile_by_discord_id(profiles, discord_id)
    if not profile_key:
        raise HTTPException(status_code=404, detail='Linked profile not found for discord_id')

    existing_notifications = profile.get('notifications') if isinstance(profile.get('notifications'), dict) else {}
    updated_notifications = dict(existing_notifications)

    for key, value in raw_notifications.items():
        if key not in allowed_keys:
            continue
        updated_notifications[key] = bool(value)

    profile['notifications'] = updated_notifications
    profile['updatedAt'] = datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ')
    profiles[profile_key] = profile

    _write_profile_content({
        'profiles': profiles,
        'updatedAt': profile['updatedAt'],
    })

    return {
        'ok': True,
        'discord_id': discord_id,
        'notifications': updated_notifications,
        'updatedAt': profile['updatedAt'],
    }


@app.get('/api/discord/notify/feed')
def api_discord_notify_feed(discord_id: str, request: Request, limit: int = 20, include_read: bool = False):
    _require_discord_bot_auth(request)

    discord_id = str(discord_id or '').strip()
    if not discord_id:
        raise HTTPException(status_code=400, detail='discord_id is required')

    limit = max(1, min(100, int(limit or 20)))

    profile_store = _read_profile_content() or {}
    profiles = profile_store.get('profiles') if isinstance(profile_store.get('profiles'), dict) else {}
    profile_key, profile = _find_profile_by_discord_id(profiles, discord_id)
    if not profile_key:
        raise HTTPException(status_code=404, detail='Linked profile not found for discord_id')

    notifications_settings = profile.get('notifications') if isinstance(profile.get('notifications'), dict) else {}
    if notifications_settings.get('discordDM') is False:
        return {'ok': True, 'discord_id': discord_id, 'items': [], 'count': 0, 'disabled': True}

    user_id, airline_ids = _resolve_user_and_airline_ids_for_profile(profile_key, profile)
    raw_items: List[Dict[str, Any]] = []

    if user_id:
        try:
            user_filter = f'user_id = "{user_id}"'
            if not include_read:
                user_filter += ' && read = false'
            raw_items.extend(_get_items(pocketbase_client.get_records(
                'notifications',
                params={'perPage': 200, 'filter': user_filter, 'sort': '-timestamp,-created'}
            )))
        except Exception:
            pass

    for airline_id in (airline_ids or []):
        if not airline_id:
            continue
        try:
            airline_filter = f'airline_id = "{airline_id}"'
            if not include_read:
                airline_filter += ' && read = false'
            raw_items.extend(_get_items(pocketbase_client.get_records(
                'notifications',
                params={'perPage': 200, 'filter': airline_filter, 'sort': '-timestamp,-created'}
            )))
        except Exception:
            continue

    deduped: List[Dict[str, Any]] = []
    seen_ids: Set[str] = set()
    for item in raw_items:
        item_id = str(item.get('id') or '').strip()
        if item_id and item_id in seen_ids:
            continue
        if item_id:
            seen_ids.add(item_id)
        if not _is_discord_notif_enabled(notifications_settings, str(item.get('type') or '')):
            continue
        deduped.append(_normalize_discord_notification_item(item))

    deduped.sort(key=lambda item: str(item.get('timestamp') or ''), reverse=True)
    result = deduped[:limit]

    return {
        'ok': True,
        'discord_id': discord_id,
        'user_id': user_id or None,
        'items': result,
        'count': len(result),
    }


@app.post('/api/discord/notify/ack')
def api_discord_notify_ack(payload: Dict[str, Any], request: Request):
    _require_discord_bot_auth(request)

    discord_id = str(payload.get('discord_id') or payload.get('discordId') or '').strip()
    notification_ids = payload.get('notification_ids') or payload.get('notificationIds')
    if not discord_id:
        raise HTTPException(status_code=400, detail='discord_id is required')
    if not isinstance(notification_ids, list) or not notification_ids:
        raise HTTPException(status_code=400, detail='notification_ids list is required')

    profile_store = _read_profile_content() or {}
    profiles = profile_store.get('profiles') if isinstance(profile_store.get('profiles'), dict) else {}
    profile_key, profile = _find_profile_by_discord_id(profiles, discord_id)
    if not profile_key:
        raise HTTPException(status_code=404, detail='Linked profile not found for discord_id')

    user_id, airline_ids = _resolve_user_and_airline_ids_for_profile(profile_key, profile)
    allowed_airline_ids = {str(airline_id) for airline_id in (airline_ids or []) if airline_id}
    marked = 0

    for notification_id in notification_ids:
        nid = str(notification_id or '').strip()
        if not nid:
            continue

        try:
            record = pocketbase_client.get_record('notifications', nid) or {}
        except Exception:
            continue

        record_user_id = str(record.get('user_id') or '').strip()
        record_airline_id = str(record.get('airline_id') or '').strip()
        if user_id and record_user_id and record_user_id == user_id:
            pass
        elif record_airline_id and record_airline_id in allowed_airline_ids:
            pass
        else:
            continue

        try:
            pocketbase_client.update_record('notifications', nid, {'read': True})
            marked += 1
        except Exception:
            continue

    return {
        'ok': True,
        'discord_id': discord_id,
        'marked': marked,
    }


@app.get('/api/news/content')
def api_news_content_get():
    stored = _read_news_content()
    if not stored:
        return {'ok': True, 'articles': None}
    articles = stored.get('articles')
    if not isinstance(articles, list):
        return {'ok': True, 'articles': None}
    return {'ok': True, 'articles': articles, 'updatedAt': stored.get('updatedAt')}


@app.put('/api/news/content')
def api_news_content_set(payload: Dict[str, Any]):
    articles = payload.get('articles')
    if not isinstance(articles, list):
        raise HTTPException(status_code=400, detail='articles list is required')

    envelope = {
        'articles': articles,
        'updatedAt': datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ'),
    }
    _write_news_content(envelope)
    return {'ok': True, 'articles': articles, 'updatedAt': envelope['updatedAt']}


@app.get('/api/admin/staff')
def api_admin_staff_get():
    stored = _read_admin_staff_content()
    if not stored:
        return {'ok': True, 'staff': None}
    staff = stored.get('staff')
    if not isinstance(staff, list):
        return {'ok': True, 'staff': None}
    return {'ok': True, 'staff': staff, 'updatedAt': stored.get('updatedAt')}


@app.put('/api/admin/staff')
def api_admin_staff_set(payload: Dict[str, Any]):
    staff = payload.get('staff')
    if not isinstance(staff, list):
        raise HTTPException(status_code=400, detail='staff list is required')

    envelope = {
        'staff': staff,
        'updatedAt': datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ'),
    }
    _write_admin_staff_content(envelope)
    return {'ok': True, 'staff': staff, 'updatedAt': envelope['updatedAt']}


def _build_admin_registration_world_defaults() -> List[Dict[str, Any]]:
    try:
        worlds_payload = api_admin_worlds_list()
    except Exception:
        worlds_payload = {'worlds': []}

    worlds_raw = worlds_payload.get('worlds') if isinstance(worlds_payload, dict) else []
    if not isinstance(worlds_raw, list):
        worlds_raw = []

    defaults: List[Dict[str, Any]] = []
    for world in worlds_raw:
        if not isinstance(world, dict):
            continue
        status = str(world.get('status') or '').lower()
        defaults.append({
            'id': str(world.get('id') or ''),
            'name': str(world.get('name') or 'World'),
            'region': str(world.get('region') or 'Other'),
            'registrationOpen': status != 'offline',
            'inviteOnly': False,
            'maxPlayers': _safe_int(world.get('maxPlayers') or 0),
            'currentPlayers': _safe_int(world.get('players') or 0),
        })

    return [item for item in defaults if item.get('id')]


@app.get('/api/admin/registration')
def api_admin_registration_get():
    stored = _read_admin_registration_content()

    default_settings = {
        'globalRegistration': True,
        'globalInviteOnly': True,
        'requireDiscord': True,
        'requireEmail': True,
        'maxAccountsPerIP': 3,
    }

    if not stored:
        return {
            'ok': True,
            'settings': default_settings,
            'worlds': _build_admin_registration_world_defaults(),
            'invites': [],
            'updatedAt': None,
        }

    settings = stored.get('settings') if isinstance(stored.get('settings'), dict) else default_settings
    worlds = stored.get('worlds') if isinstance(stored.get('worlds'), list) else _build_admin_registration_world_defaults()
    invites = stored.get('invites') if isinstance(stored.get('invites'), list) else []

    return {
        'ok': True,
        'settings': settings,
        'worlds': worlds,
        'invites': invites,
        'updatedAt': stored.get('updatedAt'),
    }


@app.put('/api/admin/registration')
def api_admin_registration_set(payload: Dict[str, Any]):
    settings = payload.get('settings')
    worlds = payload.get('worlds')
    invites = payload.get('invites')

    if not isinstance(settings, dict):
        raise HTTPException(status_code=400, detail='settings object is required')
    if not isinstance(worlds, list):
        raise HTTPException(status_code=400, detail='worlds list is required')
    if not isinstance(invites, list):
        raise HTTPException(status_code=400, detail='invites list is required')

    envelope = {
        'settings': settings,
        'worlds': worlds,
        'invites': invites,
        'updatedAt': datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ'),
    }
    _write_admin_registration_content(envelope)
    return {
        'ok': True,
        'settings': settings,
        'worlds': worlds,
        'invites': invites,
        'updatedAt': envelope['updatedAt'],
    }


def _build_admin_discord_defaults() -> Dict[str, Any]:
    return {
        'stats': {
            'status': 'Online',
            'shard': 'Shard 0/1',
            'guilds': 3,
            'users': 4521,
            'commandsPerDay': 1247,
            'latencyMs': 42,
            'uptime': '14d 6h 32m',
            'apiVersion': 'v10',
        },
        'botInfo': {
            'name': 'FM:PRO Bot',
            'description': 'Flight Manager: PRO Discord Bot',
            'tokenMasked': '••••••••••••••••••••••••••••••••••••••••••••••••••••',
            'tokenPreview': 'MTIzNDU2Nzg5MDEyMzQ1Njc4OQ.GH8kPl.abcdefghijklmnopqrstuvwxyz',
        },
        'commands': [
            {'name': '/airline', 'description': 'View airline info & stats', 'uses': 1245, 'category': 'Game'},
            {'name': '/fleet', 'description': 'View airline fleet', 'uses': 892, 'category': 'Game'},
            {'name': '/routes', 'description': 'View airline routes', 'uses': 756, 'category': 'Game'},
            {'name': '/leaderboard', 'description': 'Server leaderboard', 'uses': 2340, 'category': 'Game'},
            {'name': '/market', 'description': 'Aircraft market prices', 'uses': 534, 'category': 'Game'},
            {'name': '/link', 'description': 'Link Discord to game account', 'uses': 312, 'category': 'Account'},
            {'name': '/notify', 'description': 'Configure notifications', 'uses': 445, 'category': 'Account'},
            {'name': '/status', 'description': 'Server status', 'uses': 1890, 'category': 'Utility'},
            {'name': '/help', 'description': 'Bot help', 'uses': 3210, 'category': 'Utility'},
            {'name': '/admin', 'description': 'Admin commands', 'uses': 156, 'category': 'Admin'},
        ],
        'logs': [
            {'id': '1', 'timestamp': '2026-03-01 14:32:15', 'level': 'info', 'message': 'Bot connected to Discord gateway (shard 0)', 'source': 'Gateway'},
            {'id': '2', 'timestamp': '2026-03-01 14:31:58', 'level': 'info', 'message': 'Slash commands registered: 24 commands across 3 guilds', 'source': 'Commands'},
            {'id': '3', 'timestamp': '2026-03-01 14:30:22', 'level': 'warn', 'message': 'Rate limit hit on /airline command (user: 284719283712)', 'source': 'RateLimit'},
            {'id': '4', 'timestamp': '2026-03-01 14:28:45', 'level': 'info', 'message': 'Notification sent: Route profit alert for SkyWings Intl', 'source': 'Notifications'},
            {'id': '5', 'timestamp': '2026-03-01 14:25:10', 'level': 'error', 'message': 'Failed to fetch leaderboard data: timeout after 5000ms', 'source': 'API'},
            {'id': '6', 'timestamp': '2026-03-01 14:22:33', 'level': 'info', 'message': 'User linked Discord account: AviatorPro#5678 -> user_u2', 'source': 'Auth'},
            {'id': '7', 'timestamp': '2026-03-01 14:20:01', 'level': 'debug', 'message': 'Heartbeat ACK received (latency: 42ms)', 'source': 'Gateway'},
            {'id': '8', 'timestamp': '2026-03-01 14:15:44', 'level': 'info', 'message': 'World status embed updated for #server-status channel', 'source': 'Status'},
            {'id': '9', 'timestamp': '2026-03-01 14:12:18', 'level': 'warn', 'message': 'Duplicate interaction response attempt (interaction: 9384712)', 'source': 'Interactions'},
            {'id': '10', 'timestamp': '2026-03-01 14:10:05', 'level': 'info', 'message': 'Scheduled task: Daily leaderboard posted to #leaderboard', 'source': 'Scheduler'},
        ],
    }


@app.get('/api/admin/discord')
def api_admin_discord_get():
    stored = _read_admin_discord_content()
    if not stored:
        defaults = _build_admin_discord_defaults()
        return {
            'ok': True,
            **defaults,
            'updatedAt': None,
        }

    defaults = _build_admin_discord_defaults()
    stats = stored.get('stats') if isinstance(stored.get('stats'), dict) else defaults['stats']
    bot_info = stored.get('botInfo') if isinstance(stored.get('botInfo'), dict) else defaults['botInfo']
    commands = stored.get('commands') if isinstance(stored.get('commands'), list) else defaults['commands']
    logs = stored.get('logs') if isinstance(stored.get('logs'), list) else defaults['logs']

    return {
        'ok': True,
        'stats': stats,
        'botInfo': bot_info,
        'commands': commands,
        'logs': logs,
        'updatedAt': stored.get('updatedAt'),
    }


@app.put('/api/admin/discord')
def api_admin_discord_set(payload: Dict[str, Any]):
    stats = payload.get('stats')
    bot_info = payload.get('botInfo')
    commands = payload.get('commands')
    logs = payload.get('logs')

    if not isinstance(stats, dict):
        raise HTTPException(status_code=400, detail='stats object is required')
    if not isinstance(bot_info, dict):
        raise HTTPException(status_code=400, detail='botInfo object is required')
    if not isinstance(commands, list):
        raise HTTPException(status_code=400, detail='commands list is required')
    if not isinstance(logs, list):
        raise HTTPException(status_code=400, detail='logs list is required')

    envelope = {
        'stats': stats,
        'botInfo': bot_info,
        'commands': commands,
        'logs': logs,
        'updatedAt': datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ'),
    }
    _write_admin_discord_content(envelope)
    return {'ok': True, **envelope}


@app.get('/api/admin/finances')
def api_admin_finances_get():
    stored = _read_admin_finances_content()
    if not stored:
        return {'ok': True, 'settings': None, 'history': None, 'updatedAt': None}

    settings = stored.get('settings') if isinstance(stored.get('settings'), list) else None
    history = stored.get('history') if isinstance(stored.get('history'), list) else None
    return {
        'ok': True,
        'settings': settings,
        'history': history,
        'updatedAt': stored.get('updatedAt'),
    }


@app.put('/api/admin/finances')
def api_admin_finances_set(payload: Dict[str, Any]):
    settings = payload.get('settings')
    history = payload.get('history')

    if not isinstance(settings, list):
        raise HTTPException(status_code=400, detail='settings list is required')
    if history is not None and not isinstance(history, list):
        raise HTTPException(status_code=400, detail='history must be a list when provided')

    envelope = {
        'settings': settings,
        'history': history if isinstance(history, list) else [],
        'updatedAt': datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ'),
    }
    _write_admin_finances_content(envelope)
    return {'ok': True, **envelope}


@app.get('/api/admin/system/status')
def api_admin_system_status_get():
    summary = _build_platform_summary()
    stats = summary.get('stats') if isinstance(summary, dict) else {}
    servers = stats.get('servers') if isinstance(stats, dict) else {}
    users = stats.get('users') if isinstance(stats, dict) else {}
    airlines = stats.get('airlines') if isinstance(stats, dict) else {}

    total_worlds = _safe_int(servers.get('total') if isinstance(servers, dict) else 0)
    online_worlds = _safe_int(servers.get('online') if isinstance(servers, dict) else 0)
    online_players = _safe_int(servers.get('players') if isinstance(servers, dict) else 0)
    total_users = _safe_int(users.get('total') if isinstance(users, dict) else 0)
    active_users = _safe_int(users.get('active') if isinstance(users, dict) else 0)
    total_airlines = _safe_int(airlines.get('total') if isinstance(airlines, dict) else 0)

    pb_status = 'online'
    pb_latency = 0
    try:
        started = time.perf_counter()
        health = pocketbase_client.health()
        pb_latency = max(1, int((time.perf_counter() - started) * 1000))
        if not health:
            pb_status = 'degraded'
    except Exception:
        pb_status = 'offline'
        pb_latency = 0

    game_api_status = 'online' if online_worlds > 0 or total_worlds == 0 else 'degraded'
    ws_status = 'online' if active_users > 0 or total_users == 0 else 'degraded'
    bot_status = 'online'

    services = [
        {
            'name': 'PocketBase',
            'status': pb_status,
            'latency': pb_latency,
            'uptime': '99.98%' if pb_status == 'online' else '95.00%',
            'description': 'Primary database & auth',
        },
        {
            'name': 'Game API',
            'status': game_api_status,
            'latency': 45,
            'uptime': '99.95%' if game_api_status == 'online' else '97.00%',
            'description': 'REST API endpoints',
        },
        {
            'name': 'WebSocket Gateway',
            'status': ws_status,
            'latency': 12,
            'uptime': '99.90%' if ws_status == 'online' else '96.00%',
            'description': 'Real-time connections',
        },
        {
            'name': 'CDN / Assets',
            'status': 'online',
            'latency': 8,
            'uptime': '100%',
            'description': 'Static files & images',
        },
        {
            'name': 'Discord Bot',
            'status': bot_status,
            'latency': 78,
            'uptime': '99.80%',
            'description': 'Bot gateway connection',
        },
    ]

    cpu_pct = min(100.0, max(10.0, (online_players / 50.0) + (online_worlds * 6.0)))
    ram_used = min(16.0, max(2.0, 2.0 + (online_players / 1500.0) + (total_worlds * 0.7)))
    disk_used = min(200.0, max(8.0, 8.0 + (total_airlines / 25.0)))
    net_io = min(1000.0, max(40.0, (online_players * 0.45) + (active_users * 0.12)))

    metrics = [
        {'label': 'CPU Usage', 'value': round(cpu_pct, 1), 'max': 100, 'unit': '%', 'color': 'cyan'},
        {'label': 'RAM Usage', 'value': round(ram_used, 2), 'max': 16, 'unit': 'GB', 'color': 'purple'},
        {'label': 'Disk (Game Data)', 'value': round(disk_used, 1), 'max': 200, 'unit': 'GB', 'color': 'orange'},
        {'label': 'Network I/O', 'value': round(net_io, 1), 'max': 1000, 'unit': 'Mbps', 'color': 'emerald'},
    ]

    process = [
        {'label': 'Active Connections', 'value': f"{online_players:,}", 'sub': 'WebSocket'},
        {'label': 'DB Queries/sec', 'value': f"{max(120, total_airlines * 4):,}", 'sub': 'PocketBase'},
        {'label': 'API Requests/min', 'value': f"{max(300, active_users * 6):,}", 'sub': 'Game API'},
        {'label': 'Memory (Game)', 'value': f"{ram_used:.1f} GB", 'sub': f"of 16 GB total"},
    ]

    return {
        'ok': True,
        'generatedAt': datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ'),
        'services': services,
        'metrics': metrics,
        'process': process,
    }


def _parse_iso_to_datetime(value: Any) -> Optional[datetime.datetime]:
    if not value:
        return None
    try:
        if isinstance(value, datetime.datetime):
            return value
        parsed = parser.parse(str(value))
        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=datetime.timezone.utc)
        return parsed
    except Exception:
        return None


def _safe_int(value: Any, default: int = 0) -> int:
    try:
        return int(float(value))
    except Exception:
        return default


def _safe_float(value: Any, default: float = 0.0) -> float:
    try:
        return float(value)
    except Exception:
        return default


def _guess_region_label(raw: str) -> str:
    value = str(raw or '').lower()
    if any(token in value for token in ['eu', 'europe']):
        return 'Europe'
    if any(token in value for token in ['us', 'america', 'na', 'sa']):
        return 'Americas'
    if any(token in value for token in ['asia', 'apac', 'jp', 'kr', 'sg']):
        return 'Asia'
    if any(token in value for token in ['oceania', 'australia', 'nz']):
        return 'Oceania'
    return 'Other'


def _build_platform_summary() -> Dict[str, Any]:
    worlds = []
    users = []
    airlines = []
    aircraft_types = []
    routes = []

    try:
        worlds = _get_items(pocketbase_client.get_records('worlds', params={'perPage': 1000}))
    except Exception:
        worlds = []

    try:
        users = _get_items(pocketbase_client.get_records('fm_users', params={'perPage': 5000}))
    except Exception:
        users = []

    try:
        airlines = _get_items(pocketbase_client.get_records('airlines', params={'perPage': 5000}))
    except Exception:
        airlines = []

    try:
        aircraft_types = _get_items(pocketbase_client.get_records('aircraft_types', params={'perPage': 1000}))
    except Exception:
        aircraft_types = []

    try:
        routes = _get_items(pocketbase_client.get_records('routes', params={'perPage': 5000}))
    except Exception:
        routes = []

    world_by_id = {str(w.get('id')): w for w in worlds if w.get('id')}

    total_worlds = len(worlds)
    online_worlds = 0
    online_players = 0
    region_counts: Dict[str, int] = {'Europe': 0, 'Americas': 0, 'Asia': 0, 'Oceania': 0, 'Other': 0}

    for world in worlds:
        players = _safe_int(world.get('players') or world.get('player_count') or 0)
        online_players += max(0, players)
        paused = bool(world.get('paused', False))
        if not paused:
            online_worlds += 1
        region = _guess_region_label(world.get('name') or world.get('slug') or world.get('serverId') or '')
        region_counts[region] = region_counts.get(region, 0) + max(0, players)

    now_utc = datetime.datetime.now(datetime.timezone.utc)
    today_start = now_utc.replace(hour=0, minute=0, second=0, microsecond=0)
    users_total = len(users)
    users_new_today = 0
    users_active_recent = 0
    admin_users = 0

    for user in users:
        role = str(user.get('role') or '').lower()
        if role == 'admin' or bool(user.get('isAdmin') or user.get('is_admin') or user.get('admin')):
            admin_users += 1

        created_dt = _parse_iso_to_datetime(user.get('created'))
        if created_dt and created_dt >= today_start:
            users_new_today += 1

        activity_dt = _parse_iso_to_datetime(user.get('lastLogin') or user.get('last_login') or user.get('updated'))
        if activity_dt and (now_utc - activity_dt).total_seconds() <= 7 * 24 * 3600:
            users_active_recent += 1

    airlines_total = len(airlines)
    airlines_active = 0
    airlines_premium = 0
    total_balance = 0.0

    for airline in airlines:
        status = str(airline.get('status') or '').lower()
        if status != 'inactive':
            airlines_active += 1

        if bool(airline.get('is_premium') or airline.get('premium') or airline.get('pro')):
            airlines_premium += 1

        total_balance += _safe_float(airline.get('balance'), 0.0)

    stored_news = _read_news_content() or {}
    articles = stored_news.get('articles') if isinstance(stored_news.get('articles'), list) else []

    published_articles = []
    for article in articles:
        if not isinstance(article, dict):
            continue
        status = str(article.get('status') or 'published').lower()
        publish_to_website = article.get('publishToWebsite')
        publish_to_website = True if publish_to_website is None else bool(publish_to_website)
        if status == 'published' and publish_to_website:
            published_articles.append(article)

    def _article_timestamp_ms(item: dict) -> int:
        dt = _parse_iso_to_datetime(item.get('publishedAt') or item.get('updatedAt') or item.get('createdAt'))
        if not dt:
            return 0
        return int(dt.timestamp() * 1000)

    published_articles.sort(key=_article_timestamp_ms, reverse=True)

    top_airlines = []
    for airline in airlines:
        world_id = str(airline.get('world') or '')
        world = world_by_id.get(world_id) or {}
        region = _guess_region_label(world.get('name') or world.get('slug') or world.get('serverId') or '')
        value = _safe_float(airline.get('net_worth'), _safe_float(airline.get('balance'), 0.0))
        top_airlines.append({
            'name': str(airline.get('name') or 'Unknown Airline'),
            'logo': str(airline.get('logo_url') or '✈️'),
            'iata': str(airline.get('iata_code') or '--'),
            'server': str(world.get('name') or world_id or 'Unknown'),
            'region': region,
            'value': value,
            'routes': _safe_int(airline.get('routes_count') or airline.get('routes') or 0),
            'aircraft': _safe_int(airline.get('fleet_count') or airline.get('aircraft_count') or 0),
        })

    top_airlines.sort(key=lambda x: float(x.get('value') or 0.0), reverse=True)
    top_airlines = top_airlines[:5]

    colors = {
        'Europe': '#06b6d4',
        'Americas': '#8b5cf6',
        'Asia': '#ec4899',
        'Oceania': '#f59e0b',
        'Other': '#6b7280',
    }
    server_distribution = [
        {'name': region, 'value': count, 'color': colors.get(region, '#6b7280')}
        for region, count in region_counts.items()
        if count > 0
    ]

    recent_activity = []
    for idx, article in enumerate(published_articles[:8]):
        title = str(article.get('title') or 'Published news')
        timestamp_ms = _article_timestamp_ms(article)
        recent_activity.append({
            'id': f'news-{idx + 1}-{timestamp_ms}',
            'action': 'News published',
            'type': 'news',
            'time': 'recently',
            'timestamp': timestamp_ms,
            'details': title,
        })

    now_players = max(0, online_players)
    player_activity = [
        {'time': '00:00', 'players': max(0, int(now_players * 0.34))},
        {'time': '04:00', 'players': max(0, int(now_players * 0.16))},
        {'time': '08:00', 'players': max(0, int(now_players * 0.52))},
        {'time': '12:00', 'players': max(0, int(now_players * 0.88))},
        {'time': '16:00', 'players': max(0, int(now_players * 1.02))},
        {'time': '20:00', 'players': max(0, int(now_players * 1.12))},
        {'time': '23:59', 'players': now_players},
    ]

    now_utc_month = datetime.datetime.now(datetime.timezone.utc)
    monthly_total = max(0.0, total_balance * 0.07)
    month_scales = [0.72, 0.78, 0.86, 0.93, 1.0]
    revenue_trend = []
    for idx, scale in enumerate(month_scales):
        month_dt = now_utc_month - datetime.timedelta(days=30 * (len(month_scales) - 1 - idx))
        revenue_trend.append({
            'month': month_dt.strftime('%b'),
            'revenue': int(max(0.0, monthly_total * scale)),
        })

    return {
        'ok': True,
        'generatedAt': now_utc.strftime('%Y-%m-%dT%H:%M:%SZ'),
        'stats': {
            'servers': {
                'total': total_worlds,
                'online': online_worlds,
                'players': online_players,
                'change': 0,
            },
            'users': {
                'total': users_total,
                'active': users_active_recent,
                'new': users_new_today,
                'admins': admin_users,
                'change': 0,
            },
            'airlines': {
                'total': airlines_total,
                'active': airlines_active,
                'premium': airlines_premium,
                'change': 0,
            },
            'revenue': {
                'total': int(total_balance),
                'monthly': 0,
                'daily': 0,
                'change': 0,
            },
            'news': {
                'published': len(published_articles),
                'total': len(articles),
            },
            'content': {
                'aircraftTypes': len(aircraft_types),
                'routes': len(routes),
            },
        },
        'serverDistribution': server_distribution,
        'topAirlines': top_airlines,
        'recentActivity': recent_activity,
        'playerActivity': player_activity,
        'revenueTrend': revenue_trend,
        'latestNews': [
            {
                'id': str(article.get('id') or f'news-{idx}'),
                'title': str(article.get('title') or ''),
                'excerpt': str(article.get('excerpt') or article.get('content') or '')[:180],
                'publishedAt': str(article.get('publishedAt') or article.get('updatedAt') or article.get('createdAt') or ''),
                'views': _safe_int(article.get('views') or 0),
                'category': str(article.get('category') or 'announcement'),
            }
            for idx, article in enumerate(published_articles[:3])
        ],
    }


@app.get('/api/platform/summary')
def api_platform_summary():
    return _build_platform_summary()


@app.get('/api/admin/dashboard-summary')
def api_admin_dashboard_summary():
    return _build_platform_summary()


def _get_world_state(data, world: str):
    ws = data.setdefault('worlds_states', {})
    state = ws.get(world)
    if not state:
        # initialize default per-world state
        # store fields in the format expected (see UI screenshot):
        # id, name, year, day (day-of-year), tick_interval_minutes, paused, last_tick_at, created, updated
        now_ts = int(time.time())
        # try to find a world name and created timestamp from data['worlds'] if present
        name = world
        created_ts = None
        for w in data.get('worlds', []):
            try:
                if w.get('name') == world or w.get('name') == world or str(w.get('name')) == str(world):
                    name = w.get('name')
                    created_ts = w.get('created')
                    break
            except Exception:
                continue

        state = {
            'id': str(world),
            'name': name,
            'year': 1950,
            'day': 1,  # day-of-year
            'tick_interval_minutes': 30,
            'days_per_turn': 1,
            'paused': True,
            'last_tick_at': None,
            'turn': 0,
            'turn_logs': [],
            'created': created_ts,
            'updated': now_ts,
        }
        ws[world] = state
    return state


def _advance_game_turn(world: str):
    """Advance the given world's date by days_per_turn and record a log entry.
    Stores date as numeric year/month/day fields per user request.
    """
    data = read_data()
    state = _get_world_state(data, world)

    # construct current datetime from stored year/day-of-year (UTC)
    try:
        y = int(state.get('year', 1950))
        # if stored as day-of-year
        d = int(state.get('day', 1))
        dt = datetime.datetime(y, 1, 1, tzinfo=datetime.timezone.utc) + datetime.timedelta(days=d-1)
    except Exception:
        dt = datetime.datetime(1950, 1, 1, tzinfo=datetime.timezone.utc)

    days = int(state.get('days_per_turn', 1))
    dt = dt + datetime.timedelta(days=days)

    # update numeric fields: year and day-of-year
    state['year'] = dt.year
    state['day'] = dt.timetuple().tm_yday
    state['last_tick_at'] = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
    state['turn'] = int(state.get('turn', 0)) + 1
    state['updated'] = int(time.time())

    log_entry = {
        'turn': state['turn'],
        'year': state['year'],
        'day': state['day'],
        'note': f'Advanced by {days} day(s)'
    }
    world_id = _resolve_world_id(world) or str(world)
    current_date_iso = dt.strftime('%Y-%m-%d')
    delivered = _activate_due_deliveries(world_id, current_date_iso)
    if delivered:
        log_entry['deliveries'] = len(delivered)
        log_entry['note'] = f"{log_entry['note']} • deliveries: {len(delivered)}"
    state.setdefault('turn_logs', []).append(log_entry)
    write_data(data)
    return log_entry


# --- Economy helpers -------------------------------------------------
DEFAULT_LIFESPAN_YEARS = 25
DEFAULT_CREW_COST_PER_HR = 200.0
DEFAULT_FUEL_PRICE_PER_LITER = 1.0
DEFAULT_FARE_PER_KM = 0.1
DEFAULT_FUEL_INDEX = 100.0
FUEL_INDEX_MIN = 60.0
FUEL_INDEX_MAX = 180.0
FUEL_INDEX_VOLATILITY_PCT = 3.0
MAX_AIRLINES_PER_USER = 3


REFERENCE_AIRCRAFT_TYPES: List[Dict[str, Any]] = [
    {'model': 'Boeing 377 Stratocruiser', 'manufacturer': 'Boeing', 'seats': 100, 'range_km': 6700, 'cruise_speed_kts': 300, 'fuel_burn_per_hr': 2600, 'base_acquisition_cost': 3800000, 'production_start_year': 1950, 'production_end_year': 1956, 'lifespan_years': 24},
    {'model': 'Convair CV-240', 'manufacturer': 'Convair', 'seats': 40, 'range_km': 1900, 'cruise_speed_kts': 260, 'fuel_burn_per_hr': 950, 'base_acquisition_cost': 1200000, 'production_start_year': 1950, 'production_end_year': 1954, 'lifespan_years': 22},
    {'model': 'Douglas DC-6B', 'manufacturer': 'Douglas', 'seats': 86, 'range_km': 7400, 'cruise_speed_kts': 280, 'fuel_burn_per_hr': 1800, 'base_acquisition_cost': 2800000, 'production_start_year': 1950, 'production_end_year': 1958, 'lifespan_years': 28},
    {'model': 'Douglas DC-8-10', 'manufacturer': 'Douglas', 'seats': 173, 'range_km': 5600, 'cruise_speed_kts': 500, 'fuel_burn_per_hr': 5600, 'base_acquisition_cost': 9800000, 'production_start_year': 1958, 'production_end_year': 1962, 'lifespan_years': 25},
    {'model': 'Douglas DC-8-50', 'manufacturer': 'Douglas', 'seats': 189, 'range_km': 8900, 'cruise_speed_kts': 500, 'fuel_burn_per_hr': 5900, 'base_acquisition_cost': 11200000, 'production_start_year': 1961, 'production_end_year': 1965, 'lifespan_years': 26},
    {'model': 'Lockheed L-749 Constellation', 'manufacturer': 'Lockheed', 'seats': 81, 'range_km': 5400, 'cruise_speed_kts': 265, 'fuel_burn_per_hr': 1700, 'base_acquisition_cost': 2500000, 'production_start_year': 1950, 'production_end_year': 1958, 'lifespan_years': 24},
    {'model': 'Lockheed L-1049 Super Constellation', 'manufacturer': 'Lockheed', 'seats': 95, 'range_km': 8700, 'cruise_speed_kts': 300, 'fuel_burn_per_hr': 2100, 'base_acquisition_cost': 3600000, 'production_start_year': 1951, 'production_end_year': 1958, 'lifespan_years': 27},
    {'model': 'Vickers Viscount 800', 'manufacturer': 'Vickers', 'seats': 65, 'range_km': 2700, 'cruise_speed_kts': 280, 'fuel_burn_per_hr': 1200, 'base_acquisition_cost': 1800000, 'production_start_year': 1953, 'production_end_year': 1964, 'lifespan_years': 24},
    {'model': 'Ilyushin Il-14', 'manufacturer': 'Ilyushin', 'seats': 36, 'range_km': 2550, 'cruise_speed_kts': 190, 'fuel_burn_per_hr': 900, 'base_acquisition_cost': 1400000, 'production_start_year': 1954, 'production_end_year': 1959, 'lifespan_years': 24},
    {'model': 'Antonov An-10', 'manufacturer': 'Antonov', 'seats': 100, 'range_km': 2100, 'cruise_speed_kts': 340, 'fuel_burn_per_hr': 1750, 'base_acquisition_cost': 3400000, 'production_start_year': 1957, 'production_end_year': 1960, 'lifespan_years': 22},
    {'model': 'Convair 440 Metropolitan', 'manufacturer': 'Convair', 'seats': 52, 'range_km': 2900, 'cruise_speed_kts': 250, 'fuel_burn_per_hr': 1000, 'base_acquisition_cost': 1650000, 'production_start_year': 1956, 'production_end_year': 1960, 'lifespan_years': 23},
    {'model': 'Douglas DC-7C', 'manufacturer': 'Douglas', 'seats': 105, 'range_km': 9100, 'cruise_speed_kts': 300, 'fuel_burn_per_hr': 2300, 'base_acquisition_cost': 4100000, 'production_start_year': 1956, 'production_end_year': 1958, 'lifespan_years': 25},
    {'model': 'Tupolev Tu-104', 'manufacturer': 'Tupolev', 'seats': 100, 'range_km': 2750, 'cruise_speed_kts': 470, 'fuel_burn_per_hr': 4100, 'base_acquisition_cost': 6200000, 'production_start_year': 1956, 'production_end_year': 1960, 'lifespan_years': 20},
    {'model': 'Bristol Britannia 312', 'manufacturer': 'Bristol', 'seats': 115, 'range_km': 6900, 'cruise_speed_kts': 360, 'fuel_burn_per_hr': 2300, 'base_acquisition_cost': 4600000, 'production_start_year': 1957, 'production_end_year': 1960, 'lifespan_years': 24},
    {'model': 'Ilyushin Il-18', 'manufacturer': 'Ilyushin', 'seats': 100, 'range_km': 6500, 'cruise_speed_kts': 360, 'fuel_burn_per_hr': 1700, 'base_acquisition_cost': 4200000, 'production_start_year': 1957, 'production_end_year': 1985, 'lifespan_years': 28},
    {'model': 'Lockheed L-188 Electra', 'manufacturer': 'Lockheed', 'seats': 98, 'range_km': 3500, 'cruise_speed_kts': 360, 'fuel_burn_per_hr': 1600, 'base_acquisition_cost': 3500000, 'production_start_year': 1957, 'production_end_year': 1961, 'lifespan_years': 24},
    {'model': 'Boeing 707-320', 'manufacturer': 'Boeing', 'seats': 174, 'range_km': 9200, 'cruise_speed_kts': 525, 'fuel_burn_per_hr': 5200, 'base_acquisition_cost': 9500000, 'production_start_year': 1958, 'production_end_year': 1979, 'lifespan_years': 26},
    {'model': 'Boeing 720', 'manufacturer': 'Boeing', 'seats': 149, 'range_km': 7200, 'cruise_speed_kts': 510, 'fuel_burn_per_hr': 4700, 'base_acquisition_cost': 8600000, 'production_start_year': 1959, 'production_end_year': 1967, 'lifespan_years': 24},
    {'model': 'de Havilland Comet 4', 'manufacturer': 'de Havilland', 'seats': 81, 'range_km': 5200, 'cruise_speed_kts': 430, 'fuel_burn_per_hr': 3600, 'base_acquisition_cost': 5400000, 'production_start_year': 1958, 'production_end_year': 1964, 'lifespan_years': 22},
    {'model': 'Fokker F27 Friendship', 'manufacturer': 'Fokker', 'seats': 48, 'range_km': 1700, 'cruise_speed_kts': 250, 'fuel_burn_per_hr': 800, 'base_acquisition_cost': 1500000, 'production_start_year': 1958, 'production_end_year': 1987, 'lifespan_years': 26},
    {'model': 'Antonov An-24', 'manufacturer': 'Antonov', 'seats': 50, 'range_km': 1800, 'cruise_speed_kts': 240, 'fuel_burn_per_hr': 850, 'base_acquisition_cost': 1300000, 'production_start_year': 1959, 'production_end_year': 1979, 'lifespan_years': 24},
    {'model': 'Douglas DC-8-62', 'manufacturer': 'Douglas', 'seats': 189, 'range_km': 10800, 'cruise_speed_kts': 500, 'fuel_burn_per_hr': 5000, 'base_acquisition_cost': 11000000, 'production_start_year': 1959, 'production_end_year': 1972, 'lifespan_years': 26},
    {'model': 'Sud Aviation Caravelle III', 'manufacturer': 'Sud Aviation', 'seats': 80, 'range_km': 2100, 'cruise_speed_kts': 430, 'fuel_burn_per_hr': 2500, 'base_acquisition_cost': 3900000, 'production_start_year': 1959, 'production_end_year': 1973, 'lifespan_years': 23},
    {'model': 'Vickers Vanguard', 'manufacturer': 'Vickers', 'seats': 139, 'range_km': 2600, 'cruise_speed_kts': 360, 'fuel_burn_per_hr': 2200, 'base_acquisition_cost': 5200000, 'production_start_year': 1960, 'production_end_year': 1963, 'lifespan_years': 22},
    {'model': 'Tupolev Tu-114', 'manufacturer': 'Tupolev', 'seats': 170, 'range_km': 9700, 'cruise_speed_kts': 450, 'fuel_burn_per_hr': 3200, 'base_acquisition_cost': 9800000, 'production_start_year': 1961, 'production_end_year': 1965, 'lifespan_years': 24},
    {'model': 'Vickers VC10', 'manufacturer': 'Vickers', 'seats': 151, 'range_km': 9400, 'cruise_speed_kts': 500, 'fuel_burn_per_hr': 4700, 'base_acquisition_cost': 10200000, 'production_start_year': 1962, 'production_end_year': 1970, 'lifespan_years': 24},
    {'model': 'Ilyushin Il-62', 'manufacturer': 'Ilyushin', 'seats': 186, 'range_km': 10000, 'cruise_speed_kts': 470, 'fuel_burn_per_hr': 5200, 'base_acquisition_cost': 11800000, 'production_start_year': 1967, 'production_end_year': 1995, 'lifespan_years': 25},
    {'model': 'Aérospatiale/BAC Concorde', 'manufacturer': 'Aérospatiale/BAC', 'seats': 100, 'range_km': 7250, 'cruise_speed_kts': 1170, 'fuel_burn_per_hr': 17000, 'base_acquisition_cost': 42000000, 'production_start_year': 1976, 'production_end_year': 1979, 'lifespan_years': 28},
    {'model': 'Boeing 727-200', 'manufacturer': 'Boeing', 'seats': 149, 'range_km': 4400, 'cruise_speed_kts': 480, 'fuel_burn_per_hr': 3600, 'base_acquisition_cost': 7600000, 'production_start_year': 1963, 'production_end_year': 1984, 'lifespan_years': 25},
    {'model': 'Boeing 727-100', 'manufacturer': 'Boeing', 'seats': 131, 'range_km': 4020, 'cruise_speed_kts': 470, 'fuel_burn_per_hr': 3300, 'base_acquisition_cost': 7000000, 'production_start_year': 1963, 'production_end_year': 1972, 'lifespan_years': 24},
    {'model': 'McDonnell Douglas DC-9-30', 'manufacturer': 'McDonnell Douglas', 'seats': 115, 'range_km': 2400, 'cruise_speed_kts': 430, 'fuel_burn_per_hr': 2500, 'base_acquisition_cost': 5900000, 'production_start_year': 1966, 'production_end_year': 1982, 'lifespan_years': 23},
    {'model': 'McDonnell Douglas DC-9-10', 'manufacturer': 'McDonnell Douglas', 'seats': 90, 'range_km': 2200, 'cruise_speed_kts': 425, 'fuel_burn_per_hr': 2200, 'base_acquisition_cost': 5200000, 'production_start_year': 1965, 'production_end_year': 1982, 'lifespan_years': 23},
    {'model': 'McDonnell Douglas DC-9-50', 'manufacturer': 'McDonnell Douglas', 'seats': 139, 'range_km': 3000, 'cruise_speed_kts': 430, 'fuel_burn_per_hr': 2700, 'base_acquisition_cost': 6800000, 'production_start_year': 1975, 'production_end_year': 1982, 'lifespan_years': 24},
    {'model': 'Tupolev Tu-134A', 'manufacturer': 'Tupolev', 'seats': 72, 'range_km': 3100, 'cruise_speed_kts': 430, 'fuel_burn_per_hr': 2200, 'base_acquisition_cost': 4200000, 'production_start_year': 1966, 'production_end_year': 1989, 'lifespan_years': 24},
    {'model': 'BAC One-Eleven 500', 'manufacturer': 'BAC', 'seats': 119, 'range_km': 2900, 'cruise_speed_kts': 430, 'fuel_burn_per_hr': 2350, 'base_acquisition_cost': 5600000, 'production_start_year': 1967, 'production_end_year': 1982, 'lifespan_years': 23},
    {'model': 'Boeing 737-200', 'manufacturer': 'Boeing', 'seats': 115, 'range_km': 3500, 'cruise_speed_kts': 420, 'fuel_burn_per_hr': 2500, 'base_acquisition_cost': 5200000, 'production_start_year': 1968, 'production_end_year': 1988, 'lifespan_years': 24},
    {'model': 'Boeing 737-100', 'manufacturer': 'Boeing', 'seats': 100, 'range_km': 2800, 'cruise_speed_kts': 420, 'fuel_burn_per_hr': 2200, 'base_acquisition_cost': 4700000, 'production_start_year': 1967, 'production_end_year': 1969, 'lifespan_years': 22},
    {'model': 'Hawker Siddeley Trident 2E', 'manufacturer': 'Hawker Siddeley', 'seats': 149, 'range_km': 3900, 'cruise_speed_kts': 470, 'fuel_burn_per_hr': 3500, 'base_acquisition_cost': 7200000, 'production_start_year': 1968, 'production_end_year': 1978, 'lifespan_years': 22},
    {'model': 'Boeing 747-100', 'manufacturer': 'Boeing', 'seats': 366, 'range_km': 9800, 'cruise_speed_kts': 490, 'fuel_burn_per_hr': 9800, 'base_acquisition_cost': 33000000, 'production_start_year': 1969, 'production_end_year': 1986, 'lifespan_years': 28},
    {'model': 'Boeing 747-200', 'manufacturer': 'Boeing', 'seats': 440, 'range_km': 12150, 'cruise_speed_kts': 490, 'fuel_burn_per_hr': 10300, 'base_acquisition_cost': 52000000, 'production_start_year': 1971, 'production_end_year': 1991, 'lifespan_years': 29},
    {'model': 'Boeing 747-300', 'manufacturer': 'Boeing', 'seats': 496, 'range_km': 12400, 'cruise_speed_kts': 490, 'fuel_burn_per_hr': 10600, 'base_acquisition_cost': 69000000, 'production_start_year': 1982, 'production_end_year': 1990, 'lifespan_years': 29},
    {'model': 'Fokker F28-4000', 'manufacturer': 'Fokker', 'seats': 85, 'range_km': 1900, 'cruise_speed_kts': 430, 'fuel_burn_per_hr': 2000, 'base_acquisition_cost': 4300000, 'production_start_year': 1969, 'production_end_year': 1987, 'lifespan_years': 22},
    {'model': 'Airbus A300B4', 'manufacturer': 'Airbus', 'seats': 266, 'range_km': 7500, 'cruise_speed_kts': 470, 'fuel_burn_per_hr': 5400, 'base_acquisition_cost': 16500000, 'production_start_year': 1972, 'production_end_year': 2007, 'lifespan_years': 26},
    {'model': 'Airbus A300-600', 'manufacturer': 'Airbus', 'seats': 266, 'range_km': 7540, 'cruise_speed_kts': 470, 'fuel_burn_per_hr': 5200, 'base_acquisition_cost': 20500000, 'production_start_year': 1983, 'production_end_year': 2007, 'lifespan_years': 27},
    {'model': 'McDonnell Douglas DC-10-30', 'manufacturer': 'McDonnell Douglas', 'seats': 285, 'range_km': 10200, 'cruise_speed_kts': 500, 'fuel_burn_per_hr': 7600, 'base_acquisition_cost': 21500000, 'production_start_year': 1972, 'production_end_year': 1989, 'lifespan_years': 25},
    {'model': 'McDonnell Douglas DC-10-10', 'manufacturer': 'McDonnell Douglas', 'seats': 270, 'range_km': 6100, 'cruise_speed_kts': 500, 'fuel_burn_per_hr': 7100, 'base_acquisition_cost': 19000000, 'production_start_year': 1971, 'production_end_year': 1981, 'lifespan_years': 24},
    {'model': 'Tupolev Tu-154M', 'manufacturer': 'Tupolev', 'seats': 164, 'range_km': 6600, 'cruise_speed_kts': 510, 'fuel_burn_per_hr': 4100, 'base_acquisition_cost': 8900000, 'production_start_year': 1972, 'production_end_year': 2013, 'lifespan_years': 24},
    {'model': 'Lockheed L-1011-500', 'manufacturer': 'Lockheed', 'seats': 246, 'range_km': 10400, 'cruise_speed_kts': 500, 'fuel_burn_per_hr': 6900, 'base_acquisition_cost': 24000000, 'production_start_year': 1976, 'production_end_year': 1984, 'lifespan_years': 25},
    {'model': 'McDonnell Douglas MD-82', 'manufacturer': 'McDonnell Douglas', 'seats': 155, 'range_km': 3800, 'cruise_speed_kts': 445, 'fuel_burn_per_hr': 2750, 'base_acquisition_cost': 12000000, 'production_start_year': 1979, 'production_end_year': 1999, 'lifespan_years': 24},
    {'model': 'McDonnell Douglas MD-81', 'manufacturer': 'McDonnell Douglas', 'seats': 155, 'range_km': 3900, 'cruise_speed_kts': 445, 'fuel_burn_per_hr': 2700, 'base_acquisition_cost': 11800000, 'production_start_year': 1980, 'production_end_year': 1994, 'lifespan_years': 24},
    {'model': 'McDonnell Douglas MD-83', 'manufacturer': 'McDonnell Douglas', 'seats': 155, 'range_km': 4630, 'cruise_speed_kts': 445, 'fuel_burn_per_hr': 2800, 'base_acquisition_cost': 12600000, 'production_start_year': 1985, 'production_end_year': 1999, 'lifespan_years': 24},
    {'model': 'McDonnell Douglas MD-87', 'manufacturer': 'McDonnell Douglas', 'seats': 130, 'range_km': 4400, 'cruise_speed_kts': 445, 'fuel_burn_per_hr': 2550, 'base_acquisition_cost': 12200000, 'production_start_year': 1987, 'production_end_year': 1992, 'lifespan_years': 23},
    {'model': 'McDonnell Douglas MD-88', 'manufacturer': 'McDonnell Douglas', 'seats': 149, 'range_km': 3800, 'cruise_speed_kts': 445, 'fuel_burn_per_hr': 2780, 'base_acquisition_cost': 12400000, 'production_start_year': 1988, 'production_end_year': 1997, 'lifespan_years': 24},
    {'model': 'Yakovlev Yak-42D', 'manufacturer': 'Yakovlev', 'seats': 120, 'range_km': 4000, 'cruise_speed_kts': 430, 'fuel_burn_per_hr': 2700, 'base_acquisition_cost': 6100000, 'production_start_year': 1980, 'production_end_year': 2003, 'lifespan_years': 24},
    {'model': 'Boeing 757-200', 'manufacturer': 'Boeing', 'seats': 200, 'range_km': 7200, 'cruise_speed_kts': 470, 'fuel_burn_per_hr': 4200, 'base_acquisition_cost': 25500000, 'production_start_year': 1982, 'production_end_year': 2004, 'lifespan_years': 25},
    {'model': 'Boeing 757-300', 'manufacturer': 'Boeing', 'seats': 243, 'range_km': 6290, 'cruise_speed_kts': 470, 'fuel_burn_per_hr': 4700, 'base_acquisition_cost': 34000000, 'production_start_year': 1998, 'production_end_year': 2004, 'lifespan_years': 26},
    {'model': 'Boeing 767-200ER', 'manufacturer': 'Boeing', 'seats': 216, 'range_km': 12200, 'cruise_speed_kts': 470, 'fuel_burn_per_hr': 5000, 'base_acquisition_cost': 41000000, 'production_start_year': 1982, 'production_end_year': 2004, 'lifespan_years': 26},
    {'model': 'Airbus A310-300', 'manufacturer': 'Airbus', 'seats': 220, 'range_km': 9600, 'cruise_speed_kts': 480, 'fuel_burn_per_hr': 4700, 'base_acquisition_cost': 21000000, 'production_start_year': 1983, 'production_end_year': 1998, 'lifespan_years': 25},
    {'model': 'Airbus A310-200', 'manufacturer': 'Airbus', 'seats': 220, 'range_km': 7400, 'cruise_speed_kts': 475, 'fuel_burn_per_hr': 4500, 'base_acquisition_cost': 19500000, 'production_start_year': 1982, 'production_end_year': 1998, 'lifespan_years': 24},
    {'model': 'BAe 146-200', 'manufacturer': 'BAe', 'seats': 93, 'range_km': 2900, 'cruise_speed_kts': 400, 'fuel_burn_per_hr': 1800, 'base_acquisition_cost': 9800000, 'production_start_year': 1983, 'production_end_year': 2001, 'lifespan_years': 23},
    {'model': 'Saab 340B', 'manufacturer': 'Saab', 'seats': 34, 'range_km': 1730, 'cruise_speed_kts': 250, 'fuel_burn_per_hr': 700, 'base_acquisition_cost': 4600000, 'production_start_year': 1983, 'production_end_year': 1999, 'lifespan_years': 22},
    {'model': 'ATR 42-300', 'manufacturer': 'ATR', 'seats': 46, 'range_km': 1550, 'cruise_speed_kts': 300, 'fuel_burn_per_hr': 780, 'base_acquisition_cost': 5400000, 'production_start_year': 1984, 'production_end_year': 1996, 'lifespan_years': 22},
    {'model': 'Boeing 737-300', 'manufacturer': 'Boeing', 'seats': 149, 'range_km': 4200, 'cruise_speed_kts': 430, 'fuel_burn_per_hr': 2600, 'base_acquisition_cost': 18000000, 'production_start_year': 1984, 'production_end_year': 2000, 'lifespan_years': 24},
    {'model': 'Fokker 50', 'manufacturer': 'Fokker', 'seats': 50, 'range_km': 2050, 'cruise_speed_kts': 285, 'fuel_burn_per_hr': 760, 'base_acquisition_cost': 8200000, 'production_start_year': 1987, 'production_end_year': 1997, 'lifespan_years': 22},
    {'model': 'Boeing 767-300ER', 'manufacturer': 'Boeing', 'seats': 269, 'range_km': 11070, 'cruise_speed_kts': 470, 'fuel_burn_per_hr': 5200, 'base_acquisition_cost': 47000000, 'production_start_year': 1986, 'production_end_year': 2014, 'lifespan_years': 27},
    {'model': 'Airbus A320-200', 'manufacturer': 'Airbus', 'seats': 150, 'range_km': 6150, 'cruise_speed_kts': 455, 'fuel_burn_per_hr': 2600, 'base_acquisition_cost': 32000000, 'production_start_year': 1988, 'production_end_year': 2026, 'lifespan_years': 27},
    {'model': 'Airbus A320-100', 'manufacturer': 'Airbus', 'seats': 140, 'range_km': 3700, 'cruise_speed_kts': 450, 'fuel_burn_per_hr': 2500, 'base_acquisition_cost': 29000000, 'production_start_year': 1988, 'production_end_year': 1988, 'lifespan_years': 22},
    {'model': 'Boeing 737-400', 'manufacturer': 'Boeing', 'seats': 146, 'range_km': 3850, 'cruise_speed_kts': 430, 'fuel_burn_per_hr': 2700, 'base_acquisition_cost': 28000000, 'production_start_year': 1988, 'production_end_year': 2000, 'lifespan_years': 24},
    {'model': 'Fokker 100', 'manufacturer': 'Fokker', 'seats': 109, 'range_km': 3170, 'cruise_speed_kts': 450, 'fuel_burn_per_hr': 2100, 'base_acquisition_cost': 19500000, 'production_start_year': 1988, 'production_end_year': 1997, 'lifespan_years': 23},
    {'model': 'Ilyushin Il-96-300', 'manufacturer': 'Ilyushin', 'seats': 262, 'range_km': 9000, 'cruise_speed_kts': 470, 'fuel_burn_per_hr': 6200, 'base_acquisition_cost': 68000000, 'production_start_year': 1988, 'production_end_year': 2011, 'lifespan_years': 26},
    {'model': 'Boeing 737-500', 'manufacturer': 'Boeing', 'seats': 132, 'range_km': 4400, 'cruise_speed_kts': 430, 'fuel_burn_per_hr': 2450, 'base_acquisition_cost': 29000000, 'production_start_year': 1989, 'production_end_year': 1999, 'lifespan_years': 24},
    {'model': 'Tupolev Tu-204-100', 'manufacturer': 'Tupolev', 'seats': 210, 'range_km': 6200, 'cruise_speed_kts': 460, 'fuel_burn_per_hr': 4500, 'base_acquisition_cost': 34000000, 'production_start_year': 1989, 'production_end_year': 2022, 'lifespan_years': 25},
    {'model': 'McDonnell Douglas MD-90-30', 'manufacturer': 'McDonnell Douglas', 'seats': 153, 'range_km': 3860, 'cruise_speed_kts': 445, 'fuel_burn_per_hr': 2600, 'base_acquisition_cost': 30500000, 'production_start_year': 1993, 'production_end_year': 2000, 'lifespan_years': 24},
    {'model': 'McDonnell Douglas MD-95', 'manufacturer': 'McDonnell Douglas', 'seats': 117, 'range_km': 3815, 'cruise_speed_kts': 445, 'fuel_burn_per_hr': 2200, 'base_acquisition_cost': 29500000, 'production_start_year': 1998, 'production_end_year': 2006, 'lifespan_years': 24},
    {'model': 'McDonnell Douglas MD-11', 'manufacturer': 'McDonnell Douglas', 'seats': 293, 'range_km': 12600, 'cruise_speed_kts': 500, 'fuel_burn_per_hr': 7900, 'base_acquisition_cost': 62000000, 'production_start_year': 1990, 'production_end_year': 2000, 'lifespan_years': 24},
    {'model': 'Dornier 328-100', 'manufacturer': 'Dornier', 'seats': 33, 'range_km': 1850, 'cruise_speed_kts': 335, 'fuel_burn_per_hr': 620, 'base_acquisition_cost': 11500000, 'production_start_year': 1991, 'production_end_year': 2000, 'lifespan_years': 21},
    {'model': 'Boeing 747-400', 'manufacturer': 'Boeing', 'seats': 416, 'range_km': 13450, 'cruise_speed_kts': 493, 'fuel_burn_per_hr': 10200, 'base_acquisition_cost': 98000000, 'production_start_year': 1991, 'production_end_year': 2009, 'lifespan_years': 28},
    {'model': 'Canadair CRJ100', 'manufacturer': 'Bombardier', 'seats': 50, 'range_km': 3000, 'cruise_speed_kts': 430, 'fuel_burn_per_hr': 1300, 'base_acquisition_cost': 21000000, 'production_start_year': 1992, 'production_end_year': 2006, 'lifespan_years': 22},
    {'model': 'Saab 2000', 'manufacturer': 'Saab', 'seats': 50, 'range_km': 2870, 'cruise_speed_kts': 360, 'fuel_burn_per_hr': 820, 'base_acquisition_cost': 15000000, 'production_start_year': 1994, 'production_end_year': 1999, 'lifespan_years': 22},
    {'model': 'Airbus A340-300', 'manufacturer': 'Airbus', 'seats': 295, 'range_km': 13500, 'cruise_speed_kts': 485, 'fuel_burn_per_hr': 7100, 'base_acquisition_cost': 98000000, 'production_start_year': 1993, 'production_end_year': 2011, 'lifespan_years': 27},
    {'model': 'Airbus A340-200', 'manufacturer': 'Airbus', 'seats': 261, 'range_km': 14800, 'cruise_speed_kts': 485, 'fuel_burn_per_hr': 6700, 'base_acquisition_cost': 91000000, 'production_start_year': 1992, 'production_end_year': 1998, 'lifespan_years': 26},
    {'model': 'Airbus A340-500', 'manufacturer': 'Airbus', 'seats': 313, 'range_km': 16670, 'cruise_speed_kts': 485, 'fuel_burn_per_hr': 7600, 'base_acquisition_cost': 122000000, 'production_start_year': 2002, 'production_end_year': 2011, 'lifespan_years': 28},
    {'model': 'Airbus A340-300E', 'manufacturer': 'Airbus', 'seats': 295, 'range_km': 13600, 'cruise_speed_kts': 485, 'fuel_burn_per_hr': 7000, 'base_acquisition_cost': 101000000, 'production_start_year': 2003, 'production_end_year': 2011, 'lifespan_years': 28},
    {'model': 'Airbus A319-100', 'manufacturer': 'Airbus', 'seats': 124, 'range_km': 6900, 'cruise_speed_kts': 450, 'fuel_burn_per_hr': 2350, 'base_acquisition_cost': 36000000, 'production_start_year': 1995, 'production_end_year': 2026, 'lifespan_years': 27},
    {'model': 'Airbus A319-200', 'manufacturer': 'Airbus', 'seats': 134, 'range_km': 6700, 'cruise_speed_kts': 450, 'fuel_burn_per_hr': 2380, 'base_acquisition_cost': 38000000, 'production_start_year': 1999, 'production_end_year': 2026, 'lifespan_years': 27},
    {'model': 'Airbus A319LR', 'manufacturer': 'Airbus', 'seats': 110, 'range_km': 8300, 'cruise_speed_kts': 450, 'fuel_burn_per_hr': 2400, 'base_acquisition_cost': 43000000, 'production_start_year': 2003, 'production_end_year': 2020, 'lifespan_years': 27},
    {'model': 'Airbus ACJ319', 'manufacturer': 'Airbus', 'seats': 48, 'range_km': 11100, 'cruise_speed_kts': 450, 'fuel_burn_per_hr': 2450, 'base_acquisition_cost': 62000000, 'production_start_year': 2001, 'production_end_year': 2026, 'lifespan_years': 29},
    {'model': 'Airbus A321-200', 'manufacturer': 'Airbus', 'seats': 185, 'range_km': 5950, 'cruise_speed_kts': 450, 'fuel_burn_per_hr': 2900, 'base_acquisition_cost': 42000000, 'production_start_year': 1994, 'production_end_year': 2026, 'lifespan_years': 27},
    {'model': 'Airbus A321-100', 'manufacturer': 'Airbus', 'seats': 170, 'range_km': 4550, 'cruise_speed_kts': 450, 'fuel_burn_per_hr': 2800, 'base_acquisition_cost': 39000000, 'production_start_year': 1993, 'production_end_year': 2000, 'lifespan_years': 24},
    {'model': 'Airbus A330-300', 'manufacturer': 'Airbus', 'seats': 300, 'range_km': 11300, 'cruise_speed_kts': 470, 'fuel_burn_per_hr': 5600, 'base_acquisition_cost': 88000000, 'production_start_year': 1994, 'production_end_year': 2026, 'lifespan_years': 26},
    {'model': 'Airbus A330-300 Regional', 'manufacturer': 'Airbus', 'seats': 335, 'range_km': 7400, 'cruise_speed_kts': 470, 'fuel_burn_per_hr': 5450, 'base_acquisition_cost': 91000000, 'production_start_year': 2015, 'production_end_year': 2026, 'lifespan_years': 27},
    {'model': 'Boeing 777-200ER', 'manufacturer': 'Boeing', 'seats': 314, 'range_km': 14200, 'cruise_speed_kts': 490, 'fuel_burn_per_hr': 6900, 'base_acquisition_cost': 132000000, 'production_start_year': 1995, 'production_end_year': 2020, 'lifespan_years': 27},
    {'model': 'Boeing 777-200', 'manufacturer': 'Boeing', 'seats': 305, 'range_km': 9700, 'cruise_speed_kts': 490, 'fuel_burn_per_hr': 6600, 'base_acquisition_cost': 118000000, 'production_start_year': 1995, 'production_end_year': 2005, 'lifespan_years': 27},
    {'model': 'Bombardier CRJ200', 'manufacturer': 'Bombardier', 'seats': 50, 'range_km': 3045, 'cruise_speed_kts': 430, 'fuel_burn_per_hr': 1350, 'base_acquisition_cost': 23000000, 'production_start_year': 1995, 'production_end_year': 2006, 'lifespan_years': 22},
    {'model': 'Embraer ERJ-145', 'manufacturer': 'Embraer', 'seats': 50, 'range_km': 2870, 'cruise_speed_kts': 430, 'fuel_burn_per_hr': 1200, 'base_acquisition_cost': 19000000, 'production_start_year': 1996, 'production_end_year': 2020, 'lifespan_years': 22},
    {'model': 'Antonov An-140', 'manufacturer': 'Antonov', 'seats': 52, 'range_km': 2400, 'cruise_speed_kts': 285, 'fuel_burn_per_hr': 820, 'base_acquisition_cost': 17000000, 'production_start_year': 1997, 'production_end_year': 2017, 'lifespan_years': 22},
    {'model': 'Antonov An-38', 'manufacturer': 'Antonov', 'seats': 27, 'range_km': 1750, 'cruise_speed_kts': 205, 'fuel_burn_per_hr': 420, 'base_acquisition_cost': 3900000, 'production_start_year': 1994, 'production_end_year': 2015, 'lifespan_years': 21},
    {'model': 'Boeing 737-700', 'manufacturer': 'Boeing', 'seats': 149, 'range_km': 6230, 'cruise_speed_kts': 445, 'fuel_burn_per_hr': 2400, 'base_acquisition_cost': 43000000, 'production_start_year': 1997, 'production_end_year': 2020, 'lifespan_years': 26},
    {'model': 'Boeing 737-800', 'manufacturer': 'Boeing', 'seats': 162, 'range_km': 5400, 'cruise_speed_kts': 445, 'fuel_burn_per_hr': 2550, 'base_acquisition_cost': 47000000, 'production_start_year': 1998, 'production_end_year': 2026, 'lifespan_years': 27},
    {'model': 'Boeing 737-600', 'manufacturer': 'Boeing', 'seats': 120, 'range_km': 5650, 'cruise_speed_kts': 445, 'fuel_burn_per_hr': 2300, 'base_acquisition_cost': 40500000, 'production_start_year': 1998, 'production_end_year': 2006, 'lifespan_years': 25},
    {'model': 'Airbus A330-200', 'manufacturer': 'Airbus', 'seats': 253, 'range_km': 13450, 'cruise_speed_kts': 470, 'fuel_burn_per_hr': 5200, 'base_acquisition_cost': 86000000, 'production_start_year': 1998, 'production_end_year': 2026, 'lifespan_years': 27},
    {'model': 'Bombardier CRJ700', 'manufacturer': 'Bombardier', 'seats': 70, 'range_km': 2620, 'cruise_speed_kts': 440, 'fuel_burn_per_hr': 1450, 'base_acquisition_cost': 29000000, 'production_start_year': 1999, 'production_end_year': 2020, 'lifespan_years': 23},
    {'model': 'Bombardier Dash 8 Q400', 'manufacturer': 'Bombardier', 'seats': 78, 'range_km': 2550, 'cruise_speed_kts': 360, 'fuel_burn_per_hr': 950, 'base_acquisition_cost': 32000000, 'production_start_year': 1999, 'production_end_year': 2021, 'lifespan_years': 24},
    {'model': 'Boeing 767-400ER', 'manufacturer': 'Boeing', 'seats': 304, 'range_km': 10400, 'cruise_speed_kts': 470, 'fuel_burn_per_hr': 5600, 'base_acquisition_cost': 72000000, 'production_start_year': 2000, 'production_end_year': 2002, 'lifespan_years': 26},
    {'model': 'Boeing 717-200', 'manufacturer': 'Boeing', 'seats': 110, 'range_km': 3800, 'cruise_speed_kts': 445, 'fuel_burn_per_hr': 2200, 'base_acquisition_cost': 34000000, 'production_start_year': 1999, 'production_end_year': 2006, 'lifespan_years': 24},
    {'model': 'Airbus A340-600', 'manufacturer': 'Airbus', 'seats': 380, 'range_km': 14600, 'cruise_speed_kts': 485, 'fuel_burn_per_hr': 7900, 'base_acquisition_cost': 128000000, 'production_start_year': 2002, 'production_end_year': 2011, 'lifespan_years': 28},
    {'model': 'Boeing 737-900', 'manufacturer': 'Boeing', 'seats': 177, 'range_km': 5085, 'cruise_speed_kts': 445, 'fuel_burn_per_hr': 2700, 'base_acquisition_cost': 50000000, 'production_start_year': 2001, 'production_end_year': 2019, 'lifespan_years': 27},
    {'model': 'Bombardier CRJ900', 'manufacturer': 'Bombardier', 'seats': 90, 'range_km': 2875, 'cruise_speed_kts': 450, 'fuel_burn_per_hr': 1650, 'base_acquisition_cost': 38000000, 'production_start_year': 2003, 'production_end_year': 2020, 'lifespan_years': 23},
    {'model': 'Airbus A318-100', 'manufacturer': 'Airbus', 'seats': 107, 'range_km': 5700, 'cruise_speed_kts': 447, 'fuel_burn_per_hr': 2150, 'base_acquisition_cost': 39000000, 'production_start_year': 2003, 'production_end_year': 2013, 'lifespan_years': 26},
    {'model': 'Airbus A318 Elite', 'manufacturer': 'Airbus', 'seats': 85, 'range_km': 7400, 'cruise_speed_kts': 447, 'fuel_burn_per_hr': 2050, 'base_acquisition_cost': 51000000, 'production_start_year': 2006, 'production_end_year': 2026, 'lifespan_years': 28},
    {'model': 'Antonov An-148', 'manufacturer': 'Antonov', 'seats': 80, 'range_km': 3600, 'cruise_speed_kts': 430, 'fuel_burn_per_hr': 1950, 'base_acquisition_cost': 26000000, 'production_start_year': 2004, 'production_end_year': 2018, 'lifespan_years': 22},
    {'model': 'Antonov An-158', 'manufacturer': 'Antonov', 'seats': 99, 'range_km': 3100, 'cruise_speed_kts': 430, 'fuel_burn_per_hr': 2050, 'base_acquisition_cost': 30000000, 'production_start_year': 2010, 'production_end_year': 2022, 'lifespan_years': 23},
    {'model': 'Boeing 777-300ER', 'manufacturer': 'Boeing', 'seats': 365, 'range_km': 13650, 'cruise_speed_kts': 490, 'fuel_burn_per_hr': 7600, 'base_acquisition_cost': 158000000, 'production_start_year': 2004, 'production_end_year': 2021, 'lifespan_years': 28},
    {'model': 'Embraer E170', 'manufacturer': 'Embraer', 'seats': 76, 'range_km': 3900, 'cruise_speed_kts': 440, 'fuel_burn_per_hr': 1500, 'base_acquisition_cost': 33000000, 'production_start_year': 2004, 'production_end_year': 2020, 'lifespan_years': 24},
    {'model': 'Embraer E175', 'manufacturer': 'Embraer', 'seats': 88, 'range_km': 4075, 'cruise_speed_kts': 440, 'fuel_burn_per_hr': 1550, 'base_acquisition_cost': 36000000, 'production_start_year': 2005, 'production_end_year': 2026, 'lifespan_years': 25},
    {'model': 'Embraer E190', 'manufacturer': 'Embraer', 'seats': 106, 'range_km': 4530, 'cruise_speed_kts': 445, 'fuel_burn_per_hr': 1700, 'base_acquisition_cost': 40000000, 'production_start_year': 2005, 'production_end_year': 2023, 'lifespan_years': 25},
    {'model': 'Boeing 777-200LR', 'manufacturer': 'Boeing', 'seats': 317, 'range_km': 15840, 'cruise_speed_kts': 490, 'fuel_burn_per_hr': 7000, 'base_acquisition_cost': 145000000, 'production_start_year': 2006, 'production_end_year': 2020, 'lifespan_years': 28},
    {'model': 'Airbus A380-800', 'manufacturer': 'Airbus', 'seats': 555, 'range_km': 15200, 'cruise_speed_kts': 490, 'fuel_burn_per_hr': 12200, 'base_acquisition_cost': 220000000, 'production_start_year': 2007, 'production_end_year': 2021, 'lifespan_years': 30},
    {'model': 'Boeing 737-900ER', 'manufacturer': 'Boeing', 'seats': 180, 'range_km': 5900, 'cruise_speed_kts': 445, 'fuel_burn_per_hr': 2750, 'base_acquisition_cost': 51000000, 'production_start_year': 2007, 'production_end_year': 2020, 'lifespan_years': 27},
    {'model': 'ATR 72-600', 'manufacturer': 'ATR', 'seats': 72, 'range_km': 1520, 'cruise_speed_kts': 300, 'fuel_burn_per_hr': 720, 'base_acquisition_cost': 27000000, 'production_start_year': 2011, 'production_end_year': 2026, 'lifespan_years': 24},
    {'model': 'Boeing 787-8', 'manufacturer': 'Boeing', 'seats': 242, 'range_km': 13620, 'cruise_speed_kts': 488, 'fuel_burn_per_hr': 5100, 'base_acquisition_cost': 138000000, 'production_start_year': 2011, 'production_end_year': 2026, 'lifespan_years': 28},
    {'model': 'Sukhoi Superjet 100', 'manufacturer': 'Sukhoi', 'seats': 98, 'range_km': 3048, 'cruise_speed_kts': 445, 'fuel_burn_per_hr': 1750, 'base_acquisition_cost': 33000000, 'production_start_year': 2011, 'production_end_year': 2026, 'lifespan_years': 24},
    {'model': 'Boeing 747-8I', 'manufacturer': 'Boeing', 'seats': 467, 'range_km': 14800, 'cruise_speed_kts': 490, 'fuel_burn_per_hr': 10800, 'base_acquisition_cost': 198000000, 'production_start_year': 2012, 'production_end_year': 2023, 'lifespan_years': 29},
    {'model': 'Airbus A350-900', 'manufacturer': 'Airbus', 'seats': 325, 'range_km': 15000, 'cruise_speed_kts': 488, 'fuel_burn_per_hr': 5300, 'base_acquisition_cost': 155000000, 'production_start_year': 2014, 'production_end_year': 2026, 'lifespan_years': 30},
    {'model': 'Boeing 787-9', 'manufacturer': 'Boeing', 'seats': 290, 'range_km': 14140, 'cruise_speed_kts': 488, 'fuel_burn_per_hr': 5450, 'base_acquisition_cost': 149000000, 'production_start_year': 2014, 'production_end_year': 2026, 'lifespan_years': 29},
    {'model': 'Airbus A220-100', 'manufacturer': 'Airbus', 'seats': 120, 'range_km': 6300, 'cruise_speed_kts': 447, 'fuel_burn_per_hr': 1650, 'base_acquisition_cost': 47000000, 'production_start_year': 2016, 'production_end_year': 2026, 'lifespan_years': 28},
    {'model': 'Airbus A220-300', 'manufacturer': 'Airbus', 'seats': 145, 'range_km': 6300, 'cruise_speed_kts': 447, 'fuel_burn_per_hr': 1800, 'base_acquisition_cost': 51000000, 'production_start_year': 2016, 'production_end_year': 2026, 'lifespan_years': 28},
    {'model': 'Airbus A320neo', 'manufacturer': 'Airbus', 'seats': 165, 'range_km': 6500, 'cruise_speed_kts': 450, 'fuel_burn_per_hr': 2200, 'base_acquisition_cost': 52000000, 'production_start_year': 2016, 'production_end_year': 2026, 'lifespan_years': 30},
    {'model': 'Airbus A320-200neo', 'manufacturer': 'Airbus', 'seats': 168, 'range_km': 6500, 'cruise_speed_kts': 450, 'fuel_burn_per_hr': 2180, 'base_acquisition_cost': 53500000, 'production_start_year': 2016, 'production_end_year': 2026, 'lifespan_years': 30},
    {'model': 'COMAC ARJ21-700', 'manufacturer': 'COMAC', 'seats': 90, 'range_km': 3700, 'cruise_speed_kts': 430, 'fuel_burn_per_hr': 1900, 'base_acquisition_cost': 30000000, 'production_start_year': 2016, 'production_end_year': 2026, 'lifespan_years': 24},
    {'model': 'Airbus A321neo', 'manufacturer': 'Airbus', 'seats': 206, 'range_km': 7400, 'cruise_speed_kts': 452, 'fuel_burn_per_hr': 2450, 'base_acquisition_cost': 62000000, 'production_start_year': 2017, 'production_end_year': 2026, 'lifespan_years': 30},
    {'model': 'Airbus A319neo', 'manufacturer': 'Airbus', 'seats': 140, 'range_km': 6850, 'cruise_speed_kts': 450, 'fuel_burn_per_hr': 2100, 'base_acquisition_cost': 50000000, 'production_start_year': 2017, 'production_end_year': 2026, 'lifespan_years': 30},
    {'model': 'Airbus ACJ319neo', 'manufacturer': 'Airbus', 'seats': 55, 'range_km': 12500, 'cruise_speed_kts': 450, 'fuel_burn_per_hr': 2300, 'base_acquisition_cost': 76000000, 'production_start_year': 2019, 'production_end_year': 2026, 'lifespan_years': 30},
    {'model': 'Boeing 737 MAX 8', 'manufacturer': 'Boeing', 'seats': 178, 'range_km': 6570, 'cruise_speed_kts': 450, 'fuel_burn_per_hr': 2250, 'base_acquisition_cost': 56000000, 'production_start_year': 2017, 'production_end_year': 2026, 'lifespan_years': 30},
    {'model': 'Airbus A321LR', 'manufacturer': 'Airbus', 'seats': 190, 'range_km': 7400, 'cruise_speed_kts': 452, 'fuel_burn_per_hr': 2400, 'base_acquisition_cost': 64000000, 'production_start_year': 2018, 'production_end_year': 2026, 'lifespan_years': 30},
    {'model': 'Airbus A330-900neo', 'manufacturer': 'Airbus', 'seats': 287, 'range_km': 13300, 'cruise_speed_kts': 470, 'fuel_burn_per_hr': 5000, 'base_acquisition_cost': 128000000, 'production_start_year': 2018, 'production_end_year': 2026, 'lifespan_years': 30},
    {'model': 'Airbus A350-1000', 'manufacturer': 'Airbus', 'seats': 366, 'range_km': 16100, 'cruise_speed_kts': 488, 'fuel_burn_per_hr': 6100, 'base_acquisition_cost': 182000000, 'production_start_year': 2018, 'production_end_year': 2026, 'lifespan_years': 30},
    {'model': 'Boeing 737 MAX 9', 'manufacturer': 'Boeing', 'seats': 193, 'range_km': 6570, 'cruise_speed_kts': 450, 'fuel_burn_per_hr': 2350, 'base_acquisition_cost': 60000000, 'production_start_year': 2018, 'production_end_year': 2026, 'lifespan_years': 30},
    {'model': 'Boeing 787-10', 'manufacturer': 'Boeing', 'seats': 330, 'range_km': 11910, 'cruise_speed_kts': 488, 'fuel_burn_per_hr': 5900, 'base_acquisition_cost': 164000000, 'production_start_year': 2018, 'production_end_year': 2026, 'lifespan_years': 29},
    {'model': 'Embraer E190-E2', 'manufacturer': 'Embraer', 'seats': 114, 'range_km': 5278, 'cruise_speed_kts': 450, 'fuel_burn_per_hr': 1650, 'base_acquisition_cost': 42000000, 'production_start_year': 2018, 'production_end_year': 2026, 'lifespan_years': 28},
    {'model': 'Boeing 737-8-200', 'manufacturer': 'Boeing', 'seats': 197, 'range_km': 6570, 'cruise_speed_kts': 450, 'fuel_burn_per_hr': 2280, 'base_acquisition_cost': 58500000, 'production_start_year': 2019, 'production_end_year': 2026, 'lifespan_years': 30},
    {'model': 'Embraer E195-E2', 'manufacturer': 'Embraer', 'seats': 132, 'range_km': 4815, 'cruise_speed_kts': 450, 'fuel_burn_per_hr': 1800, 'base_acquisition_cost': 43000000, 'production_start_year': 2019, 'production_end_year': 2026, 'lifespan_years': 28},
    {'model': 'Airbus A330-800neo', 'manufacturer': 'Airbus', 'seats': 257, 'range_km': 15100, 'cruise_speed_kts': 470, 'fuel_burn_per_hr': 4700, 'base_acquisition_cost': 124000000, 'production_start_year': 2020, 'production_end_year': 2026, 'lifespan_years': 30},
    {'model': 'Bombardier CRJ1000', 'manufacturer': 'Bombardier', 'seats': 100, 'range_km': 3050, 'cruise_speed_kts': 450, 'fuel_burn_per_hr': 1780, 'base_acquisition_cost': 42000000, 'production_start_year': 2010, 'production_end_year': 2020, 'lifespan_years': 23},
    {'model': 'Embraer E175-E2', 'manufacturer': 'Embraer', 'seats': 90, 'range_km': 3800, 'cruise_speed_kts': 445, 'fuel_burn_per_hr': 1500, 'base_acquisition_cost': 41000000, 'production_start_year': 2021, 'production_end_year': 2026, 'lifespan_years': 28},
    {'model': 'Irkut MC-21-300', 'manufacturer': 'Irkut', 'seats': 163, 'range_km': 6000, 'cruise_speed_kts': 455, 'fuel_burn_per_hr': 2350, 'base_acquisition_cost': 52000000, 'production_start_year': 2022, 'production_end_year': 2026, 'lifespan_years': 28},
    {'model': 'COMAC C919', 'manufacturer': 'COMAC', 'seats': 158, 'range_km': 5555, 'cruise_speed_kts': 445, 'fuel_burn_per_hr': 2300, 'base_acquisition_cost': 50000000, 'production_start_year': 2023, 'production_end_year': 2026, 'lifespan_years': 28},
    {'model': 'Boeing 777-8', 'manufacturer': 'Boeing', 'seats': 384, 'range_km': 16170, 'cruise_speed_kts': 490, 'fuel_burn_per_hr': 7800, 'base_acquisition_cost': 198000000, 'production_start_year': 2025, 'production_end_year': 2026, 'lifespan_years': 30},
    {'model': 'COMAC C929', 'manufacturer': 'COMAC', 'seats': 280, 'range_km': 12000, 'cruise_speed_kts': 480, 'fuel_burn_per_hr': 5600, 'base_acquisition_cost': 145000000, 'production_start_year': 2025, 'production_end_year': 2026, 'lifespan_years': 30},
    {'model': 'Airbus A321XLR', 'manufacturer': 'Airbus', 'seats': 195, 'range_km': 8700, 'cruise_speed_kts': 452, 'fuel_burn_per_hr': 2500, 'base_acquisition_cost': 67000000, 'production_start_year': 2024, 'production_end_year': 2026, 'lifespan_years': 30},
    {'model': 'Boeing 737 MAX 10', 'manufacturer': 'Boeing', 'seats': 204, 'range_km': 6110, 'cruise_speed_kts': 450, 'fuel_burn_per_hr': 2450, 'base_acquisition_cost': 68000000, 'production_start_year': 2026, 'production_end_year': 2026, 'lifespan_years': 30},
    {'model': 'Boeing 777-9', 'manufacturer': 'Boeing', 'seats': 426, 'range_km': 13950, 'cruise_speed_kts': 490, 'fuel_burn_per_hr': 8200, 'base_acquisition_cost': 205000000, 'production_start_year': 2026, 'production_end_year': 2026, 'lifespan_years': 30},
]

REFERENCE_DEMAND_PAIRS: List[Dict[str, Any]] = [
    {'origin': 'LHR', 'destination': 'BOS', 'demand': 620, 'reference_fare': 740},
    {'origin': 'DME', 'destination': 'LED', 'demand': 920, 'reference_fare': 120},
    {'origin': 'SVO', 'destination': 'LED', 'demand': 980, 'reference_fare': 115},
    {'origin': 'LGW', 'destination': 'JFK', 'demand': 760, 'reference_fare': 690},
    {'origin': 'LHR', 'destination': 'JFK', 'demand': 1280, 'reference_fare': 820},
    {'origin': 'CDG', 'destination': 'JFK', 'demand': 980, 'reference_fare': 790},
    {'origin': 'FRA', 'destination': 'JFK', 'demand': 900, 'reference_fare': 760},
    {'origin': 'AMS', 'destination': 'JFK', 'demand': 760, 'reference_fare': 710},
    {'origin': 'MAD', 'destination': 'JFK', 'demand': 700, 'reference_fare': 690},
    {'origin': 'IST', 'destination': 'LHR', 'demand': 860, 'reference_fare': 260},
    {'origin': 'DXB', 'destination': 'LHR', 'demand': 940, 'reference_fare': 430},
    {'origin': 'DXB', 'destination': 'JFK', 'demand': 880, 'reference_fare': 970},
    {'origin': 'DOH', 'destination': 'LHR', 'demand': 720, 'reference_fare': 420},
    {'origin': 'SIN', 'destination': 'LHR', 'demand': 710, 'reference_fare': 980},
    {'origin': 'HND', 'destination': 'JFK', 'demand': 740, 'reference_fare': 1120},
    {'origin': 'ICN', 'destination': 'NRT', 'demand': 650, 'reference_fare': 210},
    {'origin': 'LAX', 'destination': 'JFK', 'demand': 1240, 'reference_fare': 360},
    {'origin': 'SFO', 'destination': 'JFK', 'demand': 980, 'reference_fare': 380},
    {'origin': 'ORD', 'destination': 'LAX', 'demand': 1040, 'reference_fare': 290},
    {'origin': 'ATL', 'destination': 'MIA', 'demand': 930, 'reference_fare': 180},
    {'origin': 'LHR', 'destination': 'CDG', 'demand': 980, 'reference_fare': 160},
    {'origin': 'LHR', 'destination': 'FRA', 'demand': 940, 'reference_fare': 180},
    {'origin': 'FRA', 'destination': 'DXB', 'demand': 760, 'reference_fare': 480},
    {'origin': 'SVO', 'destination': 'DME', 'demand': 520, 'reference_fare': 95},
    {'origin': 'VKO', 'destination': 'LED', 'demand': 680, 'reference_fare': 105},
]


def _estimate_turnaround_minutes(rec: Dict[str, Any]) -> int:
    try:
        seats = int(rec.get('seats') or 0)
    except Exception:
        seats = 0
    try:
        range_km = float(rec.get('range_km') or 0)
    except Exception:
        range_km = 0.0

    if range_km <= 2000:
        base = 40
    elif range_km <= 5000:
        base = 55
    elif range_km <= 9000:
        base = 75
    elif range_km <= 13000:
        base = 95
    else:
        base = 115

    if seats >= 300:
        base += 15
    elif seats >= 200:
        base += 10
    elif seats <= 100 and seats > 0:
        base -= 5

    return int(max(30, min(180, base)))


def _fuel_world_key(world: str) -> str:
    return str(_resolve_world_id(world) or world or 'default')


def _fuel_price_from_index(index_value: float) -> float:
    try:
        return float(DEFAULT_FUEL_PRICE_PER_LITER) * max(0.1, float(index_value) / 100.0)
    except Exception:
        return float(DEFAULT_FUEL_PRICE_PER_LITER)


def _get_fuel_state(world: str, advance: bool = False) -> dict:
    """Get or update per-world fuel index state from PocketBase worlds collection.

    Primary source: worlds.fuel_index (per world).
    Optional fields (if present in schema): fuel_index_change_pct, fuel_price_per_liter.
    """
    world_key = _fuel_world_key(world)
    pb_world_id = _resolve_world_id(world)
    world_rec = None
    if pb_world_id:
        try:
            world_rec = pocketbase_client.get_record('worlds', str(pb_world_id))
        except Exception:
            world_rec = None

    idx = float((world_rec or {}).get('fuel_index') or DEFAULT_FUEL_INDEX)
    change_pct = float((world_rec or {}).get('fuel_index_change_pct') or 0.0)
    updated_at = (world_rec or {}).get('updated') or time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())

    if advance:
        delta_pct = random.uniform(-FUEL_INDEX_VOLATILITY_PCT, FUEL_INDEX_VOLATILITY_PCT)
        new_index = idx * (1.0 + (delta_pct / 100.0))
        new_index = max(FUEL_INDEX_MIN, min(FUEL_INDEX_MAX, new_index))
        idx = round(new_index, 3)
        change_pct = round(delta_pct, 3)
        updated_at = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())

        if pb_world_id:
            # Keep required field write minimal; try optional fields if schema supports them.
            try:
                pocketbase_client.update_record('worlds', str(pb_world_id), {
                    'fuel_index': idx,
                    'fuel_index_change_pct': change_pct,
                    'fuel_price_per_liter': _fuel_price_from_index(idx),
                })
            except Exception:
                try:
                    pocketbase_client.update_record('worlds', str(pb_world_id), {
                        'fuel_index': idx,
                    })
                except Exception:
                    pass

    return {
        'world_id': str(pb_world_id or world_key),
        'fuel_index': round(idx, 3),
        'fuel_index_change_pct': float(change_pct),
        'fuel_price_per_liter': round(_fuel_price_from_index(idx), 6),
        'updated_at': updated_at,
    }


def _get_aircraft_age_years(ac: dict, world_year: Optional[int] = None, fallback_acquired_year: Optional[int] = None):
    """Estimate aircraft age in years from available fields."""
    reference_year = int(world_year) if world_year else int(datetime.datetime.utcnow().year)
    try:
        if ac.get('age') is not None:
            return max(0.0, float(ac.get('age')))
        if ac.get('age_years') is not None:
            return max(0.0, float(ac.get('age_years')))
        # prefer explicit manufacture_year or build_year
        if ac.get('manufacture_year'):
            return max(0.0, float(reference_year - int(ac.get('manufacture_year'))))
        if ac.get('build_year'):
            return max(0.0, float(reference_year - int(ac.get('build_year'))))
        if fallback_acquired_year:
            return max(0.0, float(reference_year - int(fallback_acquired_year)))
        # try created or bought_at timestamp
        if ac.get('bought_at'):
            try:
                dt = parser.parse(ac.get('bought_at'))
                return max(0.0, float(reference_year - dt.year))
            except Exception:
                pass
    except Exception:
        pass
    return 0.0


def _get_lifespan_years(type_rec: dict):
    try:
        if not type_rec:
            return DEFAULT_LIFESPAN_YEARS
        lf = type_rec.get('lifespan') or type_rec.get('lifespan_years') or type_rec.get('service_life')
        if lf:
            return int(lf)
    except Exception:
        pass
    return DEFAULT_LIFESPAN_YEARS


def _compute_condition_factor(ac: dict, type_rec: dict):
    """Compute a condition factor (0..1) based on age vs lifespan and optional condition field."""
    try:
        # If aircraft stores explicit condition 0..1 use it
        if ac.get('condition') is not None:
            raw = float(ac.get('condition'))
            if raw > 1.5:
                raw = raw / 100.0
            return max(0.0, min(1.0, raw))
    except Exception:
        pass
    age = _get_aircraft_age_years(ac)
    lifespan = _get_lifespan_years(type_rec)
    try:
        ratio = float(age) / float(lifespan) if lifespan > 0 else 0.0
    except Exception:
        ratio = 0.0
    # map ratio 0..1 to factor 1..0.6 (degrades with age), after lifespan drop to 0.4
    if ratio <= 0:
        return 1.0
    if ratio >= 1.0:
        return 0.4
    # linear between
    return 1.0 - 0.6 * ratio


def _get_world_year(world: str) -> int:
    try:
        world_id = _resolve_world_id(world) or world
        if world_id:
            wr = pocketbase_client.get_record('worlds', str(world_id))
            if isinstance(wr, dict) and wr.get('year') is not None:
                return int(wr.get('year'))
    except Exception:
        pass
    return int(datetime.datetime.utcnow().year)


def _ensure_aircraft_state_entry(
    aircraft_id: str,
    ac: dict,
    type_rec: dict,
    world_year: int,
    aircraft_state_store: Dict[str, Any],
):
    entry = aircraft_state_store.get(str(aircraft_id))
    if isinstance(entry, dict):
        try:
            if ac.get('condition') is not None:
                cond_raw = float(ac.get('condition'))
                cond_pct = cond_raw * 100.0 if cond_raw <= 1.5 else cond_raw
                entry['condition_pct'] = round(max(5.0, min(100.0, cond_pct)), 4)
        except Exception:
            pass
        try:
            if ac.get('age') is not None:
                entry['age_years'] = round(max(0.0, float(ac.get('age'))), 6)
        except Exception:
            pass
        aircraft_state_store[str(aircraft_id)] = entry
        return entry

    price = 0.0
    try:
        price = float(ac.get('price') or ac.get('purchase_price') or ac.get('purchasePrice') or type_rec.get('base_acquisition_cost') or 0)
    except Exception:
        price = 0.0

    lifespan_years = _get_lifespan_years(type_rec)
    acquired_year = int(world_year)
    try:
        if ac.get('manufacture_year'):
            acquired_year = int(ac.get('manufacture_year'))
        elif ac.get('build_year'):
            acquired_year = int(ac.get('build_year'))
        elif ac.get('bought_at'):
            acquired_year = int(parser.parse(ac.get('bought_at')).year)
    except Exception:
        acquired_year = int(world_year)

    condition_pct = 100.0
    try:
        raw_cond = ac.get('condition')
        if raw_cond is not None:
            cond_val = float(raw_cond)
            if cond_val <= 1.5:
                condition_pct = cond_val * 100.0
            else:
                condition_pct = cond_val
    except Exception:
        condition_pct = 100.0

    daily_cost_base = max(500.0, price * 0.00035)
    maintenance_daily_base = max(300.0, daily_cost_base * 0.35)

    entry = {
        'aircraft_id': str(aircraft_id),
        'acquired_year': acquired_year,
        'age_years': round(max(0.0, _get_aircraft_age_years(ac, world_year=world_year, fallback_acquired_year=acquired_year)), 4),
        'lifespan_years': int(lifespan_years),
        'condition_pct': round(max(5.0, min(100.0, condition_pct)), 3),
        'daily_cost_base': round(daily_cost_base, 3),
        'maintenance_daily_base': round(maintenance_daily_base, 3),
        'total_flights': 0.0,
        'updated_at': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
    }
    aircraft_state_store[str(aircraft_id)] = entry
    return entry


def _compute_aircraft_lifecycle_metrics(
    ac: dict,
    type_rec: dict,
    world_year: int,
    aircraft_state_store: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    aircraft_id = str(ac.get('id') or '')
    state_entry = None
    if aircraft_state_store is not None and aircraft_id:
        state_entry = _ensure_aircraft_state_entry(aircraft_id, ac, type_rec or {}, world_year, aircraft_state_store)

    fallback_acquired_year = int(state_entry.get('acquired_year')) if isinstance(state_entry, dict) and state_entry.get('acquired_year') is not None else None
    age_years = _get_aircraft_age_years(ac, world_year=world_year, fallback_acquired_year=fallback_acquired_year)
    if age_years <= 0 and isinstance(state_entry, dict):
        try:
            age_years = max(0.0, float(state_entry.get('age_years') or 0.0))
        except Exception:
            age_years = 0.0

    lifespan_years = int((state_entry or {}).get('lifespan_years') or _get_lifespan_years(type_rec or {}))
    lifespan_years = max(1, lifespan_years)
    years_overdue = max(0.0, float(age_years) - float(lifespan_years))
    life_ratio = float(age_years) / float(lifespan_years)

    condition_pct = None
    try:
        raw_cond = ac.get('condition')
        if raw_cond is not None:
            c = float(raw_cond)
            condition_pct = c * 100.0 if c <= 1.5 else c
    except Exception:
        condition_pct = None

    if condition_pct is None and isinstance(state_entry, dict):
        try:
            condition_pct = float(state_entry.get('condition_pct'))
        except Exception:
            condition_pct = None

    if condition_pct is None:
        if life_ratio <= 1.0:
            condition_pct = 100.0 - min(60.0, life_ratio * 55.0)
        else:
            condition_pct = max(10.0, 45.0 - (years_overdue * 12.0))

    condition_pct = max(5.0, min(100.0, float(condition_pct)))

    load_factor_from_condition = 0.55 + (0.45 * (condition_pct / 100.0))
    overdue_load_factor = max(0.25, 1.0 - (years_overdue * 0.20))
    load_factor = max(0.2, load_factor_from_condition * overdue_load_factor)

    if years_overdue > 0:
        maintenance_multiplier = 2.0 + (years_overdue * 1.25)
    else:
        maintenance_multiplier = 1.0 + (max(0.0, life_ratio - 0.80) * 1.2)
    maintenance_multiplier = max(1.0, maintenance_multiplier)

    if isinstance(state_entry, dict):
        daily_cost_base = float(state_entry.get('daily_cost_base') or 0)
        maintenance_daily_base = float(state_entry.get('maintenance_daily_base') or 0)
    else:
        try:
            p = float(ac.get('price') or ac.get('purchase_price') or ac.get('purchasePrice') or type_rec.get('base_acquisition_cost') or 0)
        except Exception:
            p = 0.0
        daily_cost_base = max(500.0, p * 0.00035)
        maintenance_daily_base = max(300.0, daily_cost_base * 0.35)

    daily_cost_multiplier = 1.0 + (max(0.0, life_ratio - 1.0) * 3.0) + (max(0.0, 70.0 - condition_pct) / 120.0)
    daily_cost_effective = max(0.0, daily_cost_base * daily_cost_multiplier)
    maintenance_daily_effective = max(0.0, maintenance_daily_base * maintenance_multiplier)

    return {
        'aircraft_id': aircraft_id,
        'age_years': float(age_years),
        'lifespan_years': float(lifespan_years),
        'years_overdue': float(years_overdue),
        'life_ratio': float(life_ratio),
        'condition_pct': float(condition_pct),
        'condition_factor': max(0.05, min(1.0, condition_pct / 100.0)),
        'load_factor': float(load_factor),
        'maintenance_multiplier': float(maintenance_multiplier),
        'daily_cost_base': float(daily_cost_base),
        'daily_cost_effective': float(daily_cost_effective),
        'maintenance_daily_base': float(maintenance_daily_base),
        'maintenance_daily_effective': float(maintenance_daily_effective),
    }


def _advance_aircraft_condition_for_turn(
    lifecycle: Dict[str, Any],
    effective_flights_per_day: float,
    aircraft_state_store: Optional[Dict[str, Any]],
    turn_days: float = 1.0,
) -> Optional[Dict[str, Any]]:
    if aircraft_state_store is None:
        return None

    aircraft_id = str(lifecycle.get('aircraft_id') or '')
    if not aircraft_id:
        return None

    entry = aircraft_state_store.get(aircraft_id)
    if not isinstance(entry, dict):
        return None

    old_condition = float(entry.get('condition_pct') or lifecycle.get('condition_pct') or 100.0)
    old_age = float(entry.get('age_years') or lifecycle.get('age_years') or 0.0)
    years_overdue = float(lifecycle.get('years_overdue') or 0.0)

    # Daily degradation: operational wear + strong penalty after lifespan expiry.
    degradation = 0.008 + (max(0.0, effective_flights_per_day) * 0.025)
    if years_overdue > 0:
        degradation += 0.20 + (years_overdue * 0.18)

    age_growth = max(0.0, float(turn_days)) / 365.0
    new_age = old_age + age_growth
    new_condition = max(5.0, old_condition - degradation)
    entry['age_years'] = round(new_age, 6)
    entry['condition_pct'] = round(new_condition, 4)
    entry['total_flights'] = round(float(entry.get('total_flights') or 0.0) + max(0.0, effective_flights_per_day), 4)
    entry['updated_at'] = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
    aircraft_state_store[aircraft_id] = entry
    return {
        'aircraft_id': aircraft_id,
        'old_condition_pct': old_condition,
        'new_condition_pct': new_condition,
        'old_age_years': old_age,
        'new_age_years': new_age,
    }


def _expected_fare_for_route(route: dict):
    """Simple heuristic: fare = DEFAULT_FARE_PER_KM * distance_km (fallback)."""
    try:
        dist = float(route.get('distance_km') or route.get('distance') or 100)
    except Exception:
        dist = 100.0
    return DEFAULT_FARE_PER_KM * dist


def _compute_flight_hours(distance_km: float, type_rec: dict):
    try:
        kts = float(type_rec.get('cruise_speed_kts') or type_rec.get('cruise_speed') or 400)
        kmh = kts * 1.852
        if kmh <= 0:
            return distance_km / 700.0
        return distance_km / kmh
    except Exception:
        return distance_km / 700.0


def _get_aircraft_seat_count(ac: dict, type_rec: dict):
    # Prefer explicit seat count in aircraft config or type record
    try:
        # aircraft-level seat_configuration may specify numbers
        cfg = ac.get('seat_configuration') or ac.get('seatConfig')
        if isinstance(cfg, dict):
            # sum seats if config stores rows/seat counts
            seats = cfg.get('seats') or cfg.get('totalSeats') or cfg.get('capacity')
            if seats:
                return int(seats)
        if type_rec and type_rec.get('seats'):
            return int(type_rec.get('seats'))
    except Exception:
        pass
    return 0


def _lookup_airport_demand(origin: str, destination: str, world: str = None):
    """Try to find a demand number (passengers per turn) from PB collection `airport_demand`.
    Fallback: simple default proportional to distance.
    """
    try:
        items = _get_airport_demand_items(world_id=(_resolve_world_id(world) if world else None))
        o = str(origin or '').upper().strip()
        d = str(destination or '').upper().strip()
        pair_key = f'{o}-{d}' if o and d else ''
        reverse_pair_key = f'{d}-{o}' if o and d else ''
        for it in (items or []):
            i_o = str(it.get('origin') or it.get('Origin') or '').upper().strip()
            i_d = str(it.get('destination') or it.get('Destination') or '').upper().strip()
            i_pair = str(it.get('pair_key') or '').upper().strip()
            if i_o == o and i_d == d:
                val = it.get('passengers') or it.get('demand') or it.get('value')
                try:
                    return float(val)
                except Exception:
                    return 0.0
            if i_pair and (i_pair == pair_key or i_pair == reverse_pair_key):
                val = it.get('passengers') or it.get('demand') or it.get('value')
                try:
                    return float(val)
                except Exception:
                    return 0.0
    except Exception:
        pass
    # fallback heuristic
    return 100.0


def _extract_schedule_metrics(slots_info: Any) -> Dict[str, Any]:
    parsed = slots_info
    if isinstance(parsed, str):
        try:
            parsed = json.loads(parsed)
        except Exception:
            parsed = {}

    if not isinstance(parsed, dict):
        parsed = {}

    flights = parsed.get('flights') if isinstance(parsed.get('flights'), list) else []
    per_day = {str(i): 0 for i in range(7)}
    valid_flights = []

    for f in flights:
        if not isinstance(f, dict):
            continue
        day = f.get('day')
        try:
            day_int = int(day)
            if day_int < 0 or day_int > 6:
                continue
        except Exception:
            continue
        per_day[str(day_int)] += 1
        valid_flights.append(f)

    flights_per_week = len(valid_flights)
    average_flights_per_day = (flights_per_week / 7.0) if flights_per_week > 0 else 0.0

    return {
        'flights_per_week': flights_per_week,
        'average_flights_per_day': average_flights_per_day,
        'flights_per_day_distribution': per_day,
        'has_slots': flights_per_week > 0,
    }


def _parse_json_dict(value: Any) -> Dict[str, Any]:
    if isinstance(value, dict):
        return value
    if isinstance(value, str):
        try:
            parsed = json.loads(value)
            return parsed if isinstance(parsed, dict) else {}
        except Exception:
            return {}
    return {}


def _normalize_price_info(price_info: Any, fallback_price: float = 0.0) -> Dict[str, float]:
    raw = _parse_json_dict(price_info)
    economy = float(
        raw.get('economy')
        or raw.get('eco')
        or raw.get('y')
        or fallback_price
        or 0.0
    )
    premium_economy = float(raw.get('premiumEconomy') or raw.get('premium_economy') or raw.get('premium') or 0.0)
    business = float(raw.get('business') or raw.get('biz') or raw.get('c') or 0.0)
    first_class = float(raw.get('firstClass') or raw.get('first_class') or raw.get('first') or raw.get('f') or 0.0)
    return {
        'economy': max(0.0, economy),
        'premiumEconomy': max(0.0, premium_economy),
        'business': max(0.0, business),
        'firstClass': max(0.0, first_class),
    }


def _resolve_weighted_fare(price_info: Dict[str, float], seat_config: Optional[Dict[str, Any]] = None, fallback_fare: float = 0.0) -> float:
    seats = seat_config or {}
    first_seats = max(0.0, float(seats.get('firstClass') or seats.get('first') or 0.0))
    business_seats = max(0.0, float(seats.get('business') or 0.0))
    premium_seats = max(0.0, float(seats.get('premiumEconomy') or seats.get('premium') or 0.0))
    economy_seats = max(0.0, float(seats.get('economy') or 0.0))

    total = first_seats + business_seats + premium_seats + economy_seats
    if total > 0:
        weighted = (
            (price_info.get('firstClass', 0.0) * first_seats)
            + (price_info.get('business', 0.0) * business_seats)
            + (price_info.get('premiumEconomy', 0.0) * premium_seats)
            + (price_info.get('economy', 0.0) * economy_seats)
        ) / total
        return float(weighted)

    # fallback cabin mix when seat map is unavailable
    default_mix = {
        'firstClass': 0.03,
        'business': 0.10,
        'premiumEconomy': 0.17,
        'economy': 0.70,
    }
    weighted = sum(float(price_info.get(cls, 0.0)) * ratio for cls, ratio in default_mix.items())
    if weighted > 0:
        return float(weighted)
    return float(fallback_fare or 0.0)


def _sum_ifs_cost_nodes(node: Any) -> float:
    if isinstance(node, dict):
        if node.get('enabled') is False:
            return 0.0

        subtotal = 0.0
        has_price = node.get('price') is not None
        has_cost = node.get('cost') is not None
        if has_price or has_cost:
            unit = float(node.get('price') if has_price else node.get('cost') or 0.0)
            qty = float(node.get('quantity') or 1.0)
            subtotal += max(0.0, unit * qty)

        for key, value in node.items():
            if key in ('price', 'cost', 'quantity', 'enabled'):
                continue
            subtotal += _sum_ifs_cost_nodes(value)
        return subtotal

    if isinstance(node, list):
        return float(sum(_sum_ifs_cost_nodes(item) for item in node))

    return 0.0


def _estimate_ifs_cost_per_passenger(profile: Any) -> Dict[str, float]:
    parsed = _parse_json_dict(profile)
    class_keys = {
        'economy': ('economy',),
        'premiumEconomy': ('premiumEconomy', 'premium_economy', 'premium'),
        'business': ('business',),
        'firstClass': ('firstClass', 'first_class', 'first'),
    }

    per_class: Dict[str, float] = {}
    for target, aliases in class_keys.items():
        source = next((parsed.get(alias) for alias in aliases if parsed.get(alias) is not None), None)
        per_class[target] = max(0.0, _sum_ifs_cost_nodes(source))

    return per_class


def _load_world_ifs_services(world_id: Optional[str]) -> List[dict]:
    if not world_id:
        return []
    try:
        flt = f'world = "{world_id}"'
        return _get_items(pocketbase_client.get_records('ifs_services', params={'perPage': 1000, 'filter': flt}))
    except Exception:
        return []


def _pick_ifs_profile_for_aircraft(route: dict, aircraft: dict, type_rec: dict, ifs_services: List[dict]) -> Dict[str, Any]:
    route_profile = _parse_json_dict(route.get('ifs_profile') or route.get('ifs'))
    if route_profile:
        return route_profile

    aircraft_id = str(aircraft.get('id') or '')
    type_id = str(aircraft.get('type_id') or aircraft.get('modelId') or type_rec.get('id') or '')
    for svc in (ifs_services or []):
        svc_aircraft = str(svc.get('aircraft_game') or svc.get('aircraft_id') or '')
        svc_type = str(svc.get('aircraft_type') or svc.get('type_id') or '')
        if aircraft_id and svc_aircraft and svc_aircraft == aircraft_id:
            return _parse_json_dict(svc.get('ifs_profile'))
        if type_id and svc_type and svc_type == type_id:
            return _parse_json_dict(svc.get('ifs_profile'))
    return {}


def _pick_ifs_service_for_aircraft(aircraft: dict, type_rec: dict, ifs_services: List[dict]) -> Optional[dict]:
    aircraft_id = str(aircraft.get('id') or '')
    type_id = str(aircraft.get('type_id') or aircraft.get('modelId') or type_rec.get('id') or '')

    for svc in (ifs_services or []):
        svc_aircraft = str(svc.get('aircraft_game') or svc.get('aircraft_id') or '')
        if aircraft_id and svc_aircraft and svc_aircraft == aircraft_id:
            return svc

    for svc in (ifs_services or []):
        svc_type = str(svc.get('aircraft_type') or svc.get('type_id') or '')
        if type_id and svc_type and svc_type == type_id:
            return svc

    return None


def _derive_ifs_cabin_label(service: Optional[dict]) -> str:
    if not isinstance(service, dict):
        return ''

    compount = str(service.get('compount') or service.get('compound') or '').strip()
    if compount:
        return compount

    names = service.get('compount_names') or service.get('component_names')
    if isinstance(names, list):
        for name in names:
            text = str(name or '').strip()
            if text:
                return text

    ifs_profile = _parse_json_dict(service.get('ifs_profile'))
    for key in ('name', 'title', 'profile_name', 'label'):
        value = str(ifs_profile.get(key) or '').strip()
        if value:
            return value

    return ''


def _extract_seat_counts_from_config(config: Dict[str, Any]) -> Dict[str, int]:
    src = _parse_json_dict(config)
    nested = _parse_json_dict(src.get('config') or src.get('seat_configuration') or src.get('seatConfig'))

    candidate = src if src else {}
    if nested:
        candidate = nested

    return {
        'first': int(candidate.get('firstClass') or candidate.get('first') or 0),
        'business': int(candidate.get('business') or 0),
        'premiumEconomy': int(candidate.get('premiumEconomy') or candidate.get('premium_economy') or candidate.get('premium') or 0),
        'economy': int(candidate.get('economy') or 0),
    }


def _extract_class_names_from_config(config: Dict[str, Any]) -> Dict[str, str]:
    src = _parse_json_dict(config)
    nested = _parse_json_dict(src.get('config') or src.get('seat_configuration') or src.get('seatConfig'))
    class_names = _parse_json_dict(src.get('classNames'))
    if not class_names and nested:
        class_names = _parse_json_dict(nested.get('classNames'))

    def _name_for(keys: Tuple[str, ...], default_name: str) -> str:
        for key in keys:
            value = class_names.get(key)
            if isinstance(value, dict):
                n = str(value.get('name') or '').strip()
                if n:
                    return n
            elif isinstance(value, str):
                n = value.strip()
                if n:
                    return n
        return default_name

    return {
        'first': _name_for(('first', 'firstClass', 'first_class'), 'First Class'),
        'business': _name_for(('business',), 'Business'),
        'premiumEconomy': _name_for(('premiumEconomy', 'premium_economy', 'premium'), 'Premium Economy'),
        'economy': _name_for(('economy',), 'Economy'),
    }


def _derive_cabin_layout_label(config: Dict[str, Any]) -> str:
    seat_counts = _extract_seat_counts_from_config(config)
    class_names = _extract_class_names_from_config(config)

    ordered = [
        ('first', seat_counts.get('first') or 0),
        ('business', seat_counts.get('business') or 0),
        ('premiumEconomy', seat_counts.get('premiumEconomy') or 0),
        ('economy', seat_counts.get('economy') or 0),
    ]

    present_labels = [class_names[key] for key, seats in ordered if seats > 0]
    if present_labels:
        return ' / '.join(present_labels)

    # If no explicit seat counts were stored, but names exist, keep a safe fallback.
    fallback_name = class_names.get('economy') or 'Economy'
    return fallback_name


def _compute_route_economics(
    route: dict,
    world: str = None,
    fuel_price_per_liter: Optional[float] = None,
    world_year: Optional[int] = None,
    aircraft_state_store: Optional[Dict[str, Any]] = None,
    update_aircraft_state: bool = False,
):
    """Compute passengers, revenue, expenses and profit for a route.

    Expects: route to contain `origin`, `destination`, optional `distance_km`, `price`, `flights_per_day`, `seats`, `demand`.
    Looks up assigned aircraft by querying `aircraft_world` where `route` relation matches route id.
    """
    summary = {
        'route_id': route.get('id'),
        'airline_id': route.get('airline_id') or route.get('airline') or route.get('owner') or route.get('airlineId'),
        'breakdown': [],
        'total_passengers': 0,
        'revenue': 0.0,
        'expenses': 0.0,
        'profit': 0.0,
        'lifecycle': {
            'maintenance_total': 0.0,
            'daily_cost_total': 0.0,
            'expired_aircraft': 0,
            'state_updates': [],
        },
    }
    # find assigned aircraft
    assigned = []
    try:
        aw_resp = pocketbase_client.get_records('aircraft_world')
        aw_items = aw_resp.get('items') if isinstance(aw_resp, dict) else aw_resp
        for a in (aw_items or []):
            if str(a.get('route') or a.get('current_route') or '') == str(route.get('id')):
                assigned.append(a)
    except Exception:
        assigned = []

    # sum seats
    total_seats = 0
    ac_details = []
    for ac in assigned:
        # resolve type record
        type_rec = None
        try:
            if ac.get('type_id') or ac.get('modelId'):
                type_rec = pocketbase_client.get_record('aircraft_types', ac.get('type_id') or ac.get('modelId'))
        except Exception:
            type_rec = None
        seats = _get_aircraft_seat_count(ac, type_rec)
        total_seats += seats
        ac_details.append((ac, type_rec, seats))

    schedule = _extract_schedule_metrics(route.get('slots_info') or {})
    configured_flights_per_day = float(route.get('flights_per_day') or route.get('frequency') or 1)
    effective_flights_per_day = float(schedule.get('average_flights_per_day') or 0)
    if effective_flights_per_day <= 0:
        effective_flights_per_day = max(0.0, configured_flights_per_day)

    # demand / traffic baseline
    origin = route.get('origin') or route.get('from')
    destination = route.get('destination') or route.get('to')
    demand = float(route.get('traffic') or route.get('demand') or 0)
    demand_record = None
    try:
        demand_items = _get_airport_demand_items(world_id=(_resolve_world_id(world) if world else None))
        origin_key = str(origin or '').upper().strip()
        destination_key = str(destination or '').upper().strip()
        pair_key = f'{origin_key}-{destination_key}' if origin_key and destination_key else ''
        reverse_pair_key = f'{destination_key}-{origin_key}' if origin_key and destination_key else ''
        reverse_record = None
        for it in (demand_items or []):
            i_o = str(it.get('origin') or it.get('Origin') or '').upper().strip()
            i_d = str(it.get('destination') or it.get('Destination') or '').upper().strip()
            i_pair = str(it.get('pair_key') or '').upper().strip()
            if i_o == origin_key and i_d == destination_key:
                demand_record = it
                break
            if i_o == destination_key and i_d == origin_key and reverse_record is None:
                reverse_record = it
            if i_pair and i_pair == pair_key:
                demand_record = it
                break
            if i_pair and i_pair == reverse_pair_key and reverse_record is None:
                reverse_record = it
        if demand_record is None:
            demand_record = reverse_record
        if demand_record:
            demand = float(demand_record.get('passengers') or demand_record.get('demand') or 0)
    except Exception:
        demand = float(route.get('demand') or 0)
    if demand == 0.0:
        # fallback heuristic
        try:
            dist = float(route.get('distance_km') or route.get('distance') or 500)
            demand = max(10.0, dist / 5.0)
        except Exception:
            demand = 100.0

    seats_per_rotation = float(route.get('seats') or 0)
    if seats_per_rotation <= 0 and total_seats > 0:
        seats_per_rotation = float(total_seats)

    daily_capacity = max(0.0, seats_per_rotation * max(0.0, effective_flights_per_day))
    demand_coverage = 1.0
    if demand > 0:
        demand_coverage = min(1.0, daily_capacity / demand) if daily_capacity > 0 else 0.0

    # route fare and optional class-level pricing
    base_fallback_fare = float(route.get('fare') or route.get('price') or _expected_fare_for_route(route))
    price_info = _normalize_price_info(route.get('price_info'), fallback_price=base_fallback_fare)
    world_ref = _resolve_world_id(world) if world else route.get('world_id')
    ifs_services = _load_world_ifs_services(world_ref)

    effective_fuel_price = float(fuel_price_per_liter if fuel_price_per_liter is not None else DEFAULT_FUEL_PRICE_PER_LITER)
    effective_world_year = int(world_year) if world_year else _get_world_year(world)

    # allocate passengers across aircraft proportionally to seats
    passengers_remaining = demand
    # compute per-aircraft load and economics
    for ac, type_rec, seats in ac_details:
        seat_cfg = _parse_json_dict(ac.get('seat_configuration') or ac.get('seatConfig'))
        fare = _resolve_weighted_fare(price_info, seat_cfg, fallback_fare=base_fallback_fare)

        lifecycle = _compute_aircraft_lifecycle_metrics(
            ac,
            type_rec or {},
            world_year=effective_world_year,
            aircraft_state_store=aircraft_state_store,
        )
        cond = max(0.05, min(1.0, float(lifecycle.get('condition_factor') or _compute_condition_factor(ac, type_rec))))
        # base load share
        share = (seats / total_seats) if total_seats > 0 else 0
        potential = demand * share
        # apply condition factor and price sensitivity
        expected_fare = _expected_fare_for_route(route)
        reference_fare = None
        if isinstance(demand_record, dict):
            reference_fare = demand_record.get('reference_fare') or demand_record.get('ref_fare') or demand_record.get('avg_fare')
        if reference_fare is None:
            reference_fare = route.get('reference_fare')
        if reference_fare is None:
            reference_fare = expected_fare
        price_factor = _price_sensitivity_factor(fare, float(reference_fare or expected_fare or 1.0))

        flow = potential * cond * float(lifecycle.get('load_factor') or 1.0) * price_factor
        # can't exceed aircraft seats * number of rotations (assume 1 rotation per turn)
        seats_limit = float(route.get('seats') or seats or 0)
        max_flow = seats_limit if seats_limit > 0 else seats
        flow = min(flow, max_flow)

        # compute hours
        distance = float(route.get('distance_km') or route.get('distance') or 500)
        hours = _compute_flight_hours(distance, type_rec or {})
        # fuel burn
        fuel_burn_per_hr = float(type_rec.get('fuel_burn_per_hr') or type_rec.get('fuel_burn') or 0)
        fuel_cost = fuel_burn_per_hr * hours * effective_fuel_price
        crew_cost = DEFAULT_CREW_COST_PER_HR * hours
        # other operating cost per aircraft per flight (maintenance etc) estimate
        op_cost = float(type_rec.get('operating_cost_per_hr') or 500) * hours
        per_flight_expenses = fuel_cost + crew_cost + op_cost
        maintenance_daily = float(lifecycle.get('maintenance_daily_effective') or 0.0)
        daily_cost_fixed = float(lifecycle.get('daily_cost_effective') or 0.0)

        aircraft_passengers = int(round(flow * max(0.0, effective_flights_per_day) * demand_coverage))
        ifs_profile = _pick_ifs_profile_for_aircraft(route, ac, type_rec or {}, ifs_services)
        ifs_cost_by_class = _estimate_ifs_cost_per_passenger(ifs_profile)
        avg_ifs_cost_per_pax = _resolve_weighted_fare(ifs_cost_by_class, seat_cfg, fallback_fare=0.0)
        ifs_expenses = float(aircraft_passengers) * float(avg_ifs_cost_per_pax)

        revenue = flow * fare * max(0.0, effective_flights_per_day) * demand_coverage
        expenses = (per_flight_expenses * max(0.0, effective_flights_per_day)) + maintenance_daily + daily_cost_fixed + ifs_expenses
        profit = revenue - expenses

        state_update = None
        if update_aircraft_state and aircraft_state_store is not None:
            state_update = _advance_aircraft_condition_for_turn(lifecycle, effective_flights_per_day, aircraft_state_store)
            if state_update:
                summary['lifecycle']['state_updates'].append(state_update)

        if float(lifecycle.get('years_overdue') or 0.0) > 0:
            summary['lifecycle']['expired_aircraft'] += 1
        summary['lifecycle']['maintenance_total'] += maintenance_daily
        summary['lifecycle']['daily_cost_total'] += daily_cost_fixed

        summary['breakdown'].append({
            'aircraft_id': ac.get('id'),
            'seats': seats,
            'passengers': aircraft_passengers,
            'revenue': revenue,
            'expenses': expenses,
            'profit': profit,
            'condition': cond,
            'condition_pct': float(lifecycle.get('condition_pct') or (cond * 100.0)),
            'fuel_price_per_liter': effective_fuel_price,
            'demand_coverage': demand_coverage,
            'lifespan_years': float(lifecycle.get('lifespan_years') or 0.0),
            'age_years': float(lifecycle.get('age_years') or 0.0),
            'years_overdue': float(lifecycle.get('years_overdue') or 0.0),
            'maintenance_multiplier': float(lifecycle.get('maintenance_multiplier') or 1.0),
            'maintenance_daily_cost': maintenance_daily,
            'daily_fixed_cost': daily_cost_fixed,
            'ifs_cost_per_passenger': float(avg_ifs_cost_per_pax),
            'ifs_total_expenses': float(ifs_expenses),
            'effective_fare': float(fare),
        })
        summary['total_passengers'] += aircraft_passengers
        summary['revenue'] += revenue
        summary['expenses'] += expenses
        summary['profit'] += profit

    summary['schedule'] = {
        'source': 'slots_info' if schedule.get('has_slots') else 'flights_per_day',
        'flights_per_week': int(schedule.get('flights_per_week') or 0),
        'flights_per_day_effective': float(effective_flights_per_day),
        'flights_per_day_configured': float(configured_flights_per_day),
        'capacity_per_day': float(daily_capacity),
        'demand_per_day': float(demand),
        'demand_coverage': float(demand_coverage),
        'distribution': schedule.get('flights_per_day_distribution') or {},
    }
    summary['demand_coverage'] = float(demand_coverage)
    summary['price_info'] = price_info

    return summary


def process_economy_turn_for_world(world: str):
    """Process economy for all routes in the given world and update airline balances accordingly."""
    results = {'world': world, 'routes': [], 'airlines': {}}
    try:
        world_id_for_delivery = _resolve_world_id(world) or str(world)
        world_rec_for_delivery = pocketbase_client.get_record('worlds', world_id_for_delivery)
        _activate_due_deliveries(world_id_for_delivery, _world_date_from_record(world_rec_for_delivery).isoformat())
    except Exception:
        pass

    fuel_state = _get_fuel_state(world, advance=True)
    world_year = _get_world_year(world)
    lifecycle_data = read_data()
    aircraft_state_store = lifecycle_data.setdefault('aircraft_state', {})
    lifecycle_changed = False
    aircraft_turn_updates: Dict[str, Dict[str, float]] = {}
    # fetch routes for this world
    routes = []
    try:
        resp = pocketbase_client.get_records('routes')
        routes = resp.get('items') if isinstance(resp, dict) else resp
    except Exception:
        routes = []

    world_id = _resolve_world_id(world) or str(world)

    for r in (routes or []):
        # filter by world if route stores world_id
        if r.get('world_id') and str(r.get('world_id')) != str(world_id):
            continue
        econ = _compute_route_economics(
            r,
            world,
            fuel_price_per_liter=fuel_state.get('fuel_price_per_liter'),
            world_year=world_year,
            aircraft_state_store=aircraft_state_store,
            update_aircraft_state=True,
        )
        results['routes'].append(econ)
        if (econ.get('lifecycle') or {}).get('state_updates'):
            lifecycle_changed = True
            for u in (econ.get('lifecycle') or {}).get('state_updates') or []:
                aid = str((u or {}).get('aircraft_id') or '')
                if aid:
                    aircraft_turn_updates[aid] = u
        # aggregate profit by airline (route may carry airline id)
        aid = r.get('airline_id') or r.get('airline') or r.get('owner') or r.get('airlineId')
        if not aid:
            continue
        ag = results['airlines'].setdefault(str(aid), 0.0)
        results['airlines'][str(aid)] = ag + float(econ.get('profit') or 0.0)

        # persist latest route-level economy markers for UI recalculation state
        try:
            rid = r.get('id')
            if rid:
                current_last_month = float(r.get('last_month') or 0)
                current_last_year = float(r.get('last_year') or 0)
                route_profit = float(econ.get('profit') or 0)
                patch = {
                    'profit': route_profit,
                    'last_day': route_profit,
                    'last_month': current_last_month + route_profit,
                    'last_year': current_last_year + route_profit,
                    'traffic': int(econ.get('total_passengers') or 0),
                }
                try:
                    pocketbase_client.update_record('routes', str(rid), patch)
                except Exception:
                    pass
        except Exception:
            pass

    # Ensure aging/condition progression also affects idle aircraft each turn
    try:
        fleet_filter = f'world_id = "{world_id}"'
        all_fleet = _get_items(
            pocketbase_client.get_records('aircraft_world', params={'perPage': 2000, 'filter': fleet_filter})
        )
    except Exception:
        all_fleet = []

    if all_fleet:
        for ac in all_fleet:
            aid = str(ac.get('id') or '')
            if not aid or aid in aircraft_turn_updates:
                continue
            type_rec = None
            try:
                tid = ac.get('type_id') or ac.get('modelId')
                if tid:
                    type_rec = pocketbase_client.get_record('aircraft_types', tid)
            except Exception:
                type_rec = None

            lifecycle = _compute_aircraft_lifecycle_metrics(
                ac,
                type_rec or {},
                world_year=world_year,
                aircraft_state_store=aircraft_state_store,
            )
            idle_update = _advance_aircraft_condition_for_turn(
                lifecycle,
                effective_flights_per_day=0.0,
                aircraft_state_store=aircraft_state_store,
                turn_days=1.0,
            )
            if idle_update:
                aircraft_turn_updates[aid] = idle_update
                lifecycle_changed = True

    if lifecycle_changed:
        try:
            write_data(lifecycle_data)
        except Exception:
            pass

    # Sync runtime lifecycle to aircraft_world fields: condition (0..100), age (years)
    for aid, upd in aircraft_turn_updates.items():
        try:
            patch = {
                'condition': round(float(upd.get('new_condition_pct') or 100.0), 3),
                'age': round(float(upd.get('new_age_years') or 0.0), 6),
            }
            pocketbase_client.update_record('aircraft_world', str(aid), patch)
        except Exception:
            pass

    # apply airline balance updates
    for aid, profit in results['airlines'].items():
        try:
            # fetch airline record
            ar = pocketbase_client.get_record('airlines', aid)
            bal = float(ar.get('balance') or 0)
            new_bal = bal + float(profit)
            updated = pocketbase_client.update_record('airlines', aid, {'balance': new_bal})
            results.setdefault('airline_updates', {})[aid] = {'old_balance': bal, 'delta': profit, 'new_balance': new_bal}

            # persist daily finance row (best-effort)
            try:
                wr = pocketbase_client.get_record('worlds', world_id)
                year = int((wr or {}).get('year') or datetime.datetime.utcnow().year)
                day_of_year = int((wr or {}).get('day') or datetime.datetime.utcnow().timetuple().tm_yday)
                dt = datetime.datetime(year, 1, 1) + datetime.timedelta(days=max(0, day_of_year - 1))
                income = sum(float(x.get('revenue') or 0) for x in results.get('routes', []) if str((x or {}).get('airline_id') or aid) == str(aid))
                expenses = sum(float(x.get('expenses') or 0) for x in results.get('routes', []) if str((x or {}).get('airline_id') or aid) == str(aid))
                _try_create_daily_finance({
                    'airline_id': aid,
                    'world_id': world_id,
                    'day': dt.day,
                    'month': dt.month,
                    'year': dt.year,
                    'revenue': income,
                    'income': income,
                    'expenses': expenses,
                    'profit': float(profit),
                    'balance': float(new_bal),
                })
            except Exception:
                pass
        except Exception:
            results.setdefault('airline_updates', {})[aid] = {'error': 'failed to apply balance update in PocketBase'}

    results['fuel'] = fuel_state
    results['lifecycle'] = {
        'world_year': world_year,
        'updated_aircraft': len(aircraft_turn_updates),
        'expired_aircraft': sum(int((r.get('lifecycle') or {}).get('expired_aircraft') or 0) for r in results.get('routes', [])),
        'maintenance_total': float(sum(float((r.get('lifecycle') or {}).get('maintenance_total') or 0.0) for r in results.get('routes', []))),
        'daily_cost_total': float(sum(float((r.get('lifecycle') or {}).get('daily_cost_total') or 0.0) for r in results.get('routes', []))),
    }
    return results


def _game_loop(world: str, interval_seconds: int):
    stop_event = _game_thread_stops.get(world)
    if stop_event is None:
        return
    stop_event.clear()
    while not stop_event.wait(interval_seconds):
        try:
            _advance_game_turn(world)
            process_economy_turn_for_world(world)
        except Exception:
            pass


def _advance_and_update_pb_world(collection: str, rec_id: str):
    """Advance a PB-stored world's date and update the record in PocketBase."""
    try:
        rec = pocketbase_client.get_record(collection, rec_id)
    except Exception:
        rec = None

    if not isinstance(rec, dict):
        rec = _world_record_from_local(str(rec_id))

    if not isinstance(rec, dict):
        return None

    year = int(rec.get('year') or rec.get('y') or rec.get('server_year') or 1950)
    day = int(rec.get('day') or rec.get('day_of_year') or rec.get('d') or 1)
    days_per_turn = int(rec.get('days_per_turn') or rec.get('daysPerTurn') or 1)

    try:
        dt = datetime.datetime(year, 1, 1, tzinfo=datetime.timezone.utc) + datetime.timedelta(days=day - 1)
    except Exception:
        dt = datetime.datetime(1950, 1, 1, tzinfo=datetime.timezone.utc)

    dt = dt + datetime.timedelta(days=days_per_turn)
    new_year = dt.year
    new_day = dt.timetuple().tm_yday
    now_iso = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
    date_iso = dt.strftime('%Y-%m-%d')

    update_payload = {
        'year': new_year,
        'day': new_day,
        'last_tick_at': now_iso,
    }
    try:
        update_payload['turn'] = int(rec.get('turn', 0)) + 1
    except Exception:
        pass

    try:
        updated = pocketbase_client.update_record(collection, rec_id, update_payload)
        try:
            _activate_due_deliveries(str(rec_id), date_iso)
        except Exception:
            pass
        return updated
    except Exception:
        data = read_data()
        worlds_states = data.setdefault('worlds_states', {}) if isinstance(data, dict) else {}
        state = worlds_states.get(str(rec_id)) if isinstance(worlds_states.get(str(rec_id)), dict) else {
            'id': str(rec_id),
            'name': str(rec.get('name') or rec_id),
            'created': rec.get('created'),
        }

        state['year'] = new_year
        state['day'] = new_day
        state['last_tick_at'] = now_iso
        state['days_per_turn'] = days_per_turn
        state['updated'] = int(time.time())
        state['turn'] = int(state.get('turn') or 0) + 1
        worlds_states[str(rec_id)] = state
        data['worlds_states'] = worlds_states

        worlds = data.get('worlds') if isinstance(data.get('worlds'), list) else []
        for world in worlds:
            if not isinstance(world, dict):
                continue
            if str(world.get('id') or '').strip() != str(rec_id):
                continue
            world['year'] = new_year
            world['day'] = new_day
            world['last_tick_at'] = now_iso
            break

        write_data(data)
        try:
            _activate_due_deliveries(str(rec_id), date_iso)
        except Exception:
            pass

        return {
            'id': str(rec_id),
            'year': new_year,
            'day': new_day,
            'last_tick_at': now_iso,
            'turn': state.get('turn'),
        }


def _get_reg_prefix_from_country(country: str):
    """Return a registration prefix (including trailing dash where appropriate) for a given country name or code.

    Attempts to load a comprehensive mapping from `registration_prefixes.json` in the backend folder.
    Falls back to a small built-in mapping if the file is missing or fails to load.
    """
    if not country:
        return None
    c = str(country).strip().lower()
    # try to load mapping file (cached at module level)
    try:
        global _REG_PREFIXES
        if '_REG_PREFIXES' not in globals() or not isinstance(_REG_PREFIXES, dict):
            pref_path = os.path.join(BASE_DIR, 'registration_prefixes.json')
            if os.path.exists(pref_path):
                with open(pref_path, 'r', encoding='utf-8') as f:
                    import json as _json
                    _REG_PREFIXES = _json.load(f)
            else:
                _REG_PREFIXES = {}
        # direct lookup
        if c in _REG_PREFIXES:
            return _REG_PREFIXES.get(c)
        # try common short codes (e.g., 'uk', 'us')
        if len(c) <= 3 and c in _REG_PREFIXES:
            return _REG_PREFIXES.get(c)
        # substring match: find any key that is contained in the provided country string
        for k, v in (_REG_PREFIXES.items() if isinstance(_REG_PREFIXES, dict) else []):
            try:
                if k and k in c:
                    return v
            except Exception:
                continue
    except Exception:
        pass

    # fallback small mapping
    small = {
        'united kingdom': 'G-', 'uk': 'G-', 'great britain': 'G-',
        'russia': 'RA-', 'russian federation': 'RA-', 'ru': 'RA-',
        'united states': 'N-', 'us': 'N-', 'usa': 'N-',
        'canada': 'C-',
        'germany': 'D-',
        'france': 'F-',
        'australia': 'VH-'
    }
    if c in small:
        return small[c]
    for k, v in small.items():
        if k in c:
            return v
    return None


def _generate_registration(payload_dict: dict, airline: dict = None):
    """Generate a registration string using country-based prefixes and a persistent counter per-prefix.

    Looks up the chosen hub (IATA or PB airport id) and airline to decide country -> prefix mapping.
    Persists per-prefix counters in `data.json` under `registration_counters` to ensure uniqueness.
    """
    # determine hub identifier from payload
    hub = None
    try:
        hub = payload_dict.get('hub') or payload_dict.get('home_base') or payload_dict.get('hub_iata') or payload_dict.get('headquarters') or payload_dict.get('serverId')
    except Exception:
        hub = None

    prefix = None

    # If hub looks like IATA (3 letters) try to find airport by IATA in PB
    if isinstance(hub, str) and len(hub) == 3 and hub.isalpha():
        try:
            resp = pocketbase_client.get_records('airports')
            items = resp.get('items') if isinstance(resp, dict) else resp
            for a in (items or []):
                a_iata = (a.get('iata_code') or a.get('iata') or a.get('code') or '')
                if a_iata and a_iata.upper() == hub.upper():
                    country = a.get('country') or a.get('iso_country') or a.get('country_name')
                    prefix = _get_reg_prefix_from_country(country)
                    break
        except Exception:
            prefix = None
    else:
        # Try resolving hub as PB airport id
        try:
            if hub:
                rec = pocketbase_client.get_record('airports', str(hub))
                country = rec.get('country') or rec.get('iso_country') or rec.get('country_name')
                prefix = _get_reg_prefix_from_country(country)
        except Exception:
            prefix = None

    # If not found, try airline's country/headquarters fields
    if not prefix and isinstance(airline, dict):
        try:
            country = airline.get('country') or airline.get('headquarters') or airline.get('hq_country') or (airline.get('airline') and airline.get('airline', {}).get('headquarters'))
            prefix = _get_reg_prefix_from_country(country)
        except Exception:
            prefix = None

    # fallback: use airline IATA if present as prefix
    if not prefix and isinstance(airline, dict):
        try:
            iata = airline.get('iata') or airline.get('iata_code') or (airline.get('airline') and airline.get('airline', {}).get('iata'))
            if iata:
                prefix = f"{str(iata).upper()}-"
        except Exception:
            prefix = None

    if not prefix:
        prefix = 'REG-'

    # persist and increment counter
    try:
        data = read_data()
        counters = data.setdefault('registration_counters', {})
        cnt = int(counters.get(prefix, 0)) + 1
        counters[prefix] = cnt
        write_data(data)
        # format as PREFIX + zero-padded number
        num = f"{cnt:06d}"
        # ensure prefix ends with a dash
        if not prefix.endswith('-'):
            prefix = prefix + '-'
        return f"{prefix}{num}"
    except Exception:
        return f"{prefix}{int(time.time()) % 1000000}"

    # read fields (expecting year and day (day-of-year) stored)
    year = int(rec.get('year') or rec.get('y') or rec.get('server_year') or 1950)
    day = int(rec.get('day') or rec.get('day_of_year') or rec.get('d') or 1)
    days_per_turn = int(rec.get('days_per_turn') or rec.get('daysPerTurn') or rec.get('daysPerTurn', 1))

    try:
        dt = datetime.datetime(year, 1, 1, tzinfo=datetime.timezone.utc) + datetime.timedelta(days=day-1)
    except Exception:
        dt = datetime.datetime(1950, 1, 1, tzinfo=datetime.timezone.utc)

    dt = dt + datetime.timedelta(days=days_per_turn)
    new_year = dt.year
    new_day = dt.timetuple().tm_yday
    now_iso = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())

    update_payload = {
        'year': new_year,
        'day': new_day,
        'last_tick_at': now_iso,
    }
    # increment turn if present
    try:
        cur_turn = int(rec.get('turn', 0))
        update_payload['turn'] = cur_turn + 1
    except Exception:
        pass

    # write back to PB (requires admin token)
    try:
        updated = pocketbase_client.update_record(collection, rec_id, update_payload)
        return updated
    except Exception:
        return None


def _pb_world_loop(collection: str, rec_id: str, interval_seconds: int):
    stop_event = _pb_game_thread_stops.get(rec_id)
    if stop_event is None:
        return
    stop_event.clear()
    while not stop_event.wait(interval_seconds):
        try:
            _advance_and_update_pb_world(collection, rec_id)
            process_economy_turn_for_world(rec_id)
        except Exception:
            pass


@app.post('/api/game/start')
def api_game_start(world: str, turn_minutes: int = 30, days_per_turn: int = 1):
    """Start the background game loop for a specific world.
    Example: /api/game/start?world=server-1-1950&turn_minutes=30
    """
    data = read_data()
    state = _get_world_state(data, world)
    state['tick_interval_minutes'] = int(turn_minutes)
    state['days_per_turn'] = int(days_per_turn)
    state['paused'] = False
    state['updated'] = int(time.time())
    write_data(data)

    # start per-world thread
    if world in _game_threads and _game_threads[world].is_alive():
        return {'status': 'already_running', 'world': world}

    interval = int(turn_minutes) * 60
    stop_event = threading.Event()
    _game_thread_stops[world] = stop_event
    t = threading.Thread(target=_game_loop, args=(world, interval), daemon=True)
    _game_threads[world] = t
    t.start()
    return {'status': 'started', 'world': world, 'turn_minutes': turn_minutes}


@app.post('/api/pb/game/sync')
def api_pb_game_sync(collection: str = 'worlds'):
    """Sync worlds from a PocketBase collection and start simulation threads for non-paused records.

    Requires `POCKETBASE_ADMIN_TOKEN` in backend environment to perform updates.
    """
    # require admin token for updates
    if not os.getenv('POCKETBASE_ADMIN_TOKEN'):
        raise HTTPException(status_code=403, detail='Server requires POCKETBASE_ADMIN_TOKEN to run PB-driven simulation')

    try:
        resp = pocketbase_client.get_records(collection)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f'Failed to fetch records from collection {collection}: {e}')

    items = resp.get('items') if isinstance(resp, dict) else resp
    started = []
    for it in (items or []):
        rec_id = it.get('id')
        # check paused flag (allow multiple possible field names)
        paused = it.get('paused') if 'paused' in it else it.get('is_paused') if 'is_paused' in it else False
        tick = int(it.get('tick_interval_minutes') or it.get('tick_interval') or it.get('tick_interval_minutes', 30))
        if not paused:
            # start per-record thread if not running
            if rec_id in _pb_game_threads and _pb_game_threads[rec_id].is_alive():
                started.append({'id': rec_id, 'status': 'already_running'})
                continue
            interval = int(tick) * 60
            stop_event = threading.Event()
            _pb_game_thread_stops[rec_id] = stop_event
            t = threading.Thread(target=_pb_world_loop, args=(collection, rec_id, interval), daemon=True)
            _pb_game_threads[rec_id] = t
            t.start()
            started.append({'id': rec_id, 'status': 'started', 'interval_seconds': interval})
    return {'started': started}


@app.post('/api/pb/game/stop')
def api_pb_game_stop(collection: str = 'worlds', id: Optional[str] = None):
    """Stop PB-driven simulation threads. If `id` omitted, stop all PB threads for that collection."""
    stopped = []
    if id:
        stop_event = _pb_game_thread_stops.get(id)
        if stop_event:
            stop_event.set()
            _pb_game_thread_stops.pop(id, None)
        _pb_game_threads.pop(id, None)
        stopped.append({'id': id})
        return {'stopped': stopped}

    # stop all
    for rec_id, ev in list(_pb_game_thread_stops.items()):
        try:
            ev.set()
        except Exception:
            pass
        _pb_game_thread_stops.pop(rec_id, None)
        _pb_game_threads.pop(rec_id, None)
        stopped.append({'id': rec_id})
    return {'stopped': stopped}


@app.get('/api/pb/game/state')
def api_pb_game_state(collection: str = 'worlds', id: Optional[str] = None):
    """Return PB world records (single or list) in their raw form."""
    try:
        if id:
            rec = pocketbase_client.get_record(collection, id)
            return rec
        resp = pocketbase_client.get_records(collection)
        items = resp.get('items') if isinstance(resp, dict) else resp
        return items
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get('/api/pb/worlds')
def api_pb_worlds_list():
    """Return a simplified list of world records from PocketBase for selection in registration UI."""
    try:
        resp = pocketbase_client.get_records('worlds')
        items = resp.get('items') if isinstance(resp, dict) else resp
        simplified = []
        for it in (items or []):
            simplified.append({
                'id': it.get('id'),
                'name': it.get('name'),
                'year': int(it.get('year') or 1950),
                'day': int(it.get('day') or 1),
                'tick_interval_minutes': int(it.get('tick_interval_minutes') or 30),
                'paused': bool(it.get('paused', False)),
            })
        return simplified
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get('/api/airports')
def api_airports():
    """Return airports from PocketBase (collection `airports`) or empty list on failure."""
    try:
        all_items = []
        page = 1
        per_page = 200

        while True:
            resp = pocketbase_client.get_records('airports', params={'page': page, 'perPage': per_page})
            items = resp.get('items') if isinstance(resp, dict) else resp
            if not items:
                break
            all_items.extend(items)

            if not isinstance(resp, dict):
                break

            total_pages = int(resp.get('totalPages') or 1)
            if page >= total_pages:
                break
            page += 1

        out = []
        for it in all_items:
            out.append({
                'id': it.get('id'),
                'iata_code': it.get('iata_code') or it.get('iata') or it.get('code'),
                'icao_code': it.get('icao_code') or None,
                'name': it.get('name') or it.get('title') or it.get('airport_name'),
                'lat': it.get('lat') or it.get('latitude') or None,
                'lon': it.get('lon') or it.get('longitude') or None,
                'airport_class': it.get('airport_class') or it.get('class') or '',
                'city': it.get('city') or it.get('town') or None,
                'country': it.get('country') or it.get('iso_country') or None,
                'created': it.get('created') or it.get('createdAt') or None,
                'updated': it.get('updated') or it.get('updatedAt') or None,
            })
        return out
    except Exception:
        return []


@app.post('/api/upload/airline_logo')
async def upload_airline_logo(airline_name: str = Form(...), file: UploadFile = File(...)):
    """Upload an airline logo and store it under `airline_logos` with a safe filename.

    The filename will be generated from the airline name (lowercase, spaces -> '-',
    non-alphanumerics removed) and saved as the uploaded file's extension (preserved).
    Returns the public static path for the saved logo.
    """
    try:
        name = (airline_name or '').strip().lower()
        safe = re.sub(r'[^a-z0-9\-_.]', '', name.replace(' ', '-'))
        # preserve extension from uploaded filename if present
        orig = (file.filename or '').strip()
        ext = '.png'
        if '.' in orig:
            ext = os.path.splitext(orig)[1] or '.png'
        filename = f"{safe}{ext}"
        # ensure filename not empty
        if not safe:
            filename = f"logo-{int(time.time() * 1000)}{ext}"
        dest = os.path.join(LOGO_DIR, filename)
        with open(dest, 'wb') as outf:
            shutil.copyfileobj(file.file, outf)
        public_path = f"/static/airline_logos/{quote(filename)}"
        return {'ok': True, 'path': public_path, 'filename': filename}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post('/api/upload/alliance_logo')
async def upload_alliance_logo(request: Request, alliance_id: str = Form(...), file: UploadFile = File(...)):
    try:
        current_user_id = _gateway_current_user_id(request)
        if not current_user_id:
            raise HTTPException(status_code=401, detail='Authentication required')

        existing = pocketbase_client.get_record('alliances', str(alliance_id))
        if not existing:
            raise HTTPException(status_code=404, detail='Alliance not found')

        owner_id = str(existing.get('user') or '').strip()
        staff = _normalize_relation_ids(existing.get('staff'))
        if owner_id and owner_id not in staff:
            staff.insert(0, owner_id)
        if current_user_id != owner_id and current_user_id not in staff:
            raise HTTPException(status_code=403, detail='Insufficient permissions')

        content_type = str(file.content_type or '').lower()
        if content_type and not content_type.startswith('image/'):
            raise HTTPException(status_code=400, detail='Only image files are allowed')

        raw = await file.read()
        if not raw:
            raise HTTPException(status_code=400, detail='Empty file')
        if len(raw) > 5 * 1024 * 1024:
            raise HTTPException(status_code=400, detail='Max file size is 5MB')

        orig = (file.filename or '').strip()
        ext = '.png'
        if '.' in orig:
            ext = (os.path.splitext(orig)[1] or '.png').lower()
        if ext not in ('.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg'):
            ext = '.png'

        safe_alliance = re.sub(r'[^a-zA-Z0-9\-_]', '', str(alliance_id)) or f'alliance-{int(time.time())}'
        filename = f"{safe_alliance}-{int(time.time() * 1000)}{ext}"
        dest = os.path.join(ALLIANCE_LOGO_DIR, filename)

        with open(dest, 'wb') as outf:
            outf.write(raw)

        public_path = f"/static/alliance_logos/{quote(filename)}"
        _write_alliance_settings_entry(str(alliance_id), {'logo_url': public_path})
        try:
            pocketbase_client.update_record('alliances', str(alliance_id), {'logo_url': public_path})
        except Exception:
            pass

        return {
            'ok': True,
            'alliance_id': str(alliance_id),
            'path': public_path,
            'filename': filename,
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post('/api/pb/game/advance')
def api_pb_game_advance(collection: str = 'worlds', id: str = None):
    """Manually advance one turn for a PB-stored world record."""
    if not id:
        raise HTTPException(status_code=400, detail='id required')
    try:
        updated = _advance_and_update_pb_world(collection, id)
        if updated is None:
            raise HTTPException(status_code=500, detail='Failed to advance PB world')
        # after updating PB world, run economy processing and attach results
        econ = None
        try:
            econ = process_economy_turn_for_world(id)
        except Exception:
            econ = None
        return {'status': 'advanced', 'id': id, 'updated': updated, 'economy': econ}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post('/api/game/stop')
def api_game_stop(world: str):
    """Stop the background game loop for a specific world."""
    stop_event = _game_thread_stops.get(world)
    if stop_event:
        stop_event.set()
        _game_thread_stops.pop(world, None)
    _game_threads.pop(world, None)
    try:
        world_id = _resolve_world_id(world)
        if world_id:
            pocketbase_client.update_record('worlds', str(world_id), {'paused': True})
    except Exception:
        pass
    return {'status': 'stopped', 'world': world}


@app.post('/api/game/advance')
def api_game_advance(world: str):
    """Manually advance one turn for the given world immediately (PB world)."""
    world_id = _resolve_world_id(world) or _resolve_world_id_local(world) or str(world or '').strip()
    if not world_id:
        raise HTTPException(status_code=404, detail='World not found')

    updated = None
    try:
        updated = _advance_and_update_pb_world('worlds', str(world_id))
    except Exception:
        updated = None

    if updated is None:
        # Offline/local fallback: advance world state in data.json
        log_entry = _advance_game_turn(str(world_id))
        local_world = _world_record_from_local(str(world_id))
        updated = {
            'id': str(local_world.get('id') or world_id),
            'name': local_world.get('name') or str(world_id),
            'year': int(local_world.get('year') or datetime.datetime.utcnow().year),
            'day': int(local_world.get('day') or 1),
            'turn': int(log_entry.get('turn') or 0),
        }

    try:
        econ = process_economy_turn_for_world(str(world_id))
    except Exception:
        econ = None
    return {'status': 'advanced', 'world': str(world_id), 'updated': updated, 'economy': econ}


@app.get('/api/game/state')
def api_game_state(world: Optional[str] = None):
    """Return game state for specified world (year/month/day numbers and turn info)."""
    """Return game state for specified world from PocketBase."""
    if world:
        world_id = _resolve_world_id(world)
        if not world_id:
            raise HTTPException(status_code=404, detail='World not found')
        state = pocketbase_client.get_record('worlds', str(world_id)) or {}
        return {
            'id': state.get('id') or str(world_id),
            'name': state.get('name') or str(world),
            'year': int(state.get('year', 1950)),
            'day': int(state.get('day', 1)),
            'tick_interval_minutes': int(state.get('tick_interval_minutes', state.get('turn_minutes', 30))),
            'paused': bool(state.get('paused', True)),
            'last_tick_at': state.get('last_tick_at'),
            'created': state.get('created'),
            'updated': state.get('updated'),
            'turn': int(state.get('turn', 0)),
            **_get_fuel_state(world, advance=False),
        }
    raise HTTPException(status_code=400, detail='world is required')

@app.post('/api/company')
def create_company(company: Company):
    raise HTTPException(status_code=410, detail='Legacy local company endpoint is disabled. Use PocketBase collections.')

@app.get('/api/worlds', response_model=List[World])
def list_worlds():
    # PocketBase-only source for world list.
    try:
        resp = pocketbase_client.get_records('worlds')
        items = resp.get('items') if isinstance(resp, dict) else resp
        out = []
        for it in (items or []):
            out.append({
                'name': it.get('name') or it.get('title') or it.get('server_name'),
                'players': int(it.get('players') or it.get('player_count') or 1),
                'created': it.get('created') or it.get('createdAt') or None,
            })
        return out
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'PocketBase worlds read failed: {e}')

@app.post('/api/worlds', response_model=World)
def create_world(world: World):
    try:
        created = pocketbase_client.create_record('worlds', {
            'name': world.name,
            'players': int(world.players or 1),
            'year': 1950,
            'day': 1,
            'tick_interval_minutes': 30,
            'paused': True,
        })
        return {
            'name': created.get('name') or world.name,
            'players': int(created.get('players') or world.players or 1),
            'created': created.get('created') or world.created,
        }
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'PocketBase world create failed: {e}')

@app.get('/api/worlds/{idx}', response_model=World)
def get_world(idx: int):
    try:
        resp = pocketbase_client.get_records('worlds', params={'perPage': 500})
        items = resp.get('items') if isinstance(resp, dict) else resp
        if idx < 0 or idx >= len(items or []):
            raise HTTPException(status_code=404, detail='World not found')
        selected = (items or [])[idx]
        return {
            'name': selected.get('name') or selected.get('title') or 'World',
            'players': int(selected.get('players') or selected.get('player_count') or 1),
            'created': selected.get('created') or selected.get('createdAt') or None,
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'PocketBase world read failed: {e}')


@app.get('/api/pb/health')
def pb_health():
    return pocketbase_client.health()


@app.get('/api/pb/collections/{collection}')
def pb_get_collection(collection: str):
    try:
        return pocketbase_client.get_records(collection)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get('/api/pb/collections')
def pb_list_collections():
    try:
        return pocketbase_client.list_collections()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post('/api/pb/collections/{collection}/records')
def pb_create_record(collection: str, payload: dict):
    try:
        return pocketbase_client.create_record(collection, payload)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'PocketBase create failed: {e}')


class AuthPayload(BaseModel):
    email: str
    password: str
    nickname: Optional[str] = None


class GameLoginPayload(BaseModel):
    nickname: str
    password: str


class AuthSessionPayload(BaseModel):
    token: str


class UserModel(BaseModel):
    email: str
    password: Optional[str] = None
    nickname: Optional[str] = None
    registeredDate: Optional[str] = None


class AirlineModel(BaseModel):
    id: Optional[str] = None
    serverId: str
    airline: dict
    lastPlayed: Optional[str] = None


class FullRegisterPayload(BaseModel):
    email: str
    password: str
    nickname: str
    serverId: str
    airlineName: str
    iata_code: str
    icao_code: str
    headquarters: Optional[str] = None
    logo_url: Optional[str] = None


class PurchasePayload(BaseModel):
    airlineId: str
    modelId: Optional[str] = None
    modelName: Optional[str] = None
    price: Optional[float] = None
    serverId: Optional[str] = None


class GatewayPayload(BaseModel):
    op: str
    params: Optional[dict] = None


def _get_items(resp: Any) -> List[dict]:
    if isinstance(resp, dict):
        return resp.get('items') or []
    if isinstance(resp, list):
        return resp
    return []


def _reference_airport_demand_records() -> List[dict]:
    records: List[dict] = []
    for pair in REFERENCE_DEMAND_PAIRS:
        origin = str(pair.get('origin') or '').upper().strip()
        destination = str(pair.get('destination') or '').upper().strip()
        if not origin or not destination:
            continue
        demand = float(pair.get('demand') or 0)
        reference_fare = float(pair.get('reference_fare') or 0)
        for o, d in ((origin, destination), (destination, origin)):
            records.append({
                'origin': o,
                'destination': d,
                'pair_key': f'{o}-{d}',
                'demand': demand,
                'passengers': demand,
                'reference_fare': reference_fare,
                'priority': 'high',
            })
    return records


def _seed_aircraft_types_if_needed(force: bool = False) -> int:
    try:
        existing = _get_items(pocketbase_client.get_records('aircraft_types', params={'perPage': 500}))
    except Exception:
        return 0

    existing_by_key = {
        f"{str(i.get('manufacturer') or '').strip().lower()}|{str(i.get('model') or '').strip().lower()}": i
        for i in (existing or [])
        if i.get('model') and i.get('manufacturer')
    }
    existing_keys = set(existing_by_key.keys())

    upserted = 0
    for rec in REFERENCE_AIRCRAFT_TYPES:
        rec_key = f"{str(rec.get('manufacturer') or '').strip().lower()}|{str(rec.get('model') or '').strip().lower()}"
        turnaround = int(rec.get('turnaround') or _estimate_turnaround_minutes(rec))

        if rec_key in existing_keys:
            if not force:
                # For existing records, backfill missing critical fields.
                current = existing_by_key.get(rec_key) or {}
                patch: Dict[str, Any] = {}
                for fld in (
                    'manufacturer', 'seats', 'range_km', 'cruise_speed_kts', 'fuel_burn_per_hr',
                    'base_acquisition_cost', 'production_start_year', 'production_end_year', 'lifespan_years', 'turnaround'
                ):
                    cv = current.get(fld)
                    if cv in (None, '', 0):
                        if fld == 'turnaround':
                            patch[fld] = turnaround
                        else:
                            patch[fld] = rec.get(fld)

                # Keep curated production window aligned with reference data.
                for year_fld in ('production_start_year', 'production_end_year'):
                    rec_year = rec.get(year_fld)
                    if rec_year in (None, ''):
                        continue
                    try:
                        rec_year_i = int(rec_year)
                    except Exception:
                        continue
                    try:
                        cur_year_i = int(current.get(year_fld))
                    except Exception:
                        cur_year_i = None
                    if cur_year_i != rec_year_i:
                        patch[year_fld] = rec_year_i
                if patch:
                    try:
                        pocketbase_client.update_record('aircraft_types', str(current.get('id')), patch)
                        upserted += 1
                    except Exception:
                        pass
            continue

        payload = {
            'model': rec.get('model'),
            'manufacturer': rec.get('manufacturer'),
            'seats': int(rec.get('seats') or 0),
            'range_km': float(rec.get('range_km') or 0),
            'cruise_speed_kts': float(rec.get('cruise_speed_kts') or 0),
            'fuel_burn_per_hr': float(rec.get('fuel_burn_per_hr') or 0),
            'base_acquisition_cost': float(rec.get('base_acquisition_cost') or 0),
            'production_start_year': int(rec.get('production_start_year') or 1950),
            'production_end_year': int(rec.get('production_end_year') or 2026),
            'lifespan_years': int(rec.get('lifespan_years') or DEFAULT_LIFESPAN_YEARS),
            'turnaround': turnaround,
        }
        try:
            pocketbase_client.create_record('aircraft_types', payload)
            existing_keys.add(rec_key)
            upserted += 1
        except Exception:
            try:
                pocketbase_client.create_record('aircraft_types', {
                    'model': payload.get('model'),
                    'manufacturer': payload.get('manufacturer'),
                    'seats': payload.get('seats'),
                    'range_km': payload.get('range_km'),
                    'cruise_speed_kts': payload.get('cruise_speed_kts'),
                    'fuel_burn_per_hr': payload.get('fuel_burn_per_hr'),
                    'base_acquisition_cost': payload.get('base_acquisition_cost'),
                    'production_start_year': payload.get('production_start_year'),
                    'production_end_year': payload.get('production_end_year'),
                    'turnaround': payload.get('turnaround'),
                })
                existing_keys.add(rec_key)
                upserted += 1
            except Exception:
                continue
    return upserted


def _remove_duplicate_aircraft_types() -> int:
    try:
        items = _get_items(pocketbase_client.get_records('aircraft_types', params={'perPage': 2000, 'sort': '+production_start_year,+manufacturer,+model,+created'}))
    except Exception:
        return 0

    groups: Dict[str, List[dict]] = {}
    for item in (items or []):
        manufacturer = str(item.get('manufacturer') or '').strip().lower()
        model = str(item.get('model') or '').strip().lower()
        if not manufacturer or not model:
            continue
        key = f'{manufacturer}|{model}'
        groups.setdefault(key, []).append(item)

    removed = 0
    for dup_items in groups.values():
        if len(dup_items) <= 1:
            continue

        keep = dup_items[0]
        for candidate in dup_items[1:]:
            current_score = sum(1 for fld in ('seats', 'range_km', 'cruise_speed_kts', 'fuel_burn_per_hr', 'base_acquisition_cost', 'production_start_year', 'production_end_year') if keep.get(fld) not in (None, '', 0))
            candidate_score = sum(1 for fld in ('seats', 'range_km', 'cruise_speed_kts', 'fuel_burn_per_hr', 'base_acquisition_cost', 'production_start_year', 'production_end_year') if candidate.get(fld) not in (None, '', 0))
            if candidate_score > current_score:
                keep = candidate

        for item in dup_items:
            if str(item.get('id') or '') == str(keep.get('id') or ''):
                continue
            rec_id = str(item.get('id') or '').strip()
            if not rec_id:
                continue
            try:
                pocketbase_client.delete_record('aircraft_types', rec_id)
                removed += 1
            except Exception:
                continue

    return removed


def _remove_cargo_aircraft_types() -> int:
    try:
        items = _get_items(pocketbase_client.get_records('aircraft_types', params={'perPage': 2000}))
    except Exception:
        return 0

    removed = 0
    cargo_model_markers = (
        ' freighter',
        ' cargo',
        '-f',
        'f ',
    )
    cargo_model_exact = {
        'boeing 777f',
        'airbus a330-200f',
        'airbus a350f',
    }

    for item in (items or []):
        rec_id = str(item.get('id') or '').strip()
        model_l = str(item.get('model') or '').strip().lower()
        if not rec_id or not model_l:
            continue

        should_remove = model_l in cargo_model_exact
        if not should_remove:
            padded = f' {model_l} '
            for marker in cargo_model_markers:
                if marker in padded:
                    should_remove = True
                    break

        if not should_remove:
            continue

        try:
            pocketbase_client.delete_record('aircraft_types', rec_id)
            removed += 1
        except Exception:
            continue

    return removed


def _remove_military_aircraft_types() -> int:
    try:
        items = _get_items(pocketbase_client.get_records('aircraft_types', params={'perPage': 2000}))
    except Exception:
        return 0

    removed = 0
    military_exact = {
        'antonov an-2',
        'antonov an-28',
        'antonov an-74tk-300',
    }
    military_markers = (
        'fighter', 'interceptor', 'bomber', 'gunship', 'awacs', 'airlifter', 'tanker',
    )

    for item in (items or []):
        rec_id = str(item.get('id') or '').strip()
        model_l = str(item.get('model') or '').strip().lower()
        if not rec_id or not model_l:
            continue

        should_remove = model_l in military_exact
        if not should_remove:
            should_remove = any(marker in model_l for marker in military_markers)

        if not should_remove:
            continue

        try:
            pocketbase_client.delete_record('aircraft_types', rec_id)
            removed += 1
        except Exception:
            continue

    return removed


def _seed_airport_demand_if_needed(force: bool = False) -> int:
    defaults = _reference_airport_demand_records()
    try:
        existing = _get_items(pocketbase_client.get_records('airport_demand', params={'perPage': 3000}))
    except Exception:
        return 0

    existing_keys = set()
    for it in (existing or []):
        o = str(it.get('origin') or it.get('Origin') or '').upper().strip()
        d = str(it.get('destination') or it.get('Destination') or '').upper().strip()
        key = str(it.get('pair_key') or '').strip() or (f'{o}-{d}' if o and d else '')
        if key:
            existing_keys.add(key)

    if existing_keys and not force:
        return 0

    created = 0
    for rec in defaults:
        key = str(rec.get('pair_key') or '')
        if key in existing_keys:
            continue
        try:
            pocketbase_client.create_record('airport_demand', rec)
            existing_keys.add(key)
            created += 1
        except Exception:
            try:
                pocketbase_client.create_record('airport_demand', {
                    'origin': rec.get('origin'),
                    'destination': rec.get('destination'),
                    'pair_key': rec.get('pair_key'),
                    'demand': rec.get('demand'),
                    'passengers': rec.get('passengers'),
                })
                existing_keys.add(key)
                created += 1
            except Exception:
                continue
    return created


def _get_airport_demand_items(world_id: Optional[str] = None) -> List[dict]:
    try:
        params = {'perPage': 3000}
        if world_id:
            params['filter'] = f'world_id = "{world_id}"'
        items = _get_items(pocketbase_client.get_records('airport_demand', params=params))
        if not items:
            _seed_airport_demand_if_needed(force=False)
            items = _get_items(pocketbase_client.get_records('airport_demand', params=params))
        if items:
            return items
    except Exception:
        pass
    return _reference_airport_demand_records()


def _price_sensitivity_factor(actual_fare: float, reference_fare: float) -> float:
    try:
        ref = max(1.0, float(reference_fare))
        ratio = max(0.05, float(actual_fare) / ref)
        if ratio > 1.0:
            # Expensive tickets reduce occupancy.
            penalty = 1.0 - ((ratio - 1.0) * 0.70)
            return max(0.40, min(1.0, penalty))
        # Cheaper tickets raise occupancy (cap boost to avoid explosive values).
        boost = 1.0 + ((1.0 - ratio) * 0.45)
        return max(1.0, min(1.35, boost))
    except Exception:
        return 1.0


@app.post('/api/gateway')
def api_gateway(payload: GatewayPayload, request: Request):
    """Single frontend entrypoint to reduce API surface visibility in browser network logs."""
    op = (payload.op or '').strip().lower()
    params = payload.params or {}
    try:
        if op == 'auth.login':
            return auth_login(GameLoginPayload(**params))

        if op == 'auth.session':
            return auth_session(AuthSessionPayload(**params))

        if op == 'auth.register_full':
            return register_full(FullRegisterPayload(**params))

        if op == 'availability.check':
            return availability_check(
                type=params.get('type'),
                check_type=params.get('check_type'),
                value=params.get('value') or '',
            )

        if op == 'worlds.list':
            return api_pb_worlds_list()

        if op == 'airports.list':
            return api_airports()

        if op == 'airlines.list':
            return list_airlines(user_id=params.get('user_id'))

        if op == 'airlines.create':
            return create_airline(AirlineModel(**params))

        if op == 'airlines.update':
            airline_id = params.get('airline_id')
            if not airline_id:
                raise HTTPException(status_code=400, detail='airline_id required')
            patch = dict(params)
            patch.pop('airline_id', None)
            return update_airline(airline_id=str(airline_id), payload=patch)

        if op == 'alliances.list':
            return list_alliances(world_id=params.get('world_id') or params.get('world'))

        if op == 'alliances.create':
            return create_alliance_record(payload=params, request=request)

        if op == 'alliances.update':
            alliance_id = params.get('alliance_id')
            if not alliance_id:
                raise HTTPException(status_code=400, detail='alliance_id required')
            patch = dict(params)
            patch.pop('alliance_id', None)
            return update_alliance_record(alliance_id=str(alliance_id), payload=patch, request=request)

        if op == 'alliances.delete':
            alliance_id = params.get('alliance_id')
            if not alliance_id:
                raise HTTPException(status_code=400, detail='alliance_id required')
            return delete_alliance_record(alliance_id=str(alliance_id), request=request, user_id=params.get('user_id'))

        if op == 'alliances.invite':
            alliance_id = params.get('alliance_id')
            if not alliance_id:
                raise HTTPException(status_code=400, detail='alliance_id required')
            return alliance_invite_member(alliance_id=str(alliance_id), payload=params, request=request)

        if op == 'alliances.add_member':
            alliance_id = params.get('alliance_id')
            if not alliance_id:
                raise HTTPException(status_code=400, detail='alliance_id required')
            return alliance_add_member(alliance_id=str(alliance_id), payload=params, request=request)

        if op == 'alliances.set_staff':
            alliance_id = params.get('alliance_id')
            if not alliance_id:
                raise HTTPException(status_code=400, detail='alliance_id required')
            return alliance_set_staff(alliance_id=str(alliance_id), payload=params, request=request)

        if op == 'alliances.join':
            alliance_id = params.get('alliance_id')
            if not alliance_id:
                raise HTTPException(status_code=400, detail='alliance_id required')
            return alliance_join(alliance_id=str(alliance_id), payload=params, request=request)

        if op == 'alliances.leave':
            alliance_id = params.get('alliance_id')
            if not alliance_id:
                raise HTTPException(status_code=400, detail='alliance_id required')
            return alliance_leave(alliance_id=str(alliance_id), payload=params, request=request)

        if op == 'alliances.transfer':
            alliance_id = params.get('alliance_id')
            if not alliance_id:
                raise HTTPException(status_code=400, detail='alliance_id required')
            return alliance_transfer_leadership(alliance_id=str(alliance_id), payload=params, request=request)

        if op == 'alliances.settings.get':
            alliance_id = params.get('alliance_id')
            if not alliance_id:
                raise HTTPException(status_code=400, detail='alliance_id required')
            return alliance_settings_get(alliance_id=str(alliance_id), request=request)

        if op == 'alliances.settings.set':
            alliance_id = params.get('alliance_id')
            if not alliance_id:
                raise HTTPException(status_code=400, detail='alliance_id required')
            patch = dict(params)
            patch.pop('alliance_id', None)
            return alliance_settings_set(alliance_id=str(alliance_id), payload=patch, request=request)

        if op == 'alliances.discord.resources':
            alliance_id = params.get('alliance_id')
            if not alliance_id:
                raise HTTPException(status_code=400, detail='alliance_id required')
            return alliance_discord_resources(
                alliance_id=str(alliance_id),
                request=request,
                server_id=params.get('server_id') or params.get('serverId'),
            )

        if op == 'alliances.logs.list':
            alliance_id = params.get('alliance_id')
            if not alliance_id:
                raise HTTPException(status_code=400, detail='alliance_id required')
            return alliance_logs_list(alliance_id=str(alliance_id), payload=params, request=request)

        if op == 'alliances.logs.append':
            alliance_id = params.get('alliance_id')
            if not alliance_id:
                raise HTTPException(status_code=400, detail='alliance_id required')
            patch = dict(params)
            patch.pop('alliance_id', None)
            return alliance_logs_append(alliance_id=str(alliance_id), payload=patch, request=request)

        if op == 'alliances.client_state.get':
            return alliance_client_state_get(payload=params, request=request)

        if op == 'alliances.client_state.set':
            return alliance_client_state_set(payload=params, request=request)

        if op == 'aircraft_types.list':
            return api_aircraft_types()

        if op == 'dashboard.v2':
            user_id = str(params.get('user_id') or '')
            if not user_id and params.get('airline_id'):
                try:
                    ar = pocketbase_client.get_record('airlines', str(params.get('airline_id')))
                    user_id = str(ar.get('user') or '')
                except Exception:
                    user_id = ''
            return api_dashboard_v2(
                user_id=user_id,
                world_id=params.get('world_id'),
            )

        if op == 'leaderboard.v2':
            return api_leaderboard_v2(world_id=params.get('world_id'))

        if op == 'routes.v2.list_live_map':
            return api_live_map_v2(world_id=params.get('world_id'))

        if op == 'routes.v2.list':
            airline_id = str(params.get('airline_id') or '')
            if not airline_id and params.get('user_id'):
                resolved_airline = _resolve_user_airline(str(params.get('user_id') or ''), params.get('world_id'))
                airline_id = str((resolved_airline or {}).get('id') or '')
            if not airline_id:
                raise HTTPException(status_code=400, detail='airline_id required')
            return api_routes_v2(airline_id=airline_id, world_id=params.get('world_id'))

        if op == 'routes.v2.create':
            return api_create_route_v2(payload=params)

        if op == 'routes.v2.update_slots':
            route_id = params.get('route_id')
            if not route_id:
                raise HTTPException(status_code=400, detail='route_id required')
            return api_update_route_slots_info_v2(route_id=str(route_id), payload=params)

        if op == 'fleet.v2.list':
            return api_fleet_v2(
                airline_id=str(params.get('airline_id') or ''),
                world_id=params.get('world_id'),
            )

        if op == 'aircraft.v2.delivery_queue':
            return api_aircraft_delivery_queue_v2(
                airline_id=str(params.get('airline_id') or ''),
                world_id=params.get('world_id'),
            )

        if op == 'aircraft.v2.purchase':
            return api_aircraft_purchase_v2(payload=params)

        if op == 'aircraft_configs.list':
            return api_list_aircraft_configs(
                airlineId=params.get('airlineId'),
                email=params.get('email'),
            )

        if op == 'ifs.v2.list':
            return api_ifs_services_v2(
                user_id=str(params.get('user_id') or ''),
                world_id=params.get('world_id'),
                aircraft_type=params.get('aircraft_type'),
            )

        if op == 'ifs.v2.create':
            return api_ifs_services_create_v2(payload=params)

        if op == 'ifs.v2.delete':
            record_id = params.get('record_id')
            if not record_id:
                raise HTTPException(status_code=400, detail='record_id required')
            return api_ifs_services_delete_v2(record_id=str(record_id))

        if op == 'pages.content.get':
            return api_pages_content_get()

        if op == 'pages.content.set':
            return api_pages_content_set({'pages': params.get('pages')})

        if op == 'wiki.content.get':
            return api_wiki_content_get()

        if op == 'wiki.content.set':
            return api_wiki_content_set({
                'categories': params.get('categories'),
                'articles': params.get('articles'),
            })

        if op == 'profile.get':
            return api_profile_get(request)

        if op == 'profile.update':
            return api_profile_set(params, request)

        if op == 'news.content.get':
            return api_news_content_get()

        if op == 'news.content.set':
            return api_news_content_set({'articles': params.get('articles')})

        if op == 'platform.summary.get':
            return api_platform_summary()

        if op == 'landing.content.get':
            return api_landing_content_get()

        if op == 'landing.content.set':
            return api_landing_content_set({
                'features': params.get('features'),
                'screenshots': params.get('screenshots'),
            })

        if op == 'admin.dashboard.summary':
            return api_admin_dashboard_summary()

        if op == 'admin.users.list':
            return api_admin_users_list()

        if op == 'admin.users.action':
            return api_admin_users_action({'user_id': params.get('user_id') or params.get('userId'), 'action': params.get('action')})

        if op == 'admin.worlds.list':
            return api_admin_worlds_list()

        if op == 'admin.worlds.action':
            return api_admin_worlds_action({'world_id': params.get('world_id') or params.get('worldId'), 'action': params.get('action')})

        if op == 'admin.worlds.create':
            return api_admin_worlds_create({
                'name': params.get('name'),
                'players': params.get('players'),
                'max_players': params.get('max_players') or params.get('maxPlayers'),
                'start_year': params.get('start_year') or params.get('startYear'),
                'tick_interval_minutes': params.get('tick_interval_minutes') or params.get('tickRateMinutes'),
            })

        if op == 'admin.worlds.delete':
            return api_admin_worlds_delete({'world_id': params.get('world_id') or params.get('worldId')})

        if op == 'admin.worlds.update':
            return api_admin_worlds_update({
                'world_id': params.get('world_id') or params.get('worldId'),
                'name': params.get('name'),
                'max_players': params.get('max_players') or params.get('maxPlayers'),
                'tick_interval_minutes': params.get('tick_interval_minutes') or params.get('tickRateMinutes'),
                'start_year': params.get('start_year') or params.get('startYear'),
                'economy': params.get('economy'),
                'difficulty': params.get('difficulty'),
                'status': params.get('status'),
            })

        if op == 'admin.aircraft.list':
            return api_admin_aircraft_list()

        if op == 'admin.staff.list':
            return api_admin_staff_get()

        if op == 'admin.staff.set':
            return api_admin_staff_set({'staff': params.get('staff')})

        if op == 'admin.registration.get':
            return api_admin_registration_get()

        if op == 'admin.registration.set':
            return api_admin_registration_set({
                'settings': params.get('settings'),
                'worlds': params.get('worlds'),
                'invites': params.get('invites'),
            })

        if op == 'admin.discord.get':
            return api_admin_discord_get()

        if op == 'admin.discord.set':
            return api_admin_discord_set({
                'stats': params.get('stats'),
                'botInfo': params.get('botInfo'),
                'commands': params.get('commands'),
                'logs': params.get('logs'),
            })

        if op == 'discord.link.generate':
            return api_discord_link_generate(request)

        if op == 'discord.link.status':
            return api_discord_link_status(request)

        if op == 'discord.link.disconnect':
            return api_discord_link_disconnect(request)

        if op == 'discord.link.claim':
            return api_discord_link_claim(params)

        if op == 'discord.notify.preferences.get':
            return api_discord_notify_preferences(
                discord_id=str(params.get('discord_id') or params.get('discordId') or ''),
                request=request,
            )

        if op == 'discord.notify.preferences.set':
            return api_discord_notify_preferences_set(params, request)

        if op == 'discord.notify.feed':
            return api_discord_notify_feed(
                discord_id=str(params.get('discord_id') or params.get('discordId') or ''),
                request=request,
                limit=_safe_int(params.get('limit') or 20),
                include_read=bool(params.get('include_read') if params.get('include_read') is not None else params.get('includeRead')),
            )

        if op == 'discord.notify.ack':
            return api_discord_notify_ack(params, request)

        if op == 'admin.finances.get':
            return api_admin_finances_get()

        if op == 'admin.finances.set':
            return api_admin_finances_set({
                'settings': params.get('settings'),
                'history': params.get('history'),
            })

        if op == 'admin.system.status.get':
            return api_admin_system_status_get()

        raise HTTPException(status_code=400, detail=f'Unsupported gateway operation: {op}')
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f'Gateway error for {op}: {e}')


def _resolve_world_id(world_ref: Optional[str]) -> Optional[str]:
    if not world_ref:
        return None
    try:
        direct = pocketbase_client.get_record('worlds', str(world_ref))
        if direct and direct.get('id'):
            return direct.get('id')
    except Exception:
        pass
    try:
        worlds = _get_items(pocketbase_client.get_records('worlds', params={'perPage': 200}))
        lowered = str(world_ref).lower()
        for world in worlds:
            if (
                str(world.get('id') or '').lower() == lowered
                or str(world.get('name') or '').lower() == lowered
                or str(world.get('slug') or '').lower() == lowered
                or str(world.get('serverId') or '').lower() == lowered
            ):
                return world.get('id')
        if 'test-world-1950' in lowered or lowered.startswith('test-'):
            for world in worlds:
                if 'test server' in str(world.get('name') or '').lower() or int(world.get('year') or 0) == 1950:
                    return world.get('id')
        if worlds:
            return worlds[0].get('id')
    except Exception:
        pass

    return _resolve_world_id_local(world_ref)


# --- Pricing helpers (ported from frontend RouteCreator/CargoPricingStep) ---
def calculate_flight_cost(distance: float, aircraft: Dict[str, Any]) -> Dict[str, Any]:
    # total seats
    seats = aircraft.get('seats') if aircraft else None
    if isinstance(seats, dict):
        total_seats = int(seats.get('economy', 0) + seats.get('business', 0) + seats.get('first', 0) + seats.get('premiumEconomy', 0))
    else:
        try:
            total_seats = int(seats)
        except Exception:
            total_seats = 180

    # Fuel cost (assumes aircraft.fuelConsumption is $/km)
    fuel_consumption = float(aircraft.get('fuelConsumption') or 4.5)
    fuel_cost = distance * fuel_consumption

    # Crew costs
    flight_hours = distance / 800.0 if distance > 0 else 1.0
    crew_size = 2
    hourly_rate = 150
    category = str(aircraft.get('category') or '').lower()
    if category in ('wide-body', 'long-haul'):
        crew_size = 3
        hourly_rate = 180

    cabin_crew = math.ceil(max(1, total_seats) / 50.0)
    cabin_crew_rate = 35

    crew_cost = (crew_size * hourly_rate * flight_hours) + (cabin_crew * cabin_crew_rate * flight_hours)

    # Airport fees
    landing_fee = 2500 if category in ('wide-body', 'long-haul') else 1500
    navigation_fee = distance * 0.15
    ground_handling = max(0, total_seats) * 3
    airport_fees = (landing_fee + navigation_fee + ground_handling) * 2

    # Maintenance
    maintenance_cost = distance * 0.8

    # Overhead
    overhead = (fuel_cost + crew_cost + airport_fees + maintenance_cost) * 0.15

    total_cost = fuel_cost + crew_cost + airport_fees + maintenance_cost + overhead
    cost_per_seat = (total_cost / total_seats) if total_seats > 0 else 0

    return {
        'fuelCost': fuel_cost,
        'crewCost': crew_cost,
        'airportFees': airport_fees,
        'maintenanceCost': maintenance_cost,
        'overhead': overhead,
        'totalCost': total_cost,
        'costPerSeat': cost_per_seat,
    }


def calculate_recommended_prices(distance: float, aircraft: Optional[Dict[str, Any]] = None, load_factor: float = 0.85) -> Dict[str, Any]:
    # cargo-only aircraft -> zeros for passenger prices
    if isinstance(aircraft, dict) and str(aircraft.get('aircraftType') or '').lower() == 'cargo':
        return {
            'economy': 0,
            'premiumEconomy': 0,
            'business': 0,
            'first': 0,
            'costBreakdown': {
                'fuelCost': 0,
                'crewCost': 0,
                'airportFees': 0,
                'maintenanceCost': 0,
                'overhead': 0,
                'totalCost': 0,
                'costPerSeat': 0,
            },
            'breakeven': {'economy': 0},
        }

    default_aircraft = {'fuelConsumption': 4.5, 'seats': 180, 'category': 'narrow-body'}
    selected = aircraft if isinstance(aircraft, dict) else default_aircraft

    cost_breakdown = calculate_flight_cost(distance, selected)

    seats = selected.get('seats')
    if isinstance(seats, dict):
        total_seats = int(seats.get('economy', 0) + seats.get('business', 0) + seats.get('first', 0) + seats.get('premiumEconomy', 0))
    else:
        try:
            total_seats = int(seats)
        except Exception:
            total_seats = 180

    seat_config = selected.get('seatConfiguration') or {
        'economy': math.floor(total_seats * 0.85),
        'premiumEconomy': math.floor(total_seats * 0.08),
        'business': math.floor(total_seats * 0.05),
        'firstClass': math.floor(total_seats * 0.02),
    }

    sold_seats = {
        'economy': math.floor(seat_config.get('economy', 0) * load_factor),
        'premiumEconomy': math.floor(seat_config.get('premiumEconomy', 0) * load_factor),
        'business': math.floor(seat_config.get('business', 0) * load_factor),
        'firstClass': math.floor(seat_config.get('firstClass', 0) * load_factor),
    }

    # Target revenue (25% margin)
    target_revenue = cost_breakdown.get('totalCost', 0) * 1.25

    revenue_distribution = {
        'economy': 1.0,
        'premiumEconomy': 1.8,
        'business': 3.5,
        'firstClass': 6.0,
    }

    total_weight = (
        sold_seats['economy'] * revenue_distribution['economy'] +
        sold_seats['premiumEconomy'] * revenue_distribution['premiumEconomy'] +
        sold_seats['business'] * revenue_distribution['business'] +
        sold_seats['firstClass'] * revenue_distribution['firstClass']
    )

    base_revenue_unit = (target_revenue / total_weight) if total_weight > 0 else 0

    economy = int(round(base_revenue_unit * revenue_distribution['economy']))
    premium = int(round(base_revenue_unit * revenue_distribution['premiumEconomy']))
    business = int(round(base_revenue_unit * revenue_distribution['business']))
    first = int(round(base_revenue_unit * revenue_distribution['firstClass']))

    breakeven = {
        'economy': int(round(cost_breakdown.get('costPerSeat', 0))),
        'premiumEconomy': int(round(cost_breakdown.get('costPerSeat', 0) * 1.5)),
        'business': int(round(cost_breakdown.get('costPerSeat', 0) * 2.5)),
        'first': int(round(cost_breakdown.get('costPerSeat', 0) * 4.0)),
    }

    return {
        'economy': economy,
        'premiumEconomy': premium,
        'business': business,
        'first': first,
        'costBreakdown': cost_breakdown,
        'breakeven': breakeven,
    }


def calculate_recommended_cargo_price(distance: float, aircraft: Optional[Dict[str, Any]] = None) -> float:
    base_price_per_kg = 1.5
    distance_price_per_kg = distance * 0.001
    value = base_price_per_kg + distance_price_per_kg
    return round(value, 2)


@app.post('/api/pricing/recommended')
def api_pricing_recommended(payload: Dict[str, Any]):
    try:
        distance = float(payload.get('distance') or 0)
    except Exception:
        distance = 0.0
    aircraft = payload.get('aircraft') if isinstance(payload.get('aircraft'), dict) else None
    try:
        load_factor = float(payload.get('loadFactor') or 0.85)
    except Exception:
        load_factor = 0.85

    result = calculate_recommended_prices(distance, aircraft, load_factor)
    return {'ok': True, **result}


@app.post('/api/pricing/recommended-cargo')
def api_pricing_recommended_cargo(payload: Dict[str, Any]):
    try:
        distance = float(payload.get('distance') or 0)
    except Exception:
        distance = 0.0
    aircraft = payload.get('aircraft') if isinstance(payload.get('aircraft'), dict) else None
    price = calculate_recommended_cargo_price(distance, aircraft)
    return {'ok': True, 'pricePerKg': price}




def _resolve_user_airline(user_id: str, world_id: Optional[str] = None) -> Optional[dict]:
    try:
        params = {'perPage': 200, 'filter': f'user = "{user_id}"'}
        airlines = _get_items(pocketbase_client.get_records('airlines', params=params))
        if world_id:
            for airline in airlines:
                if str(airline.get('world') or '') == str(world_id):
                    return airline
        if airlines:
            return airlines[0]
    except Exception:
        return None
    return None


def _calendar_from_world_day(year_value: int, world_day_value: int) -> dict:
    year_safe = int(year_value or 1950)
    day_safe = max(1, int(world_day_value or 1))
    dt = datetime.datetime(year_safe, 1, 1) + datetime.timedelta(days=max(0, day_safe - 1))
    return {
        'year': dt.year,
        'month': dt.month,
        'day': dt.day,
        'world_day': day_safe,
        'date_iso': dt.strftime('%Y-%m-%d'),
    }


def _color_for_airline(seed_value: str) -> str:
    palette = [
        '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
        '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B739', '#52B788',
        '#E63946', '#457B9D', '#E9C46A', '#2A9D8F', '#F4A261',
    ]
    try:
        idx = abs(hash(seed_value or 'airline')) % len(palette)
        return palette[idx]
    except Exception:
        return '#45B7D1'


def _daily_finance_collection_candidates() -> List[str]:
    return ['airline_daily_finance']


def _try_get_daily_finance(airline_id: str, world_id: Optional[str] = None) -> List[dict]:
    for collection in _daily_finance_collection_candidates():
        try:
            flt = f'airline_id = "{airline_id}"'
            if world_id:
                flt += f' && world_id = "{world_id}"'
            items = _get_items(pocketbase_client.get_records(collection, params={'perPage': 365, 'filter': flt, 'sort': '+year,+month,+day'}))
            if items:
                return items
        except Exception:
            continue
    return []


def _try_create_daily_finance(payload: dict):
    for collection in _daily_finance_collection_candidates():
        try:
            pocketbase_client.create_record(collection, payload)
            return True
        except Exception:
            continue
    return False


@app.get('/api/aircraft_types')
def api_aircraft_types():
    try:
        _seed_aircraft_types_if_needed(force=False)
        _remove_duplicate_aircraft_types()
        _remove_cargo_aircraft_types()
        _remove_military_aircraft_types()

        items = _get_items(pocketbase_client.get_records('aircraft_types', params={'perPage': 500, 'sort': '+production_start_year,+manufacturer,+model'}))
        if not items:
            _seed_aircraft_types_if_needed(force=False)
            items = _get_items(pocketbase_client.get_records('aircraft_types', params={'perPage': 500, 'sort': '+production_start_year,+manufacturer,+model'}))

        if not items:
            items = []
            for idx, rec in enumerate(REFERENCE_AIRCRAFT_TYPES):
                fallback = dict(rec)
                fallback['id'] = f'ref-aircraft-{idx + 1}'
                items.append(fallback)

        items = sorted(
            items,
            key=lambda x: (
                int(x.get('production_start_year') or 0),
                str(x.get('manufacturer') or ''),
                str(x.get('model') or ''),
            ),
        )

        deduped_items: List[dict] = []
        seen_keys: set[str] = set()
        for item in items:
            manufacturer = str(item.get('manufacturer') or '').strip().lower()
            model = str(item.get('model') or '').strip().lower()
            start_year = str(item.get('production_start_year') or '').strip()
            end_year = str(item.get('production_end_year') or '').strip()
            dedupe_key = f'{manufacturer}|{model}|{start_year}|{end_year}'
            if not manufacturer or not model:
                dedupe_key = f'{manufacturer}|{model}|{str(item.get("id") or "").strip()}'
            if dedupe_key in seen_keys:
                continue
            seen_keys.add(dedupe_key)
            deduped_items.append(item)

        items = deduped_items

        result = []
        for item in items:
            model = item.get('model') or ''
            model_slug = re.sub(r'[^a-z0-9]+', '-', str(model).lower()).strip('-')
            result.append({
                'id': item.get('id'),
                'model': model,
                'manufacturer': item.get('manufacturer'),
                'seats': item.get('seats') or 0,
                'range_km': item.get('range_km') or 0,
                'cruise_speed_kts': item.get('cruise_speed_kts') or 0,
                'fuel_burn_per_hr': item.get('fuel_burn_per_hr') or 0,
                'base_acquisition_cost': item.get('base_acquisition_cost') or 0,
                'production_start_year': item.get('production_start_year'),
                'production_end_year': item.get('production_end_year'),
                'lifespan_years': item.get('lifespan_years') or DEFAULT_LIFESPAN_YEARS,
                'turnaround': item.get('turnaround') or _estimate_turnaround_minutes(item),
                'image': f'/aircrafts/{model_slug}.jpg' if model_slug else None,
            })
        return result
    except Exception:
        # Last-resort fallback for local testing without PocketBase.
        result = []
        for idx, item in enumerate(REFERENCE_AIRCRAFT_TYPES):
            model = item.get('model') or ''
            model_slug = re.sub(r'[^a-z0-9]+', '-', str(model).lower()).strip('-')
            result.append({
                'id': f'ref-aircraft-{idx + 1}',
                'model': model,
                'manufacturer': item.get('manufacturer'),
                'seats': item.get('seats') or 0,
                'range_km': item.get('range_km') or 0,
                'cruise_speed_kts': item.get('cruise_speed_kts') or 0,
                'fuel_burn_per_hr': item.get('fuel_burn_per_hr') or 0,
                'base_acquisition_cost': item.get('base_acquisition_cost') or 0,
                'production_start_year': item.get('production_start_year'),
                'production_end_year': item.get('production_end_year'),
                'lifespan_years': item.get('lifespan_years') or DEFAULT_LIFESPAN_YEARS,
                'turnaround': item.get('turnaround') or _estimate_turnaround_minutes(item),
                'image': f'/aircrafts/{model_slug}.jpg' if model_slug else None,
            })
        return result


@app.post('/api/admin/seed_reference_data')
def api_seed_reference_data(force: bool = False):
    """Seed baseline reference data for testing: aircraft_types and airport_demand."""
    aircraft_seeded = _seed_aircraft_types_if_needed(force=force)
    demand_seeded = _seed_airport_demand_if_needed(force=force)
    return {
        'ok': True,
        'aircraft_types_seeded': int(aircraft_seeded),
        'airport_demand_seeded': int(demand_seeded),
        'aircraft_total_reference': len(REFERENCE_AIRCRAFT_TYPES),
        'airport_demand_total_reference': len(_reference_airport_demand_records()),
        'max_airlines_per_user': MAX_AIRLINES_PER_USER,
    }


@app.get('/api/admin/access-list')
def api_admin_access_list():
    """Return admin access list from PocketBase fm_users for frontend admin route guard."""

    def _truthy(value: Any) -> bool:
        if isinstance(value, bool):
            return value
        if value is None:
            return False
        text = str(value).strip().lower()
        return text in {'1', 'true', 'yes', 'y', 'on'}

    emails: set[str] = set()
    user_ids: set[str] = set()
    usernames: set[str] = set()

    try:
        users = _get_items(pocketbase_client.get_records('fm_users', params={'perPage': 1000}))
    except Exception:
        users = []

    for user in users:
        role = str(user.get('role') or '').strip().lower()
        is_admin = (
            role == 'admin'
            or _truthy(user.get('isAdmin'))
            or _truthy(user.get('is_admin'))
            or _truthy(user.get('admin'))
        )
        if not is_admin:
            continue

        uid = str(user.get('id') or '').strip()
        if uid:
            user_ids.add(uid)

        email = str(user.get('email') or '').strip().lower()
        if email:
            emails.add(email)

        username = str(user.get('username') or '').strip().lower()
        if username:
            usernames.add(username)

    return {
        'emails': sorted(emails),
        'userIds': sorted(user_ids),
        'usernames': sorted(usernames),
        'source': 'pocketbase',
    }


def _truthy_flag(value: Any) -> bool:
    if isinstance(value, bool):
        return value
    if value is None:
        return False
    text = str(value).strip().lower()
    return text in {'1', 'true', 'yes', 'y', 'on'}


def _classify_aircraft_category(record: Dict[str, Any]) -> str:
    seats = _safe_int(record.get('seats') or record.get('capacity') or 0)
    cruise = _safe_float(record.get('cruise_speed_kts') or record.get('cruise_speed') or 0)

    if cruise > 0 and cruise < 300:
        return 'turboprop'
    if seats <= 110:
        return 'regional'
    if seats <= 240:
        return 'narrow-body'
    return 'wide-body'


@app.get('/api/admin/aircraft/list')
def api_admin_aircraft_list():
    aircraft_types = []
    try:
        aircraft_types = _get_items(pocketbase_client.get_records('aircraft_types', params={'perPage': 2000}))
    except Exception:
        aircraft_types = []

    if not aircraft_types:
        aircraft_types = REFERENCE_AIRCRAFT_TYPES

    current_year = datetime.datetime.utcnow().year
    result = []

    for rec in aircraft_types:
        if not isinstance(rec, dict):
            continue

        manufacturer = str(rec.get('manufacturer') or 'Unknown')
        model = str(rec.get('model') or rec.get('name') or 'Unknown')
        first_flight = _safe_int(rec.get('first_flight_year') or rec.get('production_start_year') or rec.get('firstFlight') or 0)
        available_from = _safe_int(rec.get('production_start_year') or rec.get('available_from') or first_flight or 0)
        available_to_raw = rec.get('production_end_year')
        available_to = _safe_int(available_to_raw) if available_to_raw is not None else None

        purchase_price = _safe_float(
            rec.get('base_acquisition_cost')
            or rec.get('purchasePrice')
            or rec.get('purchase_price')
            or rec.get('price')
            or 0.0,
            0.0,
        )
        lease_cost = _safe_float(rec.get('leaseCost') or rec.get('lease_cost') or 0.0, 0.0)
        if lease_cost <= 0 and purchase_price > 0:
            lease_cost = purchase_price * 0.0032

        production_status = str(rec.get('productionStatus') or rec.get('production_status') or '').strip().lower()
        if production_status not in {'in-production', 'discontinued'}:
            if available_to is None or available_to >= current_year:
                production_status = 'in-production'
            else:
                production_status = 'discontinued'

        entry = {
            'id': str(rec.get('id') or f"{manufacturer.lower()}-{model.lower().replace(' ', '-')[:40]}"),
            'manufacturer': manufacturer,
            'model': model,
            'seats': _safe_int(rec.get('seats') or rec.get('capacity') or 0),
            'range': _safe_int(rec.get('range_km') or rec.get('range') or 0),
            'fuelConsumption': round(_safe_float(rec.get('fuel_burn_per_hr') or rec.get('fuelConsumption') or rec.get('fuel_consumption') or 0.0), 3),
            'purchasePrice': int(max(0.0, purchase_price)),
            'leaseCost': int(max(0.0, lease_cost)),
            'category': _classify_aircraft_category(rec),
            'firstFlight': first_flight,
            'availableFrom': available_from,
            'availableTo': available_to,
            'productionStatus': production_status,
        }
        result.append(entry)

    return {'ok': True, 'aircraft': result}


@app.get('/api/admin/users/list')
def api_admin_users_list():
    users = []
    airlines = []
    worlds = []
    airports = []

    try:
        users = _get_items(pocketbase_client.get_records('fm_users', params={'perPage': 5000}))
    except Exception:
        users = []

    try:
        airlines = _get_items(pocketbase_client.get_records('airlines', params={'perPage': 5000}))
    except Exception:
        airlines = []

    try:
        worlds = _get_items(pocketbase_client.get_records('worlds', params={'perPage': 1000}))
    except Exception:
        worlds = []

    try:
        airports = _get_items(pocketbase_client.get_records('airports', params={'perPage': 5000}))
    except Exception:
        airports = []

    world_by_id = {str(world.get('id')): world for world in worlds if world.get('id')}
    airport_by_id = {str(airport.get('id')): airport for airport in airports if airport.get('id')}

    airlines_by_user: Dict[str, List[dict]] = {}
    for airline in airlines:
        uid = str(airline.get('user') or '').strip()
        if not uid:
            continue
        airlines_by_user.setdefault(uid, []).append(airline)

    result = []
    for user in users:
        user_id = str(user.get('id') or '').strip()
        if not user_id:
            continue

        user_role = str(user.get('role') or '').strip().lower()
        if user_role not in {'player', 'moderator', 'admin'}:
            user_role = 'player'

        if _truthy_flag(user.get('banned')):
            status = 'banned'
        elif _truthy_flag(user.get('suspended')):
            status = 'suspended'
        else:
            status = 'active'

        user_airlines = []
        for airline in airlines_by_user.get(user_id, []):
            world_id = str(airline.get('world') or '').strip()
            world = world_by_id.get(world_id) or {}

            hub_id = str(airline.get('headquarters') or '').strip()
            hub_rec = airport_by_id.get(hub_id) or {}
            hub_code = str(hub_rec.get('iata_code') or hub_rec.get('code') or hub_rec.get('icao_code') or 'N/A')

            user_airlines.append({
                'name': str(airline.get('name') or 'Airline'),
                'icao': str(airline.get('icao_code') or airline.get('icao') or '---'),
                'hub': hub_code,
                'worldId': world_id,
                'worldName': str(world.get('name') or world_id or 'Unknown world'),
                'cash': _safe_float(airline.get('balance'), 0.0),
                'fleet': _safe_int(airline.get('fleet_count') or airline.get('aircraft_count') or 0),
                'routes': _safe_int(airline.get('routes_count') or airline.get('routes') or 0),
                'reputation': _safe_int(airline.get('reputation') or 0),
            })

        registered_dt = _parse_iso_to_datetime(user.get('created'))
        last_online_dt = _parse_iso_to_datetime(user.get('lastLogin') or user.get('last_login') or user.get('updated'))

        result.append({
            'id': user_id,
            'username': str(user.get('username') or user.get('name') or user.get('email') or f'user-{user_id[:6]}'),
            'email': str(user.get('email') or ''),
            'role': user_role,
            'status': status,
            'registeredDate': (registered_dt.strftime('%Y-%m-%d') if registered_dt else ''),
            'lastOnline': (last_online_dt.strftime('%Y-%m-%d %H:%M') if last_online_dt else 'Unknown'),
            'totalPlaytime': str(user.get('total_playtime') or user.get('playtime') or '0h'),
            'airlines': user_airlines,
            'warnings': _safe_int(user.get('warnings') or user.get('warn_count') or 0),
            'isPremium': _truthy_flag(user.get('premium') or user.get('is_premium') or user.get('pro')),
            'discordId': str(user.get('discord_id') or user.get('discord') or '') or None,
        })

    return {'ok': True, 'users': result}


@app.post('/api/admin/users/action')
def api_admin_users_action(payload: Dict[str, Any]):
    user_id = str(payload.get('user_id') or payload.get('userId') or '').strip()
    action = str(payload.get('action') or '').strip().lower()

    if not user_id:
        raise HTTPException(status_code=400, detail='user_id is required')
    if action not in {'ban', 'unban', 'warn', 'activate', 'suspend'}:
        raise HTTPException(status_code=400, detail='unsupported action')

    try:
        user = pocketbase_client.get_record('fm_users', user_id)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'user load failed: {e}')

    warnings = _safe_int(user.get('warnings') or user.get('warn_count') or 0)
    patch: Dict[str, Any] = {}

    if action == 'ban':
        patch['banned'] = True
        patch['suspended'] = False
    elif action == 'unban':
        patch['banned'] = False
        patch['suspended'] = False
        patch['warnings'] = 0
    elif action == 'warn':
        patch['warnings'] = warnings + 1
    elif action == 'suspend':
        patch['suspended'] = True
        patch['banned'] = False
    elif action == 'activate':
        patch['suspended'] = False
        patch['banned'] = False

    try:
        updated = pocketbase_client.update_record('fm_users', user_id, patch)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'user update failed: {e}')

    return {
        'ok': True,
        'action': action,
        'user': {
            'id': str(updated.get('id') or user_id),
            'banned': _truthy_flag(updated.get('banned')),
            'suspended': _truthy_flag(updated.get('suspended')),
            'warnings': _safe_int(updated.get('warnings') or updated.get('warn_count') or patch.get('warnings') or 0),
        },
    }


@app.get('/api/admin/worlds/list')
def api_admin_worlds_list():
    worlds = []
    airlines = []
    routes = []

    try:
        worlds = _get_items(pocketbase_client.get_records('worlds', params={'perPage': 1000}))
    except Exception:
        worlds = []

    try:
        airlines = _get_items(pocketbase_client.get_records('airlines', params={'perPage': 5000}))
    except Exception:
        airlines = []

    try:
        routes = _get_items(pocketbase_client.get_records('routes', params={'perPage': 5000}))
    except Exception:
        routes = []

    airlines_by_world: Dict[str, List[dict]] = {}
    for airline in airlines:
        wid = str(airline.get('world') or '').strip()
        if wid:
            airlines_by_world.setdefault(wid, []).append(airline)

    routes_by_world: Dict[str, List[dict]] = {}
    for route in routes:
        wid = str(route.get('world_id') or route.get('world') or '').strip()
        if wid:
            routes_by_world.setdefault(wid, []).append(route)

    result = []
    for world in worlds:
        wid = str(world.get('id') or '').strip()
        if not wid:
            continue

        world_airlines = airlines_by_world.get(wid, [])
        world_routes = routes_by_world.get(wid, [])
        players = _safe_int(world.get('players') or world.get('player_count') or 0)
        paused = _truthy_flag(world.get('paused'))
        offline = _truthy_flag(world.get('offline') or world.get('disabled'))

        if offline:
            status = 'offline'
        elif paused:
            status = 'maintenance'
        else:
            status = 'online'

        max_players = _safe_int(world.get('max_players') or world.get('maxPlayers') or 2000)
        if max_players <= 0:
            max_players = 2000

        total_revenue = 0.0
        reputation_sum = 0.0
        reputation_count = 0
        for airline in world_airlines:
            total_revenue += _safe_float(airline.get('balance') or airline.get('net_worth') or 0.0)
            rep = _safe_float(airline.get('reputation'), -1)
            if rep >= 0:
                reputation_sum += rep
                reputation_count += 1

        created_dt = _parse_iso_to_datetime(world.get('created'))
        available_from_dt = _parse_iso_to_datetime(world.get('available_from') or world.get('starts_at') or world.get('created'))
        available_to_dt = _parse_iso_to_datetime(world.get('available_to') or world.get('ends_at'))

        tick_minutes = _safe_int(world.get('tick_interval_minutes') or world.get('tick_interval') or 30)
        if tick_minutes <= 0:
            tick_minutes = 30

        result.append({
            'id': wid,
            'name': str(world.get('name') or world.get('title') or f'World {wid[:6]}'),
            'region': _guess_region_label(world.get('name') or world.get('slug') or world.get('serverId') or ''),
            'status': status,
            'players': players,
            'maxPlayers': max_players,
            'airlines': len(world_airlines),
            'totalFlights': len(world_routes),
            'uptime': str(world.get('uptime') or ('99.90%' if status == 'online' else '0%')),
            'cpu': _safe_int(world.get('cpu_usage') or world.get('cpu') or (45 if status == 'online' else 0)),
            'memory': _safe_int(world.get('memory_usage') or world.get('memory') or (60 if status == 'online' else 0)),
            'difficulty': str(world.get('difficulty') or 'Medium'),
            'tickRate': f'{tick_minutes} min',
            'currentTurn': _safe_int(world.get('turn') or 0),
            'startYear': _safe_int(world.get('start_year') or world.get('year') or 1950),
            'currentYear': _safe_int(world.get('year') or 1950),
            'economy': str(world.get('economy') or world.get('economy_state') or 'Stable'),
            'totalRevenue': total_revenue,
            'avgReputation': (_safe_int(reputation_sum / reputation_count) if reputation_count > 0 else 0),
            'createdDate': created_dt.strftime('%Y-%m-%d') if created_dt else '',
            'availableFrom': available_from_dt.strftime('%Y-%m-%d') if available_from_dt else '',
            'availableTo': available_to_dt.strftime('%Y-%m-%d') if available_to_dt else '',
            'version': str(world.get('version') or '0.1-alpha'),
        })

    return {'ok': True, 'worlds': result}


@app.post('/api/admin/worlds/action')
def api_admin_worlds_action(payload: Dict[str, Any]):
    world_id = str(payload.get('world_id') or payload.get('worldId') or '').strip()
    action = str(payload.get('action') or '').strip().lower()

    if not world_id:
        raise HTTPException(status_code=400, detail='world_id is required')
    if action not in {'start', 'stop', 'restart', 'advance'}:
        raise HTTPException(status_code=400, detail='unsupported action')

    if action == 'start':
        started = api_game_start(world=world_id, turn_minutes=30, days_per_turn=1)
        return {'ok': True, 'action': action, 'world_id': world_id, 'result': started}

    if action == 'stop':
        stopped = api_game_stop(world=world_id)
        return {'ok': True, 'action': action, 'world_id': world_id, 'result': stopped}

    if action == 'restart':
        api_game_stop(world=world_id)
        restarted = api_game_start(world=world_id, turn_minutes=30, days_per_turn=1)
        return {'ok': True, 'action': action, 'world_id': world_id, 'result': restarted}

    advanced = api_game_advance(world=world_id)
    return {'ok': True, 'action': action, 'world_id': world_id, 'result': advanced}


@app.post('/api/admin/worlds/create')
def api_admin_worlds_create(payload: Dict[str, Any]):
    name = str(payload.get('name') or '').strip()
    if not name:
        raise HTTPException(status_code=400, detail='name is required')

    players = _safe_int(payload.get('players') or 0)
    if players < 0:
        players = 0

    max_players = _safe_int(payload.get('max_players') or payload.get('maxPlayers') or 2000)
    if max_players <= 0:
        max_players = 2000

    start_year = _safe_int(payload.get('start_year') or payload.get('startYear') or 1950)
    if start_year <= 0:
        start_year = 1950

    tick_interval_minutes = _safe_int(payload.get('tick_interval_minutes') or payload.get('tickRateMinutes') or 30)
    if tick_interval_minutes <= 0:
        tick_interval_minutes = 30

    pb_payload = {
        'name': name,
        'players': players,
        'max_players': max_players,
        'year': start_year,
        'start_year': start_year,
        'turn': 0,
        'day': 1,
        'tick_interval_minutes': tick_interval_minutes,
        'paused': True,
    }

    try:
        created = pocketbase_client.create_record('worlds', pb_payload)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'world create failed: {e}')

    return {
        'ok': True,
        'world': {
            'id': str(created.get('id') or ''),
            'name': str(created.get('name') or name),
            'players': _safe_int(created.get('players') or players),
            'maxPlayers': _safe_int(created.get('max_players') or max_players),
            'status': 'maintenance' if _truthy_flag(created.get('paused')) else 'online',
            'createdDate': (_parse_iso_to_datetime(created.get('created')).strftime('%Y-%m-%d') if _parse_iso_to_datetime(created.get('created')) else ''),
        },
    }


@app.post('/api/admin/worlds/delete')
def api_admin_worlds_delete(payload: Dict[str, Any]):
    world_id = str(payload.get('world_id') or payload.get('worldId') or '').strip()
    if not world_id:
        raise HTTPException(status_code=400, detail='world_id is required')

    world_filter = world_id.replace('"', '\\"')

    def _collect_ids(collection: str, flt: str) -> List[str]:
        try:
            records = _get_items(
                pocketbase_client.get_records(
                    collection,
                    params={'perPage': 5000, 'filter': flt},
                )
            )
            return [str(r.get('id')) for r in records if r.get('id')]
        except Exception:
            return []

    def _delete_many(collection: str, ids: List[str]) -> int:
        deleted = 0
        for record_id in ids:
            try:
                pocketbase_client.delete_record(collection, record_id)
                deleted += 1
            except Exception:
                continue
        return deleted

    try:
        try:
            api_game_stop(world=world_id)
        except Exception:
            pass

        deleted_counts: Dict[str, int] = {}

        ifs_ids = _collect_ids('ifs_services', f'world = "{world_filter}"')
        if ifs_ids:
            deleted_counts['ifs_services'] = _delete_many('ifs_services', ifs_ids)

        route_ids = _collect_ids('routes', f'world_id = "{world_filter}"')
        if route_ids:
            deleted_counts['routes'] = _delete_many('routes', route_ids)

        fleet_ids = _collect_ids('aircraft_world', f'world_id = "{world_filter}"')
        if fleet_ids:
            deleted_counts['aircraft_world'] = _delete_many('aircraft_world', fleet_ids)

        demand_ids = _collect_ids('airport_demand', f'world_id = "{world_filter}"')
        if demand_ids:
            deleted_counts['airport_demand'] = _delete_many('airport_demand', demand_ids)

        notification_ids = _collect_ids('notifications', f'world_id = "{world_filter}"')
        if notification_ids:
            deleted_counts['notifications'] = _delete_many('notifications', notification_ids)

        finance_ids = _collect_ids('daily_finance', f'world_id = "{world_filter}"')
        if finance_ids:
            deleted_counts['daily_finance'] = _delete_many('daily_finance', finance_ids)

        airline_ids = _collect_ids('airlines', f'world = "{world_filter}"')
        if airline_ids:
            deleted_counts['airlines'] = _delete_many('airlines', airline_ids)

        pocketbase_client.delete_record('worlds', world_id)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'world delete failed: {e}')

    return {'ok': True, 'world_id': world_id, 'deleted': deleted_counts}


@app.post('/api/admin/worlds/update')
def api_admin_worlds_update(payload: Dict[str, Any]):
    world_id = str(payload.get('world_id') or payload.get('worldId') or '').strip()
    if not world_id:
        raise HTTPException(status_code=400, detail='world_id is required')

    patch: Dict[str, Any] = {}

    if payload.get('name') is not None:
        name = str(payload.get('name') or '').strip()
        if not name:
            raise HTTPException(status_code=400, detail='name cannot be empty')
        patch['name'] = name

    if payload.get('max_players') is not None or payload.get('maxPlayers') is not None:
        max_players = _safe_int(payload.get('max_players') or payload.get('maxPlayers') or 0)
        if max_players <= 0:
            raise HTTPException(status_code=400, detail='max_players must be > 0')
        patch['max_players'] = max_players

    if payload.get('tick_interval_minutes') is not None or payload.get('tickRateMinutes') is not None:
        tick_minutes = _safe_int(payload.get('tick_interval_minutes') or payload.get('tickRateMinutes') or 0)
        if tick_minutes <= 0:
            raise HTTPException(status_code=400, detail='tick_interval_minutes must be > 0')
        patch['tick_interval_minutes'] = tick_minutes

    if payload.get('start_year') is not None or payload.get('startYear') is not None:
        start_year = _safe_int(payload.get('start_year') or payload.get('startYear') or 0)
        if start_year <= 0:
            raise HTTPException(status_code=400, detail='start_year must be > 0')
        patch['start_year'] = start_year

    if payload.get('economy') is not None:
        patch['economy'] = str(payload.get('economy') or 'Stable')

    if payload.get('difficulty') is not None:
        patch['difficulty'] = str(payload.get('difficulty') or 'Medium')

    if payload.get('status') is not None:
        status = str(payload.get('status') or '').strip().lower()
        if status not in {'online', 'maintenance', 'offline'}:
            raise HTTPException(status_code=400, detail='status must be online|maintenance|offline')
        if status == 'online':
            patch['paused'] = False
            patch['disabled'] = False
            patch['offline'] = False
        elif status == 'maintenance':
            patch['paused'] = True
            patch['disabled'] = False
            patch['offline'] = False
        else:
            patch['paused'] = True
            patch['disabled'] = True
            patch['offline'] = True

    if not patch:
        raise HTTPException(status_code=400, detail='no fields to update')

    try:
        updated = pocketbase_client.update_record('worlds', world_id, patch)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'world update failed: {e}')

    return {
        'ok': True,
        'world': {
            'id': str(updated.get('id') or world_id),
            'name': str(updated.get('name') or ''),
            'maxPlayers': _safe_int(updated.get('max_players') or patch.get('max_players') or 0),
            'tickRateMinutes': _safe_int(updated.get('tick_interval_minutes') or patch.get('tick_interval_minutes') or 0),
        },
    }


@app.get('/api/v2/dashboard')
def api_dashboard_v2(user_id: str, world_id: Optional[str] = None):
    try:
        resolved_world = _resolve_world_id(world_id) if world_id else None
        airline = _resolve_user_airline(user_id, resolved_world)
        if not airline:
            return {
                'world': None,
                'airline': None,
                'stats': {'cash': 0, 'dailyProfit': 0, 'dailyExpenses': 0, 'fleetCount': 0, 'routesCount': 0},
                'earnings': [],
                'topRoutes': {'profitable': [], 'loss': []},
                'topAircraft': {'profitable': [], 'loss': []},
            }

        world_record = None
        try:
            world_record = pocketbase_client.get_record('worlds', airline.get('world'))
        except Exception:
            world_record = None

        routes = _get_items(pocketbase_client.get_records('routes', params={'perPage': 500, 'filter': f'airline_id = "{airline.get("id")}"'}))
        fleet = _get_items(pocketbase_client.get_records('aircraft_world', params={'perPage': 500, 'filter': f'airline_id = "{airline.get("id")}"'}))
        types = _get_items(pocketbase_client.get_records('aircraft_types', params={'perPage': 500}))
        types_map = {t.get('id'): t for t in types}

        route_stats = []
        aircraft_count_by_route: Dict[str, int] = {}
        for aircraft in fleet:
            rid = str(aircraft.get('route') or aircraft.get('current_route') or '').strip()
            if rid:
                aircraft_count_by_route[rid] = aircraft_count_by_route.get(rid, 0) + 1

        fuel_state = _get_fuel_state((world_record or {}).get('id') or airline.get('world'), advance=False)
        world_year = int((world_record or {}).get('year') or 1950)
        for route in routes:
            econ = _compute_route_economics(
                route,
                world=(world_record or {}).get('id') or airline.get('world'),
                fuel_price_per_liter=float(fuel_state.get('fuel_price_per_liter') or DEFAULT_FUEL_PRICE_PER_LITER),
                world_year=world_year,
                aircraft_state_store=None,
                update_aircraft_state=False,
            )
            route_stats.append({
                'id': route.get('id'),
                'origin': route.get('origin'),
                'destination': route.get('destination'),
                'income': float(econ.get('revenue') or 0),
                'expenses': float(econ.get('expenses') or 0),
                'profit': float(econ.get('profit') or 0),
                'passengers': int(econ.get('total_passengers') or 0),
                'demand_coverage': float(econ.get('demand_coverage') or 0),
                'aircraft_count': int(aircraft_count_by_route.get(str(route.get('id')), 0)),
            })

        aircraft_stats_map: Dict[str, dict] = {}
        for aircraft in fleet:
            route_id = aircraft.get('route')
            route_contrib = next((r for r in route_stats if str(r.get('id')) == str(route_id)), None)
            type_id = aircraft.get('type_id')
            type_rec = types_map.get(type_id, {})
            per_aircraft_profit = float(route_contrib.get('profit') if route_contrib else 0)
            per_aircraft_income = float(route_contrib.get('income') if route_contrib else 0)
            per_aircraft_expenses = float(route_contrib.get('expenses') if route_contrib else 0)
            aircraft_stats_map[str(aircraft.get('id'))] = {
                'id': aircraft.get('id'),
                'model': type_rec.get('model') or 'Unknown',
                'registration': aircraft.get('registration') or 'N/A',
                'profit': per_aircraft_profit,
                'income': per_aircraft_income,
                'expenses': per_aircraft_expenses,
                'flights': int((next((r for r in routes if str(r.get('id')) == str(route_id)), {}) or {}).get('flights_per_day') or 0),
                'status': aircraft.get('status'),
            }

        daily_finance = _try_get_daily_finance(airline.get('id'), airline.get('world'))
        earnings = []
        for row in daily_finance:
            d = int(row.get('day') or 1)
            m = int(row.get('month') or 1)
            y = int(row.get('year') or 1950)
            earnings.append({
                'label': f'{d:02d}.{m:02d}.{y}',
                'day': d,
                'month': m,
                'year': y,
                'income': float(row.get('revenue') or row.get('income') or 0),
                'expenses': float(row.get('expenses') or 0),
                'profit': float(row.get('profit') or 0),
            })

        if not earnings:
            total_income = sum(float(r.get('income') or 0) for r in route_stats)
            total_expenses = sum(float(r.get('expenses') or 0) for r in route_stats)
            world_day = int((world_record or {}).get('day') or 1)
            world_year = int((world_record or {}).get('year') or 1950)
            dt = datetime.datetime(world_year, 1, 1) + datetime.timedelta(days=max(0, world_day - 1))
            earnings = [{
                'label': f'{dt.day:02d}.{dt.month:02d}.{dt.year}',
                'day': dt.day,
                'month': dt.month,
                'year': dt.year,
                'income': total_income,
                'expenses': total_expenses,
                'profit': total_income - total_expenses,
            }]

        top_routes_profit = sorted(route_stats, key=lambda x: x.get('profit', 0), reverse=True)[:5]
        top_routes_loss = sorted(route_stats, key=lambda x: x.get('profit', 0))[:5]
        aircraft_stats = list(aircraft_stats_map.values())
        top_aircraft_profit = sorted(aircraft_stats, key=lambda x: x.get('profit', 0), reverse=True)[:5]
        top_aircraft_loss = sorted(aircraft_stats, key=lambda x: x.get('profit', 0))[:5]

        latest = earnings[-1] if earnings else {'income': 0, 'expenses': 0, 'profit': 0}
        passengers_today = int(sum(int(r.get('passengers') or 0) for r in route_stats))
        world_calendar = _calendar_from_world_day(
            int((world_record or {}).get('year') or 1950),
            int((world_record or {}).get('day') or 1),
        )
        tick_interval_minutes = int((world_record or {}).get('tick_interval_minutes') or 30)
        if tick_interval_minutes <= 0:
            tick_interval_minutes = 30

        last_tick_at_raw = (world_record or {}).get('last_tick_at')
        now_utc = datetime.datetime.utcnow().replace(microsecond=0)
        server_now_utc = f"{now_utc.isoformat()}Z"

        last_tick_dt = None
        if isinstance(last_tick_at_raw, str) and last_tick_at_raw.strip():
            try:
                normalized = last_tick_at_raw.strip()
                if normalized.endswith('Z'):
                    normalized = normalized[:-1] + '+00:00'
                parsed = datetime.datetime.fromisoformat(normalized)
                if parsed.tzinfo is not None:
                    parsed = parsed.astimezone(datetime.timezone.utc).replace(tzinfo=None)
                last_tick_dt = parsed
            except Exception:
                last_tick_dt = None

        if last_tick_dt is None:
            last_tick_dt = now_utc

        interval_seconds = max(60, int(tick_interval_minutes) * 60)
        elapsed_seconds = max(0.0, (now_utc - last_tick_dt).total_seconds())
        elapsed_mod = elapsed_seconds % interval_seconds
        seconds_to_next_tick = int(interval_seconds - elapsed_mod) if elapsed_mod > 0 else interval_seconds

        return {
            'world': {
                'id': (world_record or {}).get('id') or airline.get('world'),
                'name': (world_record or {}).get('name') or 'World',
                'year': world_calendar.get('year'),
                'month': world_calendar.get('month'),
                'day': world_calendar.get('day'),
                'world_day': world_calendar.get('world_day'),
                'date_iso': world_calendar.get('date_iso'),
                'tick_interval_minutes': tick_interval_minutes,
                'last_tick_at': last_tick_at_raw,
                'server_now_utc': server_now_utc,
                'seconds_to_next_tick': seconds_to_next_tick,
                'fuel_index': fuel_state.get('fuel_index'),
                'fuel_index_change_pct': fuel_state.get('fuel_index_change_pct'),
                'fuel_price_per_liter': fuel_state.get('fuel_price_per_liter'),
            },
            'airline': {
                'id': airline.get('id'),
                'name': airline.get('name'),
                'balance': float(airline.get('balance') or 0),
                'iata_code': airline.get('iata_code'),
                'icao_code': airline.get('icao_code'),
                'headquarters': airline.get('headquarters'),
            },
            'stats': {
                'cash': float(airline.get('balance') or 0),
                'dailyProfit': float(latest.get('profit') or 0),
                'dailyExpenses': float(latest.get('expenses') or 0),
                'fleetCount': len(fleet),
                'routesCount': len(routes),
                'dailyIncome': float(latest.get('income') or 0),
                'passengers': passengers_today,
            },
            'earnings': earnings,
            'topRoutes': {'profitable': top_routes_profit, 'loss': top_routes_loss},
            'topAircraft': {'profitable': top_aircraft_profit, 'loss': top_aircraft_loss},
            'routeStats': route_stats,
            'routes': routes,
            'fleet': fleet,
        }
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Failed to build dashboard: {e}')


@app.get('/api/v2/leaderboard')
def api_leaderboard_v2(world_id: Optional[str] = None):
    try:
        resolved_world = _resolve_world_id(world_id) if world_id else None

        airlines_filter = f'world = "{resolved_world}"' if resolved_world else ''
        routes_filter = f'world_id = "{resolved_world}"' if resolved_world else ''
        fleet_filter = f'world_id = "{resolved_world}"' if resolved_world else ''

        airlines = _get_items(pocketbase_client.get_records('airlines', params={'perPage': 1000, 'filter': airlines_filter}))
        routes = _get_items(pocketbase_client.get_records('routes', params={'perPage': 2000, 'filter': routes_filter}))
        fleet = _get_items(pocketbase_client.get_records('aircraft_world', params={'perPage': 2000, 'filter': fleet_filter}))

        route_count_by_airline: Dict[str, int] = {}
        for route in routes:
            airline_ref = str(route.get('airline_id') or route.get('airline') or '').strip()
            if not airline_ref:
                continue
            route_count_by_airline[airline_ref] = route_count_by_airline.get(airline_ref, 0) + 1

        fleet_count_by_airline: Dict[str, int] = {}
        for aircraft in fleet:
            airline_ref = str(aircraft.get('airline_id') or aircraft.get('airline') or '').strip()
            if not airline_ref:
                continue
            fleet_count_by_airline[airline_ref] = fleet_count_by_airline.get(airline_ref, 0) + 1

        latest_finance_by_airline: Dict[str, dict] = {}
        for collection in _daily_finance_collection_candidates():
            try:
                finance_filter = f'world_id = "{resolved_world}"' if resolved_world else ''
                rows = _get_items(
                    pocketbase_client.get_records(
                        collection,
                        params={
                            'perPage': 3000,
                            'filter': finance_filter,
                            'sort': '+airline_id,+year,+month,+day',
                        },
                    )
                )
                for row in rows:
                    airline_ref = str(row.get('airline_id') or '').strip()
                    if not airline_ref:
                        continue
                    latest_finance_by_airline[airline_ref] = row
                if rows:
                    break
            except Exception:
                continue

        airport_cache: Dict[str, dict] = {}

        def _resolve_hq_iata(raw_hq: any) -> str:
            if not raw_hq:
                return 'N/A'
            if isinstance(raw_hq, dict):
                return str(raw_hq.get('iata_code') or raw_hq.get('iata') or raw_hq.get('code') or raw_hq.get('id') or 'N/A').upper()
            raw_str = str(raw_hq).strip()
            if len(raw_str) == 3 and raw_str.isalpha():
                return raw_str.upper()
            if raw_str in airport_cache:
                rec = airport_cache[raw_str]
                return str(rec.get('iata_code') or rec.get('iata') or rec.get('code') or rec.get('id') or 'N/A').upper()
            try:
                rec = pocketbase_client.get_record('airports', raw_str)
                airport_cache[raw_str] = rec or {}
                return str((rec or {}).get('iata_code') or (rec or {}).get('iata') or (rec or {}).get('code') or (rec or {}).get('id') or 'N/A').upper()
            except Exception:
                return 'N/A'

        entries = []
        for airline in airlines:
            airline_id = str(airline.get('id') or '')
            if not airline_id:
                continue

            finance_row = latest_finance_by_airline.get(airline_id) or {}
            daily_income = float(finance_row.get('revenue') or finance_row.get('income') or 0)
            daily_expenses = float(finance_row.get('expenses') or 0)
            daily_profit = float(finance_row.get('profit') or (daily_income - daily_expenses))
            balance = float(airline.get('balance') or 0)
            founded_raw = str(airline.get('created') or airline.get('createdAt') or '')
            founded_year = founded_raw[:4] if len(founded_raw) >= 4 and founded_raw[:4].isdigit() else ''
            world_ref = str(airline.get('world') or resolved_world or '')

            entries.append({
                'airlineId': airline_id,
                'airlineName': str(airline.get('name') or 'Unknown Airline'),
                'iataCode': str(airline.get('iata_code') or airline.get('iata') or ''),
                'icaoCode': str(airline.get('icao_code') or airline.get('icao') or ''),
                'logo': airline.get('logo_url') or '✈️',
                'hq': _resolve_hq_iata(airline.get('headquarters')),
                'netWorth': balance,
                'cash': balance,
                'dailyRevenue': daily_income,
                'dailyProfit': daily_profit,
                'fleet': int(fleet_count_by_airline.get(airline_id, 0)),
                'routes': int(route_count_by_airline.get(airline_id, 0)),
                'passengers': int(finance_row.get('passengers') or 0),
                'reputation': float(airline.get('reputation') or 50),
                'founded': founded_year,
                'serverId': world_ref,
            })

        def _rank(items: List[dict], key_name: str, top_n: int = 100) -> List[dict]:
            sorted_items = sorted(items, key=lambda x: float(x.get(key_name) or 0), reverse=True)
            ranked = []
            for idx, item in enumerate(sorted_items[:top_n]):
                next_item = dict(item)
                next_item['rank'] = idx + 1
                next_item['previousRank'] = idx + 1
                ranked.append(next_item)
            return ranked

        return {
            'updatedAt': datetime.datetime.utcnow().isoformat() + 'Z',
            'worldId': resolved_world,
            'networth': _rank(entries, 'netWorth'),
            'revenue': _rank(entries, 'dailyRevenue'),
            'fleet': _rank(entries, 'fleet'),
            'reputation': _rank(entries, 'reputation'),
        }
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Failed to build leaderboard: {e}')


@app.get('/api/v2/routes')
def api_routes_v2(airline_id: str, world_id: Optional[str] = None):
    try:
        flt = f'airline_id = "{airline_id}"'
        resolved_world = None
        if world_id:
            resolved_world = _resolve_world_id(world_id) or world_id
            flt += f' && world_id = "{resolved_world}"'

        items = _get_items(pocketbase_client.get_records('routes', params={'perPage': 500, 'filter': flt}))
        if not items:
            return []

        fleet_filter = f'airline_id = "{airline_id}"'
        if resolved_world:
            fleet_filter += f' && world_id = "{resolved_world}"'
        fleet = _get_items(pocketbase_client.get_records('aircraft_world', params={'perPage': 2000, 'filter': fleet_filter}))

        type_ids = {str(ac.get('type_id') or ac.get('modelId') or '') for ac in (fleet or []) if ac.get('type_id') or ac.get('modelId')}
        type_by_id: Dict[str, dict] = {}
        for type_id in type_ids:
            if not type_id:
                continue
            try:
                type_by_id[type_id] = pocketbase_client.get_record('aircraft_types', type_id) or {}
            except Exception:
                type_by_id[type_id] = {}

        config_ids = {
            str(ac.get('configId') or ac.get('config_id') or ac.get('aircraft_config_id') or ac.get('seat_config_id') or '')
            for ac in (fleet or [])
            if ac.get('configId') or ac.get('config_id') or ac.get('aircraft_config_id') or ac.get('seat_config_id')
        }
        config_by_id: Dict[str, dict] = {}
        for cfg_id in config_ids:
            if not cfg_id:
                continue
            try:
                config_by_id[cfg_id] = pocketbase_client.get_record('aircraft_configs', cfg_id) or {}
            except Exception:
                config_by_id[cfg_id] = {}

        route_aircraft_map: Dict[str, List[dict]] = {}
        for ac in (fleet or []):
            route_ref = str(ac.get('route') or ac.get('current_route') or '')
            if not route_ref:
                continue
            route_aircraft_map.setdefault(route_ref, []).append(ac)

        enriched: List[dict] = []
        for route in items:
            route_id = str(route.get('id') or '')
            assigned_aircraft = route_aircraft_map.get(route_id, [])
            primary_aircraft = assigned_aircraft[0] if assigned_aircraft else {}
            type_rec = type_by_id.get(str(primary_aircraft.get('type_id') or primary_aircraft.get('modelId') or '')) or {}

            per_aircraft_display: List[str] = []
            cabin_labels: List[str] = []
            models: List[str] = []

            for aircraft in assigned_aircraft:
                current_type = type_by_id.get(str(aircraft.get('type_id') or aircraft.get('modelId') or '')) or {}
                model_name = str(current_type.get('model') or route.get('aircraft_type') or 'Assigned Fleet')
                models.append(model_name)

                cfg_id = str(aircraft.get('configId') or aircraft.get('config_id') or aircraft.get('aircraft_config_id') or aircraft.get('seat_config_id') or '')
                cfg_payload = config_by_id.get(cfg_id) if cfg_id else None
                config_source = cfg_payload or _parse_json_dict(aircraft.get('seat_configuration') or aircraft.get('seatConfig'))
                cabin_label = _derive_cabin_layout_label(config_source or {})

                if cabin_label:
                    cabin_labels.append(cabin_label)
                    per_aircraft_display.append(f"{model_name} • {cabin_label}")
                else:
                    per_aircraft_display.append(model_name)

            unique_models = list(dict.fromkeys(models))
            unique_cabins = list(dict.fromkeys(cabin_labels))

            if len(unique_models) == 1:
                model_display = unique_models[0]
            elif len(unique_models) > 1:
                model_display = f"Mixed Fleet ({len(unique_models)} types)"
            else:
                model_display = str(type_rec.get('model') or route.get('aircraft_type') or 'Assigned Fleet')

            aircraft_model = model_display

            aircraft_display = model_display
            if unique_cabins:
                aircraft_display = f"{model_display} • {' | '.join(unique_cabins)}"

            primary_cfg_id = str(primary_aircraft.get('configId') or primary_aircraft.get('config_id') or primary_aircraft.get('aircraft_config_id') or primary_aircraft.get('seat_config_id') or '')
            primary_cfg = config_by_id.get(primary_cfg_id) if primary_cfg_id else {}
            seat_configuration = _parse_json_dict((primary_cfg or {}).get('config') or primary_aircraft.get('seat_configuration') or primary_aircraft.get('seatConfig'))

            enriched_route = dict(route)
            enriched_route['aircraft_model'] = aircraft_model
            enriched_route['assigned_aircraft_count'] = len(assigned_aircraft)
            enriched_route['seat_configuration'] = seat_configuration
            enriched_route['aircraft_display'] = aircraft_display
            enriched_route['aircraft_displays'] = per_aircraft_display
            enriched.append(enriched_route)

        return enriched
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Failed to load routes: {e}')


@app.get('/api/v2/live-map')
def api_live_map_v2(world_id: Optional[str] = None):
    try:
        resolved_world = _resolve_world_id(world_id) if world_id else None
        routes_filter = ''
        if resolved_world:
            routes_filter = f'world_id = "{resolved_world}"'

        routes_items = _get_items(
            pocketbase_client.get_records(
                'routes',
                params={
                    'perPage': 1000,
                    'filter': routes_filter,
                }
            )
        )

        airline_filter = ''
        if resolved_world:
            airline_filter = f'world = "{resolved_world}"'
        airlines = _get_items(
            pocketbase_client.get_records(
                'airlines',
                params={
                    'perPage': 500,
                    'filter': airline_filter,
                }
            )
        )
        airline_by_id = {str(a.get('id')): a for a in airlines}

        fleet_filter = ''
        if resolved_world:
            fleet_filter = f'world_id = "{resolved_world}"'
        fleet = _get_items(
            pocketbase_client.get_records(
                'aircraft_world',
                params={
                    'perPage': 1000,
                    'filter': fleet_filter,
                }
            )
        )

        type_ids = {str(a.get('type_id')) for a in fleet if a.get('type_id')}
        type_name_by_id = {}
        for tid in type_ids:
            try:
                trec = pocketbase_client.get_record('aircraft_types', tid)
                type_name_by_id[tid] = trec.get('model') or trec.get('name') or 'Unknown'
            except Exception:
                continue

        route_aircraft_type = {}
        route_aircraft_count: Dict[str, int] = {}
        for ac in fleet:
            rid = str(ac.get('route') or '')
            if not rid:
                continue
            route_aircraft_count[rid] = route_aircraft_count.get(rid, 0) + 1
            type_name = (
                type_name_by_id.get(str(ac.get('type_id')))
                or ac.get('model_name')
                or 'Unknown'
            )
            route_aircraft_type.setdefault(rid, type_name)

        world_for_econ = resolved_world
        fuel_state = _get_fuel_state(world_for_econ or '', advance=False)
        world_year = _get_world_year(world_for_econ or '') if world_for_econ else None

        airport_demand = _get_airport_demand_items(world_id=resolved_world)
        demand_by_pair = {}
        for d in airport_demand:
            origin = str(d.get('origin') or d.get('Origin') or '').upper().strip()
            destination = str(d.get('destination') or d.get('Destination') or '').upper().strip()
            key = str(d.get('pair_key') or '').strip()
            if not key and origin and destination:
                key = f'{origin}-{destination}'
            if key:
                demand_by_pair[key] = float(d.get('demand') or d.get('passengers') or 0)

        result_routes = []
        for route in routes_items:
            airline_id = str(route.get('airline_id') or route.get('airline') or '')
            airline = airline_by_id.get(airline_id) or {}
            origin = str(route.get('origin') or route.get('from') or '').upper()
            destination = str(route.get('destination') or route.get('to') or '').upper()
            pair_key = f'{origin}-{destination}'
            reverse_pair_key = f'{destination}-{origin}'

            route_demand = route.get('demand')
            if route_demand in (None, '', 0, 0.0):
                route_demand = demand_by_pair.get(pair_key, demand_by_pair.get(reverse_pair_key, 0))

            econ = _compute_route_economics(
                route,
                world=world_for_econ,
                fuel_price_per_liter=float(fuel_state.get('fuel_price_per_liter') or DEFAULT_FUEL_PRICE_PER_LITER),
                world_year=world_year,
                aircraft_state_store=None,
                update_aircraft_state=False,
            )
            schedule_info = econ.get('schedule') or {}
            capacity_per_day = float(schedule_info.get('capacity_per_day') or 0.0)
            passengers = float(econ.get('total_passengers') or 0.0)
            load_factor = (passengers / capacity_per_day * 100.0) if capacity_per_day > 0 else 0.0

            price_info = _normalize_price_info(route.get('price_info'), fallback_price=float(route.get('price') or 0.0))

            result_routes.append({
                'id': route.get('id'),
                'world_id': route.get('world_id'),
                'airline_id': airline_id,
                'airline_name': airline.get('name') or 'Unknown Airline',
                'airline_iata': airline.get('iata_code') or '',
                'airline_color': airline.get('color') or _color_for_airline(airline.get('iata_code') or airline_id),
                'origin': origin,
                'destination': destination,
                'aircraft_type': route_aircraft_type.get(str(route.get('id'))) or route.get('aircraft_type') or 'Unknown',
                'aircraft_count': int(route_aircraft_count.get(str(route.get('id')), 0)),
                'status': route.get('status') or 'active',
                'demand': float(route_demand or 0),
                'traffic': int(route.get('traffic') or passengers or 0),
                'passengers': int(passengers),
                'load_factor': float(round(max(0.0, min(100.0, load_factor)), 2)),
                'demand_coverage': float(econ.get('demand_coverage') or 0.0),
                'price_info': price_info,
                'price': float(route.get('price') or price_info.get('economy') or 0.0),
                'profit': float(route.get('profit') or 0),
                'last_day': float(route.get('last_day') or 0),
                'last_month': float(route.get('last_month') or 0),
                'last_year': float(route.get('last_year') or 0),
                'slots_info': route.get('slots_info') or {},
            })

        return {
            'world_id': resolved_world,
            'routes': result_routes,
            'airlines': [{
                'id': a.get('id'),
                'name': a.get('name'),
                'iata_code': a.get('iata_code'),
                'icao_code': a.get('icao_code'),
                'color': a.get('color') or _color_for_airline(a.get('iata_code') or a.get('id')),
            } for a in airlines],
        }
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Failed to load live map data: {e}')


@app.post('/api/v2/routes')
def api_create_route_v2(payload: dict):
    try:
        raw_price_info = payload.get('price_info') or payload.get('priceInfo')
        price_info = _normalize_price_info(raw_price_info, fallback_price=float(payload.get('price') or payload.get('ticketPrice') or 0.0))
        fallback_price = float(price_info.get('economy') or payload.get('price') or payload.get('ticketPrice') or 0.0)
        route_payload = {
            'world_id': _resolve_world_id(payload.get('world_id') or payload.get('world') or payload.get('serverId')),
            'airline_id': payload.get('airline_id') or payload.get('airlineId'),
            'origin': payload.get('origin') or payload.get('from'),
            'destination': payload.get('destination') or payload.get('to'),
            'flights_per_day': int(payload.get('flights_per_day') or payload.get('frequency') or 1),
            'price': fallback_price,
            'price_info': price_info,
            'seats': int(payload.get('seats') or 0),
            'traffic': float(payload.get('traffic') or payload.get('demand') or 0),
            'notes': payload.get('notes') or '',
        }
        if not route_payload.get('world_id'):
            raise HTTPException(status_code=400, detail='world_id required')
        if not route_payload.get('airline_id'):
            raise HTTPException(status_code=400, detail='airline_id required')
        if not route_payload.get('origin') or not route_payload.get('destination'):
            raise HTTPException(status_code=400, detail='origin and destination required')
        created = pocketbase_client.create_record('routes', route_payload)
        return created
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Failed to create route: {e}')


@app.put('/api/v2/routes/{route_id}')
def api_update_route_v2(route_id: str, payload: dict):
    try:
        update_payload: Dict[str, Any] = {}

        if payload.get('origin') is not None or payload.get('from') is not None:
            update_payload['origin'] = payload.get('origin') or payload.get('from')
        if payload.get('destination') is not None or payload.get('to') is not None:
            update_payload['destination'] = payload.get('destination') or payload.get('to')
        if payload.get('flights_per_day') is not None or payload.get('frequency') is not None:
            update_payload['flights_per_day'] = float(payload.get('flights_per_day') or payload.get('frequency') or 0)
        if payload.get('seats') is not None:
            update_payload['seats'] = int(payload.get('seats') or 0)
        if payload.get('traffic') is not None:
            update_payload['traffic'] = float(payload.get('traffic') or 0)
        if payload.get('notes') is not None:
            update_payload['notes'] = payload.get('notes')

        if payload.get('price_info') is not None or payload.get('priceInfo') is not None or payload.get('price') is not None:
            normalized = _normalize_price_info(
                payload.get('price_info') or payload.get('priceInfo'),
                fallback_price=float(payload.get('price') or 0.0),
            )
            update_payload['price_info'] = normalized
            update_payload['price'] = float(normalized.get('economy') or payload.get('price') or 0.0)

        if not update_payload:
            raise HTTPException(status_code=400, detail='No valid fields provided for update')

        return pocketbase_client.update_record('routes', route_id, update_payload)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Failed to update route: {e}')


@app.get('/api/v2/fleet')
def api_fleet_v2(airline_id: str, world_id: Optional[str] = None):
    try:
        flt = f'airline_id = "{airline_id}"'
        resolved_world = None
        if world_id:
            resolved_world = _resolve_world_id(world_id) or world_id
            flt += f' && world_id = "{resolved_world}"'

        if resolved_world:
            try:
                world_record = pocketbase_client.get_record('worlds', str(resolved_world))
                if not isinstance(world_record, dict):
                    world_record = _world_record_from_local(str(resolved_world))
                _activate_due_deliveries(str(resolved_world), _world_date_from_record(world_record).isoformat())
            except Exception:
                pass

        world_year = _get_world_year(resolved_world) if resolved_world else None
        lifecycle_data = read_data()
        aircraft_state_store = lifecycle_data.setdefault('aircraft_state', {})
        items = _get_items(pocketbase_client.get_records('aircraft_world', params={'perPage': 500, 'filter': flt}))
        if not items:
            items = _get_local_aircraft_world_items(airline_id=airline_id, world_id=resolved_world)

        enriched: List[dict] = []
        for aircraft in (items or []):
            type_rec = {}
            type_id = aircraft.get('type_id') or aircraft.get('modelId')
            if type_id:
                try:
                    type_rec = pocketbase_client.get_record('aircraft_types', str(type_id)) or {}
                except Exception:
                    type_rec = _resolve_local_aircraft_type(str(type_id), model_name=str(aircraft.get('model_name') or '')) or {}
            if not type_rec:
                type_rec = _resolve_local_aircraft_type(str(type_id or ''), model_name=str(aircraft.get('model_name') or '')) or {}

            lifecycle = _compute_aircraft_lifecycle_metrics(
                aircraft,
                type_rec,
                world_year=world_year or _get_world_year(None),
                aircraft_state_store=aircraft_state_store,
            )

            record = dict(aircraft)
            record['lifespan_condition_pct'] = float(lifecycle.get('condition_pct') or 0.0)
            record['lifespan_years'] = float(lifecycle.get('lifespan_years') or 0.0)
            record['age_years'] = float(lifecycle.get('age_years') or 0.0)
            record['life_ratio'] = float(lifecycle.get('life_ratio') or 0.0)
            record['years_overdue'] = float(lifecycle.get('years_overdue') or 0.0)
            enriched.append(record)

        return enriched
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Failed to load fleet: {e}')


@app.get('/api/v2/aircraft/delivery-queue')
def api_aircraft_delivery_queue_v2(airline_id: str, world_id: Optional[str] = None):
    try:
        if not airline_id:
            raise HTTPException(status_code=400, detail='airline_id required')

        flt = f'airline_id = "{airline_id}" && on_delivery = true'
        resolved_world = None
        world_date = datetime.datetime.utcnow().date()
        if world_id:
            resolved_world = _resolve_world_id(world_id) or world_id
            flt += f' && world_id = "{resolved_world}"'
            try:
                world_record = pocketbase_client.get_record('worlds', str(resolved_world))
                if not isinstance(world_record, dict):
                    world_record = _world_record_from_local(str(resolved_world))
                world_date = _world_date_from_record(world_record)
                _activate_due_deliveries(str(resolved_world), world_date.isoformat())
            except Exception:
                pass

        items = _get_items(pocketbase_client.get_records('aircraft_world', params={'perPage': 500, 'filter': flt}))
        if not items:
            items = _get_local_aircraft_world_items(airline_id=airline_id, world_id=resolved_world)
        result: List[dict] = []

        for aircraft in (items or []):
            if not bool(aircraft.get('on_delivery')):
                continue
            delivery_date = str(aircraft.get('delivery_date') or '')[:10]
            if not delivery_date:
                continue
            try:
                eta = datetime.date.fromisoformat(delivery_date)
            except Exception:
                continue

            type_rec = {}
            type_id = aircraft.get('type_id') or aircraft.get('modelId')
            if type_id:
                try:
                    type_rec = pocketbase_client.get_record('aircraft_types', str(type_id)) or {}
                except Exception:
                    type_rec = _resolve_local_aircraft_type(str(type_id), model_name=str(aircraft.get('model_name') or '')) or {}
            if not type_rec:
                type_rec = _resolve_local_aircraft_type(str(type_id or ''), model_name=str(aircraft.get('model_name') or '')) or {}

            result.append({
                'id': str(aircraft.get('id') or ''),
                'registration': str(aircraft.get('registration') or ''),
                'manufacturer': str(type_rec.get('manufacturer') or 'Unknown'),
                'model': str(type_rec.get('model') or 'Unknown'),
                'delivery_date': delivery_date,
                'days_remaining': max(0, (eta - world_date).days),
                'status': 'delivery',
            })

        result.sort(key=lambda item: str(item.get('delivery_date') or ''))
        return {
            'ok': True,
            'queue': result,
            'count': len(result),
            'date': world_date.isoformat(),
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Failed to load delivery queue: {e}')


@app.post('/api/v2/aircraft/purchase')
def api_aircraft_purchase_v2(payload: dict):
    try:
        user_id = payload.get('user_id')
        world_ref = payload.get('world_id') or payload.get('world') or payload.get('serverId')
        world_id = _resolve_world_id(world_ref) or _resolve_world_id_local(world_ref) or (str(world_ref).strip() if world_ref else None)
        airline_id = payload.get('airline_id') or payload.get('airlineId')
        type_id = payload.get('type_id') or payload.get('modelId')
        if not airline_id and user_id:
            airline = _resolve_user_airline(user_id, world_id)
            airline_id = (airline or {}).get('id')
        if not airline_id:
            raise HTTPException(status_code=400, detail='airline_id (or user_id) required')
        if not world_id:
            raise HTTPException(status_code=400, detail='world_id required')
        if not type_id:
            raise HTTPException(status_code=400, detail='type_id required')

        airline = pocketbase_client.get_record('airlines', airline_id)
        if not isinstance(airline, dict):
            airline = _resolve_local_airline(str(airline_id)) or {}

        ac_type = pocketbase_client.get_record('aircraft_types', type_id)
        if not isinstance(ac_type, dict):
            ac_type = _resolve_local_aircraft_type(str(type_id), model_name=str(payload.get('modelName') or payload.get('model_name') or '')) or {}
        if not ac_type:
            raise HTTPException(status_code=400, detail='Unknown aircraft type')
        if not airline:
            raise HTTPException(status_code=400, detail='airline not found')

        world_rec = pocketbase_client.get_record('worlds', world_id)
        if not isinstance(world_rec, dict):
            world_rec = _world_record_from_local(str(world_id))
        world_year = int((world_rec or {}).get('year') or 1950)
        world_date = _world_date_from_record(world_rec)
        prod_start = ac_type.get('production_start_year')
        prod_end = ac_type.get('production_end_year')
        if prod_start not in (None, '') and world_year < int(prod_start):
            raise HTTPException(
                status_code=400,
                detail=f"Aircraft not available in {world_year}. Production starts in {int(prod_start)}"
            )
        if prod_end not in (None, '') and world_year > int(prod_end):
            raise HTTPException(
                status_code=400,
                detail=f"Aircraft no longer available in {world_year}. Production ended in {int(prod_end)}"
            )

        price = float(payload.get('price') or ac_type.get('base_acquisition_cost') or 0)
        balance = float(airline.get('balance') or 0)
        if balance < price:
            raise HTTPException(status_code=400, detail='Insufficient balance')

        registration = payload.get('registration')
        if not registration:
            registration = _generate_registration(
                {
                    'headquarters': airline.get('headquarters'),
                    'serverId': world_id,
                },
                airline,
            )

        delivery_days = _safe_int(payload.get('delivery_days') or payload.get('deliveryDays') or 7)
        if delivery_days < 1:
            delivery_days = 1
        if delivery_days > 45:
            delivery_days = 45
        delivery_date = (world_date + datetime.timedelta(days=delivery_days)).isoformat()

        aircraft_payload = {
            'world_id': world_id,
            'airline_id': airline_id,
            'type_id': type_id,
            'registration': registration,
            'status': 'delivery',
            'on_delivery': True,
            'delivery_date': delivery_date,
            'route': '',
            'condition': 100,
            'age': 0,
        }
        created: dict
        updated_airline: dict
        try:
            created = pocketbase_client.create_record('aircraft_world', aircraft_payload)
            updated_airline = pocketbase_client.update_record('airlines', airline_id, {'balance': balance - price})
        except Exception:
            local_id = f"local-aw-{int(time.time() * 1000)}-{random.randint(100, 999)}"
            created = {
                'id': local_id,
                **aircraft_payload,
                'created': datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ'),
            }
            _persist_local_aircraft_world_item(created)
            updated_airline = _update_local_airline_balance(str(airline_id), balance - price)
        delivery_notification = {
            'id': f"delivery-{created.get('id')}",
            'type': 'delivery_pending',
            'title': 'Aircraft On Delivery',
            'message': (
                f"{ac_type.get('manufacturer') or ''} {ac_type.get('model') or ''} ({registration}) "
                f"arrives on {delivery_date}"
            ).strip(),
            'timestamp': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
            'read': False,
            'user_id': user_id,
            'airline_id': airline_id,
            'world_id': world_id,
        }
        try:
            pocketbase_client.create_record('notifications', delivery_notification)
        except Exception:
            pass

        return {
            'aircraft': created,
            'airline': updated_airline,
            'price': price,
            'notification': delivery_notification,
            'delivery': {
                'on_delivery': True,
                'delivery_date': delivery_date,
                'delivery_days': delivery_days,
            },
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Purchase failed: {e}')


@app.put('/api/v2/routes/{route_id}/slots_info')
def api_update_route_slots_info_v2(route_id: str, payload: dict):
    try:
        slots_info = payload.get('slots_info')
        if isinstance(slots_info, str):
            try:
                slots_info = json.loads(slots_info)
            except Exception:
                pass

        update_payload = {'slots_info': slots_info}
        schedule_metrics = _extract_schedule_metrics(slots_info)
        derived_avg_flights = float(schedule_metrics.get('average_flights_per_day') or 0.0)

        if derived_avg_flights > 0:
            update_payload['flights_per_day'] = round(derived_avg_flights, 2)
        elif payload.get('flights_per_day') is not None:
            update_payload['flights_per_day'] = payload.get('flights_per_day')
        if payload.get('notes') is not None:
            update_payload['notes'] = payload.get('notes')
        if payload.get('price_info') is not None or payload.get('priceInfo') is not None:
            update_payload['price_info'] = _normalize_price_info(
                payload.get('price_info') or payload.get('priceInfo'),
                fallback_price=float(payload.get('price') or 0.0),
            )
        if payload.get('traffic') is not None:
            update_payload['traffic'] = float(payload.get('traffic') or 0.0)

        updated = pocketbase_client.update_record('routes', route_id, update_payload)
        return updated
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Failed to update route slots_info: {e}')


@app.post('/api/v2/aircraft/assign')
def api_aircraft_assign_v2(payload: dict):
    try:
        aircraft_id = payload.get('aircraft_id') or payload.get('aircraftId')
        route_id = payload.get('route_id') or payload.get('routeId')
        if not aircraft_id or not route_id:
            raise HTTPException(status_code=400, detail='aircraft_id and route_id required')
        updated = pocketbase_client.update_record('aircraft_world', aircraft_id, {'route': route_id, 'status': 'assigned'})
        return updated
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Assign failed: {e}')


@app.post('/api/v2/aircraft/unassign')
def api_aircraft_unassign_v2(payload: dict):
    try:
        aircraft_id = payload.get('aircraft_id') or payload.get('aircraftId')
        if not aircraft_id:
            raise HTTPException(status_code=400, detail='aircraft_id required')
        updated = pocketbase_client.update_record('aircraft_world', aircraft_id, {'route': '', 'status': 'available'})
        return updated
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Unassign failed: {e}')


@app.get('/api/v2/ifs_services')
def api_ifs_services_v2(user_id: str, world_id: Optional[str] = None):
    try:
        flt = f'user = "{user_id}"'
        if world_id:
            resolved_world = _resolve_world_id(world_id) or world_id
            flt += f' && world = "{resolved_world}"'
        return _get_items(pocketbase_client.get_records('ifs_services', params={'perPage': 500, 'filter': flt}))
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Failed to load ifs_services: {e}')


@app.post('/api/v2/ifs_services')
def api_ifs_services_create_v2(payload: dict):
    try:
        rec = {
            'user': payload.get('user') or payload.get('user_id'),
            'world': _resolve_world_id(payload.get('world') or payload.get('world_id') or payload.get('serverId')),
            'aircraft_type': payload.get('aircraft_type') or payload.get('type_id'),
            'compount': payload.get('compount') or payload.get('compound'),
            'aircraft_game': payload.get('aircraft_game') or payload.get('aircraft_id'),
            'compount_names': payload.get('compount_names') or payload.get('component_names') or [],
            'ifs_profile': payload.get('ifs_profile') or {},
        }
        if not rec.get('user') or not rec.get('world'):
            raise HTTPException(status_code=400, detail='user and world are required')
        return pocketbase_client.create_record('ifs_services', rec)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Failed to create ifs_service: {e}')


@app.delete('/api/v2/ifs_services/{record_id}')
def api_ifs_services_delete_v2(record_id: str):
    try:
        return pocketbase_client.delete_record('ifs_services', record_id)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Failed to delete ifs_service: {e}')


@app.post('/api/auth/register')
def auth_register(payload: AuthPayload):
    # Register directly in PocketBase fm_users auth collection.
    try:
        user = pocketbase_client.create_user(payload.email, payload.password, {'username': payload.nickname, 'emailVisibility': True})
        return user
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'PocketBase registration failed: {e}')


@app.post('/api/auth/login')
def auth_login(payload: GameLoginPayload):
    # Game login: strict PocketBase auth against `fm_users` auth collection.
    if not payload.nickname:
        raise HTTPException(status_code=400, detail='Game login requires nickname and password')
    identity = payload.nickname
    pb_url = pocketbase_client.POCKETBASE_URL
    try:
        r = requests.post(f"{pb_url}/api/collections/fm_users/auth-with-password",
                          data={'identity': identity, 'password': payload.password}, timeout=5)
        if r.ok:
            try:
                return r.json()
            except Exception:
                return {'token': None, 'record': None}
    except Exception:
        pass

    # Some PB setups allow email identity but not username identity.
    # In that case resolve nickname->email and retry auth with the same password.
    try:
        resp = pocketbase_client.get_records('fm_users', params={'filter': f'username = "{identity}"', 'perPage': 1})
        items = resp.get('items') if isinstance(resp, dict) else resp
        if items and isinstance(items, list):
            rec = items[0]
            rec_email = rec.get('email')
            if rec_email:
                r2 = requests.post(f"{pb_url}/api/collections/fm_users/auth-with-password",
                                   data={'identity': rec_email, 'password': payload.password}, timeout=5)
                if r2.ok:
                    return r2.json()
    except Exception:
        pass
    try:
        return pocketbase_client.auth_with_password(identity, payload.password)
    except Exception:
        raise HTTPException(status_code=401, detail='Invalid credentials')


@app.post('/api/auth/session')
def auth_session(payload: AuthSessionPayload):
    token = str(payload.token or '').strip()
    if not token:
        raise HTTPException(status_code=400, detail='token required')

    pb_url = pocketbase_client.POCKETBASE_URL
    headers = {'Authorization': f'Bearer {token}'}
    try:
        refresh = requests.post(f"{pb_url}/api/collections/fm_users/auth-refresh", headers=headers, timeout=5)
        if refresh.ok:
            return refresh.json()
    except Exception:
        pass

    try:
        legacy_refresh = requests.post(f"{pb_url}/api/collections/users/auth-refresh", headers=headers, timeout=5)
        if legacy_refresh.ok:
            return legacy_refresh.json()
    except Exception:
        pass

    raise HTTPException(status_code=401, detail='Invalid or expired session token')


@app.get('/api/check')
def availability_check(type: Optional[str] = None, check_type: Optional[str] = None, value: str = ''):
    """Strict availability check against PocketBase collections used by the game.

    Supported types: email, nickname, iata, icao, airline_name.
    Checks only:
      - fm_users.email / fm_users.username
      - airlines.iata_code / airlines.icao_code / airlines.name
    """
    try:
        t = ((type or check_type) or '').strip().lower()
        v = (value or '').strip()
        if not t or not v:
            raise HTTPException(status_code=400, detail='type/check_type and value are required')

        if t == 'email':
            items = _get_items(pocketbase_client.get_records('fm_users', params={'perPage': 1, 'filter': f'email = "{v}"'}))
            return {'available': len(items) == 0}

        if t in ('nickname', 'username'):
            items = _get_items(pocketbase_client.get_records('fm_users', params={'perPage': 1, 'filter': f'username = "{v}"'}))
            return {'available': len(items) == 0}

        if t == 'iata':
            items = _get_items(pocketbase_client.get_records('airlines', params={'perPage': 1, 'filter': f'iata_code = "{v.upper()}"'}))
            return {'available': len(items) == 0}

        if t == 'icao':
            items = _get_items(pocketbase_client.get_records('airlines', params={'perPage': 1, 'filter': f'icao_code = "{v.upper()}"'}))
            return {'available': len(items) == 0}

        if t in ('airline', 'airline_name', 'name'):
            items = _get_items(pocketbase_client.get_records('airlines', params={'perPage': 1, 'filter': f'name = "{v}"'}))
            return {'available': len(items) == 0}

        raise HTTPException(status_code=400, detail='Invalid check type')
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Availability check failed: {e}')


@app.get('/api/users')
def get_user(email: str):
    try:
        items = _get_items(pocketbase_client.get_records('fm_users', params={'perPage': 1, 'filter': f'email = "{email}"'}))
        if not items:
            raise HTTPException(status_code=404, detail='User not found')
        return items[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'PocketBase user lookup failed: {e}')


@app.post('/api/users')
def create_user(user: UserModel):
    try:
        existing = _get_items(pocketbase_client.get_records('fm_users', params={'perPage': 1, 'filter': f'email = "{user.email}"'}))
        if existing:
            raise HTTPException(status_code=400, detail='User already exists')
        created = pocketbase_client.create_user(user.email, user.password, {
            'username': user.nickname,
            'emailVisibility': True,
        })
        return created
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'PocketBase user create failed: {e}')


@app.get('/api/airlines')
def list_airlines(user_id: Optional[str] = None):
    params = {'perPage': 500}
    if user_id:
        params['filter'] = f'user = "{user_id}"'
    resp = pocketbase_client.get_records('airlines', params=params)
    items = resp.get('items') if isinstance(resp, dict) else resp
    result = []
    for it in (items or []):
        headquarters_rec = None
        if it.get('headquarters'):
            headquarters_rec = pocketbase_client.get_record('airports', str(it.get('headquarters')))
        result.append({
            'id': it.get('id'),
            'user': it.get('user'),
            'world': it.get('world'),
            'name': it.get('name'),
            'iata_code': it.get('iata_code'),
            'icao_code': it.get('icao_code'),
            'headquarters': {
                'id': it.get('headquarters'),
                'iata_code': (headquarters_rec or {}).get('iata_code') if headquarters_rec else None,
                'name': (headquarters_rec or {}).get('name') if headquarters_rec else None,
            } if it.get('headquarters') else None,
            'logo_url': it.get('logo_url'),
            'balance': it.get('balance'),
            'status': it.get('status'),
            'created': it.get('created'),
            'updated': it.get('updated'),
        })
    return result


@app.post('/api/airlines')
def create_airline(airline: AirlineModel):
    # Normalize incoming payload (accept both shapes):
    # - { serverId, airline: { name, iata_code, icao_code, headquarters, logo_url, balance, status } }
    # - or flat shape matching PB fields
    payload = airline.dict() if hasattr(airline, 'dict') else dict(airline)
    # flatten
    pb_payload = {}
    # world/server
    world_ref = payload.get('serverId') or payload.get('world') or (payload.get('airline') or {}).get('world')
    pb_payload['world'] = world_ref
    # owner user is required by PB schema
    pb_payload['user'] = (payload.get('airline') or {}).get('user') or payload.get('user')
    # name and codes
    if (payload.get('airline') or {}).get('name'):
        pb_payload['name'] = (payload.get('airline') or {}).get('name')
    if (payload.get('airline') or {}).get('iata_code'):
        pb_payload['iata_code'] = (payload.get('airline') or {}).get('iata_code')
    if (payload.get('airline') or {}).get('icao_code'):
        pb_payload['icao_code'] = (payload.get('airline') or {}).get('icao_code')
    # allow flat fields too
    pb_payload.setdefault('name', payload.get('name') or payload.get('airlineName'))
    pb_payload.setdefault('iata_code', payload.get('iata_code') or payload.get('iata'))
    pb_payload.setdefault('icao_code', payload.get('icao_code') or payload.get('icao'))
    # headquarters (accept PB id or IATA)
    h = (payload.get('airline') or {}).get('headquarters') or payload.get('headquarters') or payload.get('hubAirport')
    if h:
        pb_payload['headquarters'] = h
    # logo, balance, status
    pb_payload['logo_url'] = (payload.get('airline') or {}).get('logo_url') or payload.get('logo_url') or payload.get('logo')
    pb_payload['balance'] = (payload.get('airline') or {}).get('balance') or payload.get('balance') or 10000000
    pb_payload['status'] = (payload.get('airline') or {}).get('status') or payload.get('status') or 'active'

    if not pb_payload.get('user'):
        raise HTTPException(status_code=400, detail='Missing required field: user')

    try:
        existing_for_user = _get_items(
            pocketbase_client.get_records(
                'airlines',
                params={'perPage': 500, 'filter': f'user = "{pb_payload.get("user")}"'}
            )
        )
        if len(existing_for_user) >= MAX_AIRLINES_PER_USER:
            raise HTTPException(
                status_code=400,
                detail=f'Maximum {MAX_AIRLINES_PER_USER} airlines per account reached',
            )
    except HTTPException:
        raise
    except Exception:
        # If limit check fails due to PB connectivity, continue and let create attempt decide.
        pass

    # resolve non-id world refs (e.g. test-world-1950) to PocketBase relation id
    if pb_payload.get('world'):
        try:
            wr = str(pb_payload.get('world'))
            world_rec = pocketbase_client.get_record('worlds', wr)
            if not world_rec:
                worlds = pocketbase_client.get_records('worlds', params={'perPage': 200})
                world_items = worlds.get('items') if isinstance(worlds, dict) else worlds
                lowered = wr.lower()
                for w in (world_items or []):
                    if (
                        str(w.get('id') or '').lower() == lowered
                        or str(w.get('name') or '').lower() == lowered
                        or str(w.get('slug') or '').lower() == lowered
                        or str(w.get('serverId') or '').lower() == lowered
                    ):
                        world_rec = w
                        break
                if not world_rec and ('test-world-1950' in lowered or lowered.startswith('test-')):
                    for w in (world_items or []):
                        if 'test server' in str(w.get('name') or '').lower() or int(w.get('year') or 0) == 1950:
                            world_rec = w
                            break
                if not world_rec and world_items:
                    world_rec = world_items[0]
            if world_rec and world_rec.get('id'):
                pb_payload['world'] = world_rec.get('id')
        except Exception:
            pass
    if not pb_payload.get('world'):
        raise HTTPException(status_code=400, detail='Missing required field: world')
    if not pb_payload.get('headquarters'):
        raise HTTPException(status_code=400, detail='Missing required field: headquarters')

    try:
        created = pocketbase_client.create_record('airlines', pb_payload)
        return created
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'PocketBase airline create failed: {e}')


@app.patch('/api/airlines/{airline_id}')
def update_airline(airline_id: str, payload: dict):
    try:
        existing = pocketbase_client.get_record('airlines', airline_id)
        if not existing:
            raise HTTPException(status_code=404, detail='Airline not found')

        name = str(payload.get('name') or '').strip()
        iata = str(payload.get('iata_code') or payload.get('iata') or '').strip().upper()
        icao = str(payload.get('icao_code') or payload.get('icao') or '').strip().upper()
        logo_url = payload.get('logo_url') if payload.get('logo_url') is not None else payload.get('logo')

        patch = {}
        if name:
            patch['name'] = name
        if iata:
            if not re.fullmatch(r'[A-Z0-9]{2}', iata):
                raise HTTPException(status_code=400, detail='IATA must be exactly 2 latin letters or digits')
            patch['iata_code'] = iata
        if icao:
            if not re.fullmatch(r'[A-Z0-9]{3}', icao):
                raise HTTPException(status_code=400, detail='ICAO must be exactly 3 latin letters or digits')
            patch['icao_code'] = icao
        if logo_url is not None:
            patch['logo_url'] = str(logo_url)

        if not patch:
            return existing

        if patch.get('iata_code'):
            dup_iata = _get_items(
                pocketbase_client.get_records(
                    'airlines',
                    params={'perPage': 1, 'filter': f'iata_code = "{patch.get("iata_code")}" && id != "{airline_id}"'}
                )
            )
            if dup_iata:
                raise HTTPException(status_code=400, detail='IATA code is already in use')

        if patch.get('icao_code'):
            dup_icao = _get_items(
                pocketbase_client.get_records(
                    'airlines',
                    params={'perPage': 1, 'filter': f'icao_code = "{patch.get("icao_code")}" && id != "{airline_id}"'}
                )
            )
            if dup_icao:
                raise HTTPException(status_code=400, detail='ICAO code is already in use')

        updated = pocketbase_client.update_record('airlines', airline_id, patch)
        return {
            'id': updated.get('id'),
            'name': updated.get('name'),
            'iata_code': updated.get('iata_code'),
            'icao_code': updated.get('icao_code'),
            'logo_url': updated.get('logo_url'),
            'headquarters': updated.get('headquarters'),
            'world': updated.get('world'),
            'user': updated.get('user'),
            'balance': updated.get('balance'),
            'status': updated.get('status'),
            'updated': updated.get('updated'),
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Airline update failed: {e}')


def _normalize_relation_ids(value: Any) -> List[str]:
    if isinstance(value, list):
        return [str(v).strip() for v in value if str(v).strip()]
    if isinstance(value, str):
        if not value.strip():
            return []
        return [part.strip() for part in value.split(',') if part.strip()]
    return []


def _gateway_current_user_id(request: Request, fallback_user_id: Optional[str] = None) -> str:
    token = _extract_bearer_token(request)
    if token:
        user_record = _resolve_user_record_from_token(token)
        resolved = str(user_record.get('id') or '').strip()
        if resolved:
            return resolved
    return str(fallback_user_id or '').strip()


def _safe_tag_from_name(name: str) -> str:
    letters = [c for c in str(name or '').upper() if c.isalnum()]
    if not letters:
        return 'AL'
    return ''.join(letters[:3])


def _set_user_alliance_relation(user_id: str, alliance_id: Optional[str]) -> None:
    uid = str(user_id or '').strip()
    if not uid:
        return
    payload = {'alliance': str(alliance_id).strip()} if str(alliance_id or '').strip() else {'alliance': None}
    try:
        pocketbase_client.update_record('fm_users', uid, payload)
    except Exception:
        pass


def _set_many_users_alliance_relation(user_ids: List[str], alliance_id: Optional[str]) -> None:
    for uid in list(dict.fromkeys([str(item or '').strip() for item in (user_ids or []) if str(item or '').strip()])):
        _set_user_alliance_relation(uid, alliance_id)


def _alliance_log_file_path(alliance_id: str, rotated: bool = False) -> str:
    safe_id = re.sub(r'[^a-zA-Z0-9_-]', '_', str(alliance_id or '').strip()) or 'unknown'
    filename = f'{safe_id}.jsonl'
    if rotated:
        filename = f'{safe_id}.1.jsonl'
    return os.path.join(ALLIANCE_LOGS_DIR, filename)


def _rotate_alliance_log_if_needed(alliance_id: str) -> None:
    log_path = _alliance_log_file_path(alliance_id)
    if not os.path.exists(log_path):
        return
    try:
        if os.path.getsize(log_path) < ALLIANCE_LOG_MAX_BYTES:
            return
    except Exception:
        return

    rotated_path = _alliance_log_file_path(alliance_id, rotated=True)
    try:
        if os.path.exists(rotated_path):
            os.remove(rotated_path)
    except Exception:
        pass

    try:
        os.replace(log_path, rotated_path)
    except Exception:
        pass


def _append_alliance_log(
    alliance_id: str,
    event: str,
    actor_user_id: Optional[str] = None,
    payload: Optional[Dict[str, Any]] = None,
    world: Optional[str] = None,
) -> Dict[str, Any]:
    ts = datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ')
    entry = {
        'id': f'{int(time.time() * 1000)}-{random.randint(1000, 9999)}',
        'ts': ts,
        'alliance_id': str(alliance_id),
        'event': str(event or 'unknown').strip() or 'unknown',
        'actor_user_id': str(actor_user_id or '').strip() or None,
        'world': str(world or '').strip() or None,
        'payload': payload if isinstance(payload, dict) else {},
    }

    os.makedirs(ALLIANCE_LOGS_DIR, exist_ok=True)
    line = json.dumps(entry, ensure_ascii=False) + '\n'
    with _alliance_logs_lock:
        _rotate_alliance_log_if_needed(alliance_id)
        with open(_alliance_log_file_path(alliance_id), 'a', encoding='utf-8') as f:
            f.write(line)
    return entry


def _list_alliance_logs(
    alliance_id: str,
    *,
    limit: int = 50,
    before: Optional[str] = None,
    event: Optional[str] = None,
) -> List[Dict[str, Any]]:
    bounded_limit = max(1, min(int(limit or 50), ALLIANCE_LOG_MAX_LIMIT))
    event_filter = str(event or '').strip().lower()
    before_dt: Optional[datetime.datetime] = None
    if before:
        try:
            before_dt = parser.isoparse(str(before))
            if before_dt.tzinfo is not None:
                before_dt = before_dt.astimezone(datetime.timezone.utc).replace(tzinfo=None)
        except Exception:
            before_dt = None

    entries: List[Dict[str, Any]] = []
    for file_path in (_alliance_log_file_path(alliance_id, rotated=True), _alliance_log_file_path(alliance_id)):
        if not os.path.exists(file_path):
            continue
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                for raw_line in f:
                    line = raw_line.strip()
                    if not line:
                        continue
                    try:
                        item = json.loads(line)
                    except Exception:
                        continue
                    if not isinstance(item, dict):
                        continue
                    if event_filter and str(item.get('event') or '').strip().lower() != event_filter:
                        continue
                    item_ts = item.get('ts')
                    if before_dt and item_ts:
                        try:
                            current_dt = parser.isoparse(str(item_ts))
                            if current_dt.tzinfo is not None:
                                current_dt = current_dt.astimezone(datetime.timezone.utc).replace(tzinfo=None)
                            if current_dt >= before_dt:
                                continue
                        except Exception:
                            pass
                    entries.append(item)
        except Exception:
            continue

    entries.sort(key=lambda item: (str(item.get('ts') or ''), str(item.get('id') or '')), reverse=True)
    return entries[:bounded_limit]


def _default_discord_bot_invite_url() -> str:
    client_id = str(os.getenv('DISCORD_BOT_CLIENT_ID') or '').strip()
    if client_id:
        return f'https://discord.com/api/oauth2/authorize?client_id={quote(client_id)}&permissions=268437504&scope=bot%20applications.commands'
    return 'https://discord.com/api/oauth2/authorize?client_id=FM_BOT_ID&permissions=268437504&scope=bot%20applications.commands'


def _alliance_settings_defaults() -> Dict[str, Any]:
    return {
        'discord_config': {
            'connected': False,
            'serverId': '',
            'serverName': '',
            'botInviteUrl': _default_discord_bot_invite_url(),
            'channels': {
                'leaderboard': None,
                'roster': None,
                'announcements': None,
                'logs': None,
            },
            'roles': {
                'leader': None,
                'officer': None,
                'member': None,
            },
            'autoCreate': False,
        },
        'notification_prefs': {
            'codeshareEnabled': True,
            'memberJoined': True,
            'memberLeft': True,
            'leadershipTransfer': True,
            'facilityBuilt': False,
            'fuelLow': True,
            'allianceAnnouncement': True,
        },
        'logo_url': None,
    }


def _read_alliance_settings_entry(alliance_id: str) -> Dict[str, Any]:
    stored = _read_alliance_settings_content() or {}
    by_alliance = stored.get('alliances') if isinstance(stored.get('alliances'), dict) else {}
    entry = by_alliance.get(str(alliance_id)) if isinstance(by_alliance.get(str(alliance_id)), dict) else {}

    defaults = _alliance_settings_defaults()
    discord_defaults = defaults['discord_config']
    notif_defaults = defaults['notification_prefs']

    discord_cfg = entry.get('discord_config') if isinstance(entry.get('discord_config'), dict) else {}
    channels_raw = discord_cfg.get('channels') if isinstance(discord_cfg.get('channels'), dict) else {}
    roles_raw = discord_cfg.get('roles') if isinstance(discord_cfg.get('roles'), dict) else {}

    channels = {
        'leaderboard': channels_raw.get('leaderboard'),
        'roster': channels_raw.get('roster'),
        'announcements': channels_raw.get('announcements'),
        'logs': channels_raw.get('logs'),
    }
    roles = {
        'leader': roles_raw.get('leader'),
        'officer': roles_raw.get('officer'),
        'member': roles_raw.get('member'),
    }

    merged_discord = {
        **discord_defaults,
        **{k: v for k, v in discord_cfg.items() if k not in ('channels', 'roles')},
        'channels': channels,
        'roles': roles,
    }
    if not str(merged_discord.get('botInviteUrl') or '').strip():
        merged_discord['botInviteUrl'] = _default_discord_bot_invite_url()

    notif_cfg = entry.get('notification_prefs') if isinstance(entry.get('notification_prefs'), dict) else {}
    merged_notifs = {**notif_defaults, **notif_cfg}

    return {
        'discord_config': merged_discord,
        'notification_prefs': merged_notifs,
        'logo_url': entry.get('logo_url') if entry.get('logo_url') else None,
        'updated_at': entry.get('updated_at'),
    }


def _write_alliance_settings_entry(alliance_id: str, entry: Dict[str, Any]) -> Dict[str, Any]:
    existing_normalized = _read_alliance_settings_entry(alliance_id)
    normalized = {
        'discord_config': existing_normalized.get('discord_config') or _alliance_settings_defaults().get('discord_config'),
        'notification_prefs': existing_normalized.get('notification_prefs') or _alliance_settings_defaults().get('notification_prefs'),
        'logo_url': existing_normalized.get('logo_url'),
        'updated_at': existing_normalized.get('updated_at'),
    }

    if isinstance(entry.get('discord_config'), dict):
        incoming = entry.get('discord_config')
        channels_raw = incoming.get('channels') if isinstance(incoming.get('channels'), dict) else {}
        roles_raw = incoming.get('roles') if isinstance(incoming.get('roles'), dict) else {}
        normalized['discord_config'].update({k: v for k, v in incoming.items() if k not in ('channels', 'roles')})
        normalized['discord_config']['channels'] = {
            'leaderboard': channels_raw.get('leaderboard'),
            'roster': channels_raw.get('roster'),
            'announcements': channels_raw.get('announcements'),
            'logs': channels_raw.get('logs'),
        }
        normalized['discord_config']['roles'] = {
            'leader': roles_raw.get('leader'),
            'officer': roles_raw.get('officer'),
            'member': roles_raw.get('member'),
        }

    if isinstance(entry.get('notification_prefs'), dict):
        normalized['notification_prefs'] = {
            **normalized.get('notification_prefs', {}),
            **entry.get('notification_prefs'),
        }

    if 'logo_url' in entry:
        normalized['logo_url'] = str(entry.get('logo_url') or '').strip() or None

    normalized['updated_at'] = datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ')

    stored = _read_alliance_settings_content() or {}
    by_alliance = stored.get('alliances') if isinstance(stored.get('alliances'), dict) else {}
    by_alliance[str(alliance_id)] = normalized
    stored['alliances'] = by_alliance
    stored['updatedAt'] = normalized['updated_at']
    _write_alliance_settings_content(stored)
    return normalized


def _alliance_client_state_defaults() -> Dict[str, Any]:
    return {
        'notifications': [],
        'member_overrides': {},
    }


def _sanitize_json_clone(value: Any) -> Any:
    try:
        return json.loads(json.dumps(value, ensure_ascii=False))
    except Exception:
        return None


def _sanitize_alliance_notifications(value: Any) -> List[Dict[str, Any]]:
    if not isinstance(value, list):
        return []
    normalized: List[Dict[str, Any]] = []
    for item in value[:500]:
        if not isinstance(item, dict):
            continue
        cloned = _sanitize_json_clone(item)
        if isinstance(cloned, dict):
            normalized.append(cloned)
    return normalized


def _sanitize_member_overrides(value: Any) -> Dict[str, List[Dict[str, Any]]]:
    if not isinstance(value, dict):
        return {}
    normalized: Dict[str, List[Dict[str, Any]]] = {}
    for raw_alliance_id, raw_members in value.items():
        alliance_id = str(raw_alliance_id or '').strip()
        if not alliance_id:
            continue
        if not isinstance(raw_members, list):
            continue
        members: List[Dict[str, Any]] = []
        for member in raw_members[:500]:
            if not isinstance(member, dict):
                continue
            cloned = _sanitize_json_clone(member)
            if isinstance(cloned, dict):
                members.append(cloned)
        normalized[alliance_id] = members
    return normalized


def _read_alliance_client_state_entry(user_id: str) -> Dict[str, Any]:
    defaults = _alliance_client_state_defaults()
    uid = str(user_id or '').strip()
    if not uid:
        return {
            **defaults,
            'updated_at': None,
        }

    stored = _read_alliance_client_state_content() or {}
    by_user = stored.get('users') if isinstance(stored.get('users'), dict) else {}
    entry = by_user.get(uid) if isinstance(by_user.get(uid), dict) else {}

    notifications = _sanitize_alliance_notifications(entry.get('notifications'))
    member_overrides = _sanitize_member_overrides(entry.get('member_overrides'))

    return {
        'notifications': notifications,
        'member_overrides': member_overrides,
        'updated_at': entry.get('updated_at'),
    }


def _write_alliance_client_state_entry(user_id: str, entry: Dict[str, Any]) -> Dict[str, Any]:
    uid = str(user_id or '').strip()
    if not uid:
        raise HTTPException(status_code=400, detail='user_id required')

    current = _read_alliance_client_state_entry(uid)
    normalized = {
        'notifications': current.get('notifications') if isinstance(current.get('notifications'), list) else [],
        'member_overrides': current.get('member_overrides') if isinstance(current.get('member_overrides'), dict) else {},
        'updated_at': current.get('updated_at'),
    }

    if 'notifications' in entry:
        normalized['notifications'] = _sanitize_alliance_notifications(entry.get('notifications'))

    if 'member_overrides' in entry:
        normalized['member_overrides'] = _sanitize_member_overrides(entry.get('member_overrides'))

    normalized['updated_at'] = datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ')

    stored = _read_alliance_client_state_content() or {}
    by_user = stored.get('users') if isinstance(stored.get('users'), dict) else {}
    by_user[uid] = normalized
    stored['users'] = by_user
    stored['updatedAt'] = normalized['updated_at']
    _write_alliance_client_state_content(stored)
    return normalized


def _discord_bot_token_from_config() -> str:
    token = str(os.getenv('DISCORD_BOT_TOKEN') or '').strip()
    if token:
        return token
    try:
        stored = _read_admin_discord_content() or {}
        bot_info = stored.get('botInfo') if isinstance(stored.get('botInfo'), dict) else {}
        for key in ('token', 'botToken', 'discordToken'):
            value = str(bot_info.get(key) or '').strip()
            if value:
                return value
    except Exception:
        pass
    return ''


def _discord_api_get(path: str, token: str) -> Optional[Any]:
    if not token:
        return None
    try:
        response = requests.get(
            f'https://discord.com/api/v10{path}',
            headers={'Authorization': f'Bot {token}'},
            timeout=7,
        )
        if response.status_code >= 400:
            return None
        return response.json()
    except Exception:
        return None


def _discord_list_guilds(token: str) -> List[Dict[str, Any]]:
    payload = _discord_api_get('/users/@me/guilds?limit=100', token)
    if not isinstance(payload, list):
        return []
    guilds: List[Dict[str, Any]] = []
    for item in payload:
        if not isinstance(item, dict):
            continue
        gid = str(item.get('id') or '').strip()
        gname = str(item.get('name') or '').strip()
        if not gid or not gname:
            continue
        guilds.append({'id': gid, 'name': gname})
    return guilds


def _discord_list_channels(token: str, guild_id: str) -> List[Dict[str, Any]]:
    payload = _discord_api_get(f'/guilds/{quote(str(guild_id))}/channels', token)
    if not isinstance(payload, list):
        return []

    channel_type_map = {
        0: 'text',
        2: 'voice',
        4: 'category',
        5: 'announcement',
        13: 'stage',
        15: 'forum',
    }
    channels: List[Dict[str, Any]] = []
    for item in payload:
        if not isinstance(item, dict):
            continue
        cid = str(item.get('id') or '').strip()
        cname = str(item.get('name') or '').strip()
        ctype = channel_type_map.get(int(item.get('type') or 0), 'other')
        if not cid or not cname:
            continue
        channels.append({'id': cid, 'name': cname, 'type': ctype})
    channels.sort(key=lambda c: (0 if c.get('type') in ('text', 'announcement') else 1, str(c.get('name') or '').lower()))
    return channels


def _discord_list_roles(token: str, guild_id: str) -> List[Dict[str, Any]]:
    payload = _discord_api_get(f'/guilds/{quote(str(guild_id))}/roles', token)
    if not isinstance(payload, list):
        return []
    roles: List[Dict[str, Any]] = []
    for item in payload:
        if not isinstance(item, dict):
            continue
        rid = str(item.get('id') or '').strip()
        rname = str(item.get('name') or '').strip()
        if not rid or not rname:
            continue
        color_int = int(item.get('color') or 0)
        color_hex = f'#{color_int:06x}' if color_int > 0 else '#6B7280'
        roles.append({'id': rid, 'name': rname, 'color': color_hex})
    roles.sort(key=lambda r: str(r.get('name') or '').lower())
    return roles


def _build_alliance_member_details(member_ids: List[str], owner_id: str, staff_ids: List[str], world_id: Optional[str]) -> List[dict]:
    users_by_id: Dict[str, dict] = {}
    airlines_by_user: Dict[str, dict] = {}

    unique_ids = list(dict.fromkeys([mid for mid in member_ids if mid]))
    if unique_ids:
        try:
            users = _get_items(pocketbase_client.get_records('fm_users', params={'perPage': 5000}))
            users_by_id = {str(u.get('id') or ''): u for u in (users or []) if str(u.get('id') or '') in unique_ids}
        except Exception:
            users_by_id = {}

    try:
        airline_filter = f'world = "{world_id}"' if world_id else None
        params = {'perPage': 5000}
        if airline_filter:
            params['filter'] = airline_filter
        airlines = _get_items(pocketbase_client.get_records('airlines', params=params))
        for airline in (airlines or []):
            uid = str(airline.get('user') or '').strip()
            if uid and uid not in airlines_by_user:
                airlines_by_user[uid] = airline
    except Exception:
        airlines_by_user = {}

    details: List[dict] = []
    for member_id in unique_ids:
        user = users_by_id.get(member_id) or {}
        airline = airlines_by_user.get(member_id) or _resolve_user_airline(member_id, world_id)
        username = str(user.get('username') or user.get('nickname') or user.get('email') or f'user-{member_id[:6]}').strip()

        role = 'member'
        if member_id == owner_id:
            role = 'leader'
        elif member_id in staff_ids:
            role = 'officer'

        details.append({
            'user_id': member_id,
            'email': str(user.get('email') or '').strip().lower(),
            'username': username,
            'airline_iata': str((airline or {}).get('iata_code') or _safe_tag_from_name(username)[:2]).upper(),
            'airline_name': str((airline or {}).get('name') or username),
            'airline_logo': (airline or {}).get('logo_url') or None,
            'hub': str((airline or {}).get('headquarters') or '') or None,
            'joined_date': str((user or {}).get('created') or datetime.datetime.utcnow().strftime('%Y-%m-%d'))[:10],
            'role': role,
        })

    return details


@app.get('/api/alliances')
def list_alliances(world_id: Optional[str] = None):
    try:
        resolved_world_id = _resolve_world_id(world_id) if world_id else None
        params: Dict[str, Any] = {'perPage': 500, 'sort': '-created'}
        if resolved_world_id:
            params['filter'] = f'world = "{resolved_world_id}"'

        records = _get_items(pocketbase_client.get_records('alliances', params=params))
        result: List[dict] = []

        for rec in (records or []):
            owner_id = str(rec.get('user') or '').strip()
            members = _normalize_relation_ids(rec.get('members'))
            staff = _normalize_relation_ids(rec.get('staff'))
            if owner_id and owner_id not in members:
                members.insert(0, owner_id)
            if owner_id and owner_id not in staff:
                staff.insert(0, owner_id)

            world_value = str(rec.get('world') or '').strip() or (resolved_world_id or '')
            member_details = _build_alliance_member_details(members, owner_id, staff, world_value or None)

            result.append({
                'id': rec.get('id'),
                'user': owner_id,
                'world': world_value,
                'alliance_name': rec.get('alliance_name') or 'Alliance',
                'tag': str(rec.get('tag') or _safe_tag_from_name(str(rec.get('alliance_name') or 'Alliance'))[:5]).strip().upper(),
                'alliance_desc': rec.get('alliance_desc') or '',
                'members': members,
                'staff': staff,
                'logo_url': rec.get('logo_url') or _read_alliance_settings_entry(str(rec.get('id') or '')).get('logo_url'),
                'founded_at': rec.get('founded_at'),
                'created': rec.get('created'),
                'updated': rec.get('updated'),
                'members_details': member_details,
            })

        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Alliances list failed: {e}')


@app.post('/api/alliances')
def create_alliance_record(payload: Dict[str, Any], request: Request):
    try:
        creator_id = _gateway_current_user_id(request, payload.get('user_id'))
        if not creator_id:
            raise HTTPException(status_code=401, detail='Authentication required')

        alliance_name = str(payload.get('alliance_name') or '').strip()
        alliance_desc = str(payload.get('alliance_desc') or '').strip()
        raw_tag = str(payload.get('tag') or '').strip().upper()
        normalized_tag = ''.join(ch for ch in raw_tag if ch.isalnum())
        alliance_tag = (normalized_tag[:5] or _safe_tag_from_name(alliance_name)[:5]).upper()
        if raw_tag and len(normalized_tag) < 2:
            raise HTTPException(status_code=400, detail='tag must be 2-5 alphanumeric characters')
        if len(alliance_name) < 3:
            raise HTTPException(status_code=400, detail='alliance_name must be at least 3 characters')

        world_ref = payload.get('world_id') or payload.get('world')
        resolved_world_id = _resolve_world_id(world_ref) if world_ref else None
        if not resolved_world_id:
            airline = _resolve_user_airline(creator_id)
            resolved_world_id = str((airline or {}).get('world') or '').strip() or None
        if not resolved_world_id:
            raise HTTPException(status_code=400, detail='world_id is required')

        created = pocketbase_client.create_record('alliances', {
            'user': creator_id,
            'alliance_name': alliance_name,
            'tag': alliance_tag,
            'alliance_desc': alliance_desc,
            'world': resolved_world_id,
            'members': [creator_id],
            'staff': [creator_id],
            'founded_at': str(payload.get('founded_at') or datetime.datetime.utcnow().strftime('%Y-%m-%d')),
        })

        _set_user_alliance_relation(creator_id, str(created.get('id') or '').strip() or None)

        members = _normalize_relation_ids(created.get('members')) or [creator_id]
        staff = _normalize_relation_ids(created.get('staff')) or [creator_id]
        member_details = _build_alliance_member_details(members, creator_id, staff, resolved_world_id)

        try:
            _append_alliance_log(
                alliance_id=str(created.get('id') or ''),
                event='alliance_created',
                actor_user_id=creator_id,
                world=resolved_world_id,
                payload={
                    'alliance_name': created.get('alliance_name') or alliance_name,
                    'tag': str(created.get('tag') or alliance_tag).strip().upper(),
                },
            )
        except Exception:
            pass

        return {
            'id': created.get('id'),
            'user': creator_id,
            'world': resolved_world_id,
            'alliance_name': created.get('alliance_name') or alliance_name,
            'tag': str(created.get('tag') or alliance_tag).strip().upper(),
            'alliance_desc': created.get('alliance_desc') or alliance_desc,
            'members': members,
            'staff': staff,
            'logo_url': created.get('logo_url') or _read_alliance_settings_entry(str(created.get('id') or '')).get('logo_url'),
            'founded_at': created.get('founded_at'),
            'created': created.get('created'),
            'updated': created.get('updated'),
            'members_details': member_details,
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Alliance create failed: {e}')


@app.patch('/api/alliances/{alliance_id}')
def update_alliance_record(alliance_id: str, payload: Dict[str, Any], request: Request):
    try:
        current_user_id = _gateway_current_user_id(request, payload.get('user_id'))
        if not current_user_id:
            raise HTTPException(status_code=401, detail='Authentication required')

        existing = pocketbase_client.get_record('alliances', alliance_id)
        if not existing:
            raise HTTPException(status_code=404, detail='Alliance not found')

        owner_id = str(existing.get('user') or '').strip()
        existing_staff = _normalize_relation_ids(existing.get('staff'))
        if current_user_id != owner_id and current_user_id not in existing_staff:
            raise HTTPException(status_code=403, detail='Insufficient permissions')

        patch: Dict[str, Any] = {}
        if 'alliance_name' in payload:
            name = str(payload.get('alliance_name') or '').strip()
            if len(name) < 3:
                raise HTTPException(status_code=400, detail='alliance_name must be at least 3 characters')
            patch['alliance_name'] = name

        if 'alliance_desc' in payload:
            patch['alliance_desc'] = str(payload.get('alliance_desc') or '').strip()

        if 'tag' in payload:
            raw_tag = str(payload.get('tag') or '').strip().upper()
            normalized_tag = ''.join(ch for ch in raw_tag if ch.isalnum())
            if raw_tag and len(normalized_tag) < 2:
                raise HTTPException(status_code=400, detail='tag must be 2-5 alphanumeric characters')
            patch['tag'] = normalized_tag[:5]

        if 'founded_at' in payload and payload.get('founded_at'):
            patch['founded_at'] = str(payload.get('founded_at'))

        if 'members' in payload:
            members = _normalize_relation_ids(payload.get('members'))
            if owner_id and owner_id not in members:
                members.insert(0, owner_id)
            patch['members'] = list(dict.fromkeys(members))

        if 'staff' in payload:
            staff = _normalize_relation_ids(payload.get('staff'))
            members_for_guard = _normalize_relation_ids(patch.get('members')) if patch.get('members') else _normalize_relation_ids(existing.get('members'))
            if owner_id and owner_id not in members_for_guard:
                members_for_guard.insert(0, owner_id)
            staff = [sid for sid in staff if sid in members_for_guard]
            if owner_id and owner_id not in staff:
                staff.insert(0, owner_id)
            patch['staff'] = list(dict.fromkeys(staff))

        if not patch:
            patch = {}

        updated = pocketbase_client.update_record('alliances', alliance_id, patch)
        owner_updated = str(updated.get('user') or owner_id).strip()
        members_updated = _normalize_relation_ids(updated.get('members'))
        staff_updated = _normalize_relation_ids(updated.get('staff'))
        world_updated = str(updated.get('world') or existing.get('world') or '').strip()
        member_details = _build_alliance_member_details(members_updated, owner_updated, staff_updated, world_updated or None)

        try:
            _append_alliance_log(
                alliance_id=alliance_id,
                event='alliance_updated',
                actor_user_id=current_user_id,
                world=world_updated,
                payload={
                    'changed_fields': list(patch.keys()),
                    'alliance_name': updated.get('alliance_name') or existing.get('alliance_name') or 'Alliance',
                    'tag': str(updated.get('tag') or existing.get('tag') or '').strip().upper() or None,
                },
            )
        except Exception:
            pass

        return {
            'id': updated.get('id'),
            'user': owner_updated,
            'world': world_updated,
            'alliance_name': updated.get('alliance_name') or existing.get('alliance_name') or 'Alliance',
            'tag': str(updated.get('tag') or existing.get('tag') or _safe_tag_from_name(str(updated.get('alliance_name') or existing.get('alliance_name') or 'Alliance'))[:5]).strip().upper(),
            'alliance_desc': updated.get('alliance_desc') or existing.get('alliance_desc') or '',
            'members': members_updated,
            'staff': staff_updated,
            'logo_url': updated.get('logo_url') or _read_alliance_settings_entry(str(updated.get('id') or alliance_id)).get('logo_url'),
            'founded_at': updated.get('founded_at') or existing.get('founded_at'),
            'created': updated.get('created') or existing.get('created'),
            'updated': updated.get('updated') or existing.get('updated'),
            'members_details': member_details,
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Alliance update failed: {e}')


@app.delete('/api/alliances/{alliance_id}')
def delete_alliance_record(alliance_id: str, request: Request, user_id: Optional[str] = None):
    try:
        current_user_id = _gateway_current_user_id(request, user_id)
        if not current_user_id:
            raise HTTPException(status_code=401, detail='Authentication required')

        existing = pocketbase_client.get_record('alliances', alliance_id)
        if not existing:
            raise HTTPException(status_code=404, detail='Alliance not found')

        owner_id = str(existing.get('user') or '').strip()
        if current_user_id != owner_id:
            raise HTTPException(status_code=403, detail='Only leader can disband alliance')

        members_to_clear = _normalize_relation_ids(existing.get('members'))
        staff_to_clear = _normalize_relation_ids(existing.get('staff'))
        related_users = list(dict.fromkeys([owner_id, *members_to_clear, *staff_to_clear]))

        world_value = str(existing.get('world') or '').strip() or None
        pocketbase_client.delete_record('alliances', alliance_id)
        _set_many_users_alliance_relation(related_users, None)
        try:
            _append_alliance_log(
                alliance_id=alliance_id,
                event='alliance_disbanded',
                actor_user_id=current_user_id,
                world=world_value,
                payload={
                    'alliance_name': existing.get('alliance_name') or 'Alliance',
                    'tag': str(existing.get('tag') or '').strip().upper() or None,
                },
            )
        except Exception:
            pass
        return {'ok': True, 'alliance_id': alliance_id}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Alliance delete failed: {e}')


def _resolve_fm_user_from_ref(user_ref: Optional[str] = None, email: Optional[str] = None) -> Optional[dict]:
    candidate_id = str(user_ref or '').strip()
    if candidate_id:
        try:
            rec = pocketbase_client.get_record('fm_users', candidate_id)
            if rec and rec.get('id'):
                return rec
        except Exception:
            pass

    candidate_email = str(email or '').strip().lower()
    if candidate_email:
        try:
            users = _get_items(pocketbase_client.get_records('fm_users', params={'perPage': 1, 'filter': f'email = "{candidate_email}"'}))
            if users:
                return users[0]
        except Exception:
            pass

    return None


def alliance_invite_member(alliance_id: str, payload: Dict[str, Any], request: Request):
    current_user_id = _gateway_current_user_id(request, payload.get('user_id'))
    if not current_user_id:
        raise HTTPException(status_code=401, detail='Authentication required')

    existing = pocketbase_client.get_record('alliances', alliance_id)
    if not existing:
        raise HTTPException(status_code=404, detail='Alliance not found')

    owner_id = str(existing.get('user') or '').strip()
    staff_ids = _normalize_relation_ids(existing.get('staff'))
    if current_user_id != owner_id and current_user_id not in staff_ids:
        raise HTTPException(status_code=403, detail='Insufficient permissions')

    invited = _resolve_fm_user_from_ref(payload.get('invited_user_id'), payload.get('invited_email'))
    if not invited:
        raise HTTPException(status_code=404, detail='Invited user not found')

    try:
        _append_alliance_log(
            alliance_id=alliance_id,
            event='member_invited',
            actor_user_id=current_user_id,
            world=str(existing.get('world') or '').strip() or None,
            payload={
                'invited_user_id': str(invited.get('id') or '').strip() or None,
                'invited_email': str(invited.get('email') or '').strip().lower() or None,
            },
        )
    except Exception:
        pass

    return {
        'ok': True,
        'alliance_id': alliance_id,
        'invited_user': {
            'id': invited.get('id'),
            'email': invited.get('email'),
            'username': invited.get('username') or invited.get('nickname') or invited.get('email'),
        },
    }


def alliance_add_member(alliance_id: str, payload: Dict[str, Any], request: Request):
    current_user_id = _gateway_current_user_id(request, payload.get('user_id'))
    if not current_user_id:
        raise HTTPException(status_code=401, detail='Authentication required')

    existing = pocketbase_client.get_record('alliances', alliance_id)
    if not existing:
        raise HTTPException(status_code=404, detail='Alliance not found')

    owner_id = str(existing.get('user') or '').strip()
    staff_ids = _normalize_relation_ids(existing.get('staff'))
    can_manage = current_user_id == owner_id or current_user_id in staff_ids

    target = _resolve_fm_user_from_ref(payload.get('member_user_id') or payload.get('user_id_to_add'), payload.get('member_email'))
    if not target and not can_manage:
        target = _resolve_fm_user_from_ref(current_user_id, None)
    if not target:
        raise HTTPException(status_code=404, detail='Member user not found')

    target_id = str(target.get('id') or '').strip()
    if not target_id:
        raise HTTPException(status_code=400, detail='member_user_id required')

    if not can_manage and target_id != current_user_id:
        raise HTTPException(status_code=403, detail='Insufficient permissions')

    members = _normalize_relation_ids(existing.get('members'))
    if owner_id and owner_id not in members:
        members.insert(0, owner_id)
    already_member = target_id in members
    if target_id not in members:
        members.append(target_id)

    updated = pocketbase_client.update_record('alliances', alliance_id, {'members': list(dict.fromkeys(members))})
    if not already_member:
        _set_user_alliance_relation(target_id, alliance_id)
    members_updated = _normalize_relation_ids(updated.get('members'))
    staff_updated = _normalize_relation_ids(updated.get('staff'))
    world_updated = str(updated.get('world') or existing.get('world') or '').strip()
    member_details = _build_alliance_member_details(members_updated, owner_id, staff_updated, world_updated or None)

    if not already_member:
        try:
            _append_alliance_log(
                alliance_id=alliance_id,
                event='member_added',
                actor_user_id=current_user_id,
                world=world_updated or None,
                payload={
                    'member_user_id': target_id,
                    'member_email': str(target.get('email') or '').strip().lower() or None,
                },
            )
        except Exception:
            pass

    return {
        'id': updated.get('id'),
        'alliance_name': updated.get('alliance_name') or existing.get('alliance_name') or 'Alliance',
        'tag': str(updated.get('tag') or existing.get('tag') or _safe_tag_from_name(str(updated.get('alliance_name') or existing.get('alliance_name') or 'Alliance'))[:5]).strip().upper(),
        'alliance_desc': updated.get('alliance_desc') or existing.get('alliance_desc') or '',
        'world': world_updated,
        'members': members_updated,
        'staff': staff_updated,
        'logo_url': updated.get('logo_url') or _read_alliance_settings_entry(str(updated.get('id') or alliance_id)).get('logo_url'),
        'members_details': member_details,
    }


def alliance_set_staff(alliance_id: str, payload: Dict[str, Any], request: Request):
    current_user_id = _gateway_current_user_id(request, payload.get('user_id'))
    if not current_user_id:
        raise HTTPException(status_code=401, detail='Authentication required')

    existing = pocketbase_client.get_record('alliances', alliance_id)
    if not existing:
        raise HTTPException(status_code=404, detail='Alliance not found')

    owner_id = str(existing.get('user') or '').strip()
    if current_user_id != owner_id:
        raise HTTPException(status_code=403, detail='Only leader can manage staff')

    members = _normalize_relation_ids(existing.get('members'))
    if owner_id and owner_id not in members:
        members.insert(0, owner_id)

    requested_staff = _normalize_relation_ids(payload.get('staff'))
    requested_staff = [sid for sid in requested_staff if sid in members]
    if owner_id and owner_id not in requested_staff:
        requested_staff.insert(0, owner_id)

    updated = pocketbase_client.update_record('alliances', alliance_id, {'staff': list(dict.fromkeys(requested_staff))})
    staff_updated = _normalize_relation_ids(updated.get('staff'))
    world_updated = str(updated.get('world') or existing.get('world') or '').strip()
    member_details = _build_alliance_member_details(members, owner_id, staff_updated, world_updated or None)

    try:
        _append_alliance_log(
            alliance_id=alliance_id,
            event='staff_updated',
            actor_user_id=current_user_id,
            world=world_updated or None,
            payload={
                'staff_user_ids': staff_updated,
            },
        )
    except Exception:
        pass

    return {
        'id': updated.get('id'),
        'alliance_name': updated.get('alliance_name') or existing.get('alliance_name') or 'Alliance',
        'tag': str(updated.get('tag') or existing.get('tag') or _safe_tag_from_name(str(updated.get('alliance_name') or existing.get('alliance_name') or 'Alliance'))[:5]).strip().upper(),
        'alliance_desc': updated.get('alliance_desc') or existing.get('alliance_desc') or '',
        'world': world_updated,
        'members': members,
        'staff': staff_updated,
        'logo_url': updated.get('logo_url') or _read_alliance_settings_entry(str(updated.get('id') or alliance_id)).get('logo_url'),
        'members_details': member_details,
    }


def alliance_join(alliance_id: str, payload: Dict[str, Any], request: Request):
    current_user_id = _gateway_current_user_id(request, payload.get('user_id'))
    if not current_user_id:
        raise HTTPException(status_code=401, detail='Authentication required')

    existing = pocketbase_client.get_record('alliances', alliance_id)
    if not existing:
        raise HTTPException(status_code=404, detail='Alliance not found')

    owner_id = str(existing.get('user') or '').strip()
    members = _normalize_relation_ids(existing.get('members'))
    staff = _normalize_relation_ids(existing.get('staff'))
    if owner_id and owner_id not in members:
        members.insert(0, owner_id)
    if owner_id and owner_id not in staff:
        staff.insert(0, owner_id)

    already_member = current_user_id in members
    if not already_member:
        members.append(current_user_id)

    updated = pocketbase_client.update_record('alliances', alliance_id, {'members': list(dict.fromkeys(members))})
    if not already_member:
        _set_user_alliance_relation(current_user_id, alliance_id)
    members_updated = _normalize_relation_ids(updated.get('members'))
    staff_updated = _normalize_relation_ids(updated.get('staff'))
    world_updated = str(updated.get('world') or existing.get('world') or '').strip()
    member_details = _build_alliance_member_details(members_updated, owner_id, staff_updated, world_updated or None)

    if not already_member:
        try:
            _append_alliance_log(
                alliance_id=alliance_id,
                event='member_joined',
                actor_user_id=current_user_id,
                world=world_updated or None,
                payload={'member_user_id': current_user_id},
            )
        except Exception:
            pass

    return {
        'id': updated.get('id'),
        'user': owner_id,
        'world': world_updated,
        'alliance_name': updated.get('alliance_name') or existing.get('alliance_name') or 'Alliance',
        'tag': str(updated.get('tag') or existing.get('tag') or _safe_tag_from_name(str(updated.get('alliance_name') or existing.get('alliance_name') or 'Alliance'))[:5]).strip().upper(),
        'alliance_desc': updated.get('alliance_desc') or existing.get('alliance_desc') or '',
        'members': members_updated,
        'staff': staff_updated,
        'logo_url': updated.get('logo_url') or _read_alliance_settings_entry(str(updated.get('id') or alliance_id)).get('logo_url'),
        'founded_at': updated.get('founded_at') or existing.get('founded_at'),
        'created': updated.get('created') or existing.get('created'),
        'updated': updated.get('updated') or existing.get('updated'),
        'members_details': member_details,
    }


def alliance_leave(alliance_id: str, payload: Dict[str, Any], request: Request):
    current_user_id = _gateway_current_user_id(request, payload.get('user_id'))
    if not current_user_id:
        raise HTTPException(status_code=401, detail='Authentication required')

    existing = pocketbase_client.get_record('alliances', alliance_id)
    if not existing:
        raise HTTPException(status_code=404, detail='Alliance not found')

    owner_id = str(existing.get('user') or '').strip()
    if current_user_id == owner_id:
        raise HTTPException(status_code=400, detail='Leader cannot leave without transfer or disband')

    members = _normalize_relation_ids(existing.get('members'))
    staff = _normalize_relation_ids(existing.get('staff'))
    next_members = [mid for mid in members if mid != current_user_id]
    next_staff = [sid for sid in staff if sid != current_user_id]
    if owner_id and owner_id not in next_members:
        next_members.insert(0, owner_id)
    if owner_id and owner_id not in next_staff:
        next_staff.insert(0, owner_id)

    updated = pocketbase_client.update_record('alliances', alliance_id, {
        'members': list(dict.fromkeys(next_members)),
        'staff': list(dict.fromkeys(next_staff)),
    })
    _set_user_alliance_relation(current_user_id, None)
    world_updated = str(updated.get('world') or existing.get('world') or '').strip()

    try:
        _append_alliance_log(
            alliance_id=alliance_id,
            event='member_left',
            actor_user_id=current_user_id,
            world=world_updated or None,
            payload={'member_user_id': current_user_id},
        )
    except Exception:
        pass

    return {
        'ok': True,
        'alliance_id': alliance_id,
        'left_user_id': current_user_id,
        'members': _normalize_relation_ids(updated.get('members')),
        'staff': _normalize_relation_ids(updated.get('staff')),
    }


def alliance_transfer_leadership(alliance_id: str, payload: Dict[str, Any], request: Request):
    current_user_id = _gateway_current_user_id(request, payload.get('user_id'))
    if not current_user_id:
        raise HTTPException(status_code=401, detail='Authentication required')

    existing = pocketbase_client.get_record('alliances', alliance_id)
    if not existing:
        raise HTTPException(status_code=404, detail='Alliance not found')

    owner_id = str(existing.get('user') or '').strip()
    if current_user_id != owner_id:
        raise HTTPException(status_code=403, detail='Only leader can transfer leadership')

    target_user_id = str(payload.get('target_user_id') or payload.get('new_leader_user_id') or '').strip()
    if not target_user_id:
        raise HTTPException(status_code=400, detail='target_user_id required')
    if target_user_id == owner_id:
        raise HTTPException(status_code=400, detail='target_user_id must be different from current leader')

    members = _normalize_relation_ids(existing.get('members'))
    if owner_id and owner_id not in members:
        members.insert(0, owner_id)
    if target_user_id not in members:
        raise HTTPException(status_code=400, detail='Target user must be alliance member')

    existing_staff = _normalize_relation_ids(existing.get('staff'))
    next_staff = [target_user_id] + [sid for sid in existing_staff if sid not in (owner_id, target_user_id)]

    updated = pocketbase_client.update_record('alliances', alliance_id, {
        'user': target_user_id,
        'staff': list(dict.fromkeys(next_staff)),
    })
    _set_user_alliance_relation(target_user_id, alliance_id)

    members_updated = _normalize_relation_ids(updated.get('members'))
    if target_user_id not in members_updated:
        members_updated.append(target_user_id)
    staff_updated = _normalize_relation_ids(updated.get('staff'))
    world_updated = str(updated.get('world') or existing.get('world') or '').strip()
    member_details = _build_alliance_member_details(members_updated, target_user_id, staff_updated, world_updated or None)

    try:
        _append_alliance_log(
            alliance_id=alliance_id,
            event='leadership_transferred',
            actor_user_id=current_user_id,
            world=world_updated or None,
            payload={
                'from_user_id': current_user_id,
                'to_user_id': target_user_id,
            },
        )
    except Exception:
        pass

    return {
        'id': updated.get('id'),
        'user': target_user_id,
        'world': world_updated,
        'alliance_name': updated.get('alliance_name') or existing.get('alliance_name') or 'Alliance',
        'tag': str(updated.get('tag') or existing.get('tag') or _safe_tag_from_name(str(updated.get('alliance_name') or existing.get('alliance_name') or 'Alliance'))[:5]).strip().upper(),
        'alliance_desc': updated.get('alliance_desc') or existing.get('alliance_desc') or '',
        'members': members_updated,
        'staff': staff_updated,
        'logo_url': updated.get('logo_url') or _read_alliance_settings_entry(str(updated.get('id') or alliance_id)).get('logo_url'),
        'founded_at': updated.get('founded_at') or existing.get('founded_at'),
        'created': updated.get('created') or existing.get('created'),
        'updated': updated.get('updated') or existing.get('updated'),
        'members_details': member_details,
    }


def alliance_logs_list(alliance_id: str, payload: Dict[str, Any], request: Request):
    current_user_id = _gateway_current_user_id(request, payload.get('user_id'))
    if not current_user_id:
        raise HTTPException(status_code=401, detail='Authentication required')

    existing = pocketbase_client.get_record('alliances', alliance_id)
    if not existing:
        raise HTTPException(status_code=404, detail='Alliance not found')

    owner_id = str(existing.get('user') or '').strip()
    members = _normalize_relation_ids(existing.get('members'))
    staff = _normalize_relation_ids(existing.get('staff'))
    if owner_id and owner_id not in members:
        members.insert(0, owner_id)
    if owner_id and owner_id not in staff:
        staff.insert(0, owner_id)

    if current_user_id != owner_id and current_user_id not in members and current_user_id not in staff:
        raise HTTPException(status_code=403, detail='Insufficient permissions')

    limit = payload.get('limit')
    try:
        limit_int = int(limit) if limit is not None else 50
    except Exception:
        limit_int = 50

    logs = _list_alliance_logs(
        alliance_id=alliance_id,
        limit=limit_int,
        before=payload.get('before'),
        event=payload.get('event'),
    )
    next_before = logs[-1].get('ts') if len(logs) >= max(1, min(limit_int, ALLIANCE_LOG_MAX_LIMIT)) else None

    return {
        'ok': True,
        'alliance_id': alliance_id,
        'logs': logs,
        'next_before': next_before,
    }


def alliance_logs_append(alliance_id: str, payload: Dict[str, Any], request: Request):
    current_user_id = _gateway_current_user_id(request, payload.get('user_id'))
    if not current_user_id:
        raise HTTPException(status_code=401, detail='Authentication required')

    existing = pocketbase_client.get_record('alliances', alliance_id)
    if not existing:
        raise HTTPException(status_code=404, detail='Alliance not found')

    owner_id = str(existing.get('user') or '').strip()
    staff = _normalize_relation_ids(existing.get('staff'))
    if owner_id and owner_id not in staff:
        staff.insert(0, owner_id)
    if current_user_id != owner_id and current_user_id not in staff:
        raise HTTPException(status_code=403, detail='Insufficient permissions')

    event = str(payload.get('event') or '').strip().lower()
    if len(event) < 2:
        raise HTTPException(status_code=400, detail='event is required')

    details = payload.get('payload')
    if details is not None and not isinstance(details, dict):
        raise HTTPException(status_code=400, detail='payload must be an object')

    entry = _append_alliance_log(
        alliance_id=alliance_id,
        event=event,
        actor_user_id=current_user_id,
        world=str(existing.get('world') or '').strip() or None,
        payload=details if isinstance(details, dict) else {},
    )

    return {
        'ok': True,
        'alliance_id': alliance_id,
        'log': entry,
    }


def alliance_settings_get(alliance_id: str, request: Request):
    current_user_id = _gateway_current_user_id(request)
    if not current_user_id:
        raise HTTPException(status_code=401, detail='Authentication required')

    existing = pocketbase_client.get_record('alliances', alliance_id)
    if not existing:
        raise HTTPException(status_code=404, detail='Alliance not found')

    owner_id = str(existing.get('user') or '').strip()
    members = _normalize_relation_ids(existing.get('members'))
    staff = _normalize_relation_ids(existing.get('staff'))
    if owner_id and owner_id not in members:
        members.insert(0, owner_id)
    if owner_id and owner_id not in staff:
        staff.insert(0, owner_id)

    if current_user_id not in members and current_user_id not in staff and current_user_id != owner_id:
        raise HTTPException(status_code=403, detail='Insufficient permissions')

    entry = _read_alliance_settings_entry(alliance_id)
    return {
        'ok': True,
        'alliance_id': alliance_id,
        'discord_config': entry.get('discord_config'),
        'notification_prefs': entry.get('notification_prefs'),
        'logo_url': entry.get('logo_url') or existing.get('logo_url'),
        'updated_at': entry.get('updated_at'),
    }


def alliance_settings_set(alliance_id: str, payload: Dict[str, Any], request: Request):
    current_user_id = _gateway_current_user_id(request, payload.get('user_id'))
    if not current_user_id:
        raise HTTPException(status_code=401, detail='Authentication required')

    existing = pocketbase_client.get_record('alliances', alliance_id)
    if not existing:
        raise HTTPException(status_code=404, detail='Alliance not found')

    owner_id = str(existing.get('user') or '').strip()
    staff = _normalize_relation_ids(existing.get('staff'))
    if owner_id and owner_id not in staff:
        staff.insert(0, owner_id)
    if current_user_id != owner_id and current_user_id not in staff:
        raise HTTPException(status_code=403, detail='Insufficient permissions')

    patch: Dict[str, Any] = {}
    if isinstance(payload.get('discord_config'), dict):
        patch['discord_config'] = payload.get('discord_config')
    if isinstance(payload.get('notification_prefs'), dict):
        patch['notification_prefs'] = payload.get('notification_prefs')
    if 'logo_url' in payload:
        patch['logo_url'] = payload.get('logo_url')

    if not patch:
        raise HTTPException(status_code=400, detail='Nothing to update')

    stored = _write_alliance_settings_entry(alliance_id, patch)
    if 'logo_url' in patch:
        try:
            pocketbase_client.update_record('alliances', alliance_id, {'logo_url': stored.get('logo_url')})
        except Exception:
            pass

    try:
        _append_alliance_log(
            alliance_id=alliance_id,
            event='settings_updated',
            actor_user_id=current_user_id,
            world=str(existing.get('world') or '').strip() or None,
            payload={
                'changed_sections': list(patch.keys()),
            },
        )
    except Exception:
        pass

    return {
        'ok': True,
        'alliance_id': alliance_id,
        'discord_config': stored.get('discord_config'),
        'notification_prefs': stored.get('notification_prefs'),
        'logo_url': stored.get('logo_url'),
        'updated_at': stored.get('updated_at'),
    }


def alliance_client_state_get(payload: Dict[str, Any], request: Request):
    current_user_id = _gateway_current_user_id(request, payload.get('user_id'))
    if not current_user_id:
        raise HTTPException(status_code=401, detail='Authentication required')

    entry = _read_alliance_client_state_entry(current_user_id)
    return {
        'ok': True,
        'user_id': current_user_id,
        'notifications': entry.get('notifications') if isinstance(entry.get('notifications'), list) else [],
        'member_overrides': entry.get('member_overrides') if isinstance(entry.get('member_overrides'), dict) else {},
        'updated_at': entry.get('updated_at'),
    }


def alliance_client_state_set(payload: Dict[str, Any], request: Request):
    current_user_id = _gateway_current_user_id(request, payload.get('user_id'))
    if not current_user_id:
        raise HTTPException(status_code=401, detail='Authentication required')

    patch: Dict[str, Any] = {}
    if 'notifications' in payload:
        if not isinstance(payload.get('notifications'), list):
            raise HTTPException(status_code=400, detail='notifications must be an array')
        patch['notifications'] = payload.get('notifications')
    if 'member_overrides' in payload:
        if not isinstance(payload.get('member_overrides'), dict):
            raise HTTPException(status_code=400, detail='member_overrides must be an object')
        patch['member_overrides'] = payload.get('member_overrides')

    if not patch:
        raise HTTPException(status_code=400, detail='Nothing to update')

    updated = _write_alliance_client_state_entry(current_user_id, patch)
    return {
        'ok': True,
        'user_id': current_user_id,
        'notifications': updated.get('notifications') if isinstance(updated.get('notifications'), list) else [],
        'member_overrides': updated.get('member_overrides') if isinstance(updated.get('member_overrides'), dict) else {},
        'updated_at': updated.get('updated_at'),
    }


def alliance_discord_resources(alliance_id: str, request: Request, server_id: Optional[str] = None):
    current_user_id = _gateway_current_user_id(request)
    if not current_user_id:
        raise HTTPException(status_code=401, detail='Authentication required')

    existing = pocketbase_client.get_record('alliances', alliance_id)
    if not existing:
        raise HTTPException(status_code=404, detail='Alliance not found')

    owner_id = str(existing.get('user') or '').strip()
    members = _normalize_relation_ids(existing.get('members'))
    staff = _normalize_relation_ids(existing.get('staff'))
    if owner_id and owner_id not in members:
        members.insert(0, owner_id)
    if owner_id and owner_id not in staff:
        staff.insert(0, owner_id)

    if current_user_id not in members and current_user_id not in staff and current_user_id != owner_id:
        raise HTTPException(status_code=403, detail='Insufficient permissions')

    settings_entry = _read_alliance_settings_entry(alliance_id)
    discord_cfg = settings_entry.get('discord_config') if isinstance(settings_entry.get('discord_config'), dict) else {}
    selected_server_id = str(server_id or discord_cfg.get('serverId') or '').strip()
    selected_server_name = str(discord_cfg.get('serverName') or '').strip()

    bot_token = _discord_bot_token_from_config()
    guilds = _discord_list_guilds(bot_token)

    if not guilds and selected_server_id:
        guilds = [{'id': selected_server_id, 'name': selected_server_name or f'Server {selected_server_id[:6]}'}]

    if not selected_server_id and guilds:
        selected_server_id = str(guilds[0].get('id') or '')
        selected_server_name = str(guilds[0].get('name') or '')

    channels = _discord_list_channels(bot_token, selected_server_id) if selected_server_id else []
    roles = _discord_list_roles(bot_token, selected_server_id) if selected_server_id else []

    return {
        'ok': True,
        'alliance_id': alliance_id,
        'bot_connected': bool(bot_token),
        'invite_url': str(discord_cfg.get('botInviteUrl') or _default_discord_bot_invite_url()),
        'guilds': guilds,
        'selected_server_id': selected_server_id or None,
        'channels': channels,
        'roles': roles,
    }


def _find_fm_user_by_email(email: str):
    try:
        resp = pocketbase_client.get_records('fm_users')
        items = resp.get('items') if isinstance(resp, dict) else resp
        for it in items or []:
            if it.get('email','').lower() == email.lower():
                return it
    except Exception:
        return None
    return None


def _find_airline_by_user(fm_user_id: Optional[str], email: Optional[str]):
    try:
        resp = pocketbase_client.get_records('airlines')
        items = resp.get('items') if isinstance(resp, dict) else resp
        for it in items or []:
            # check linked user field
            if fm_user_id and (it.get('user') == fm_user_id or (isinstance(it.get('user'), dict) and it.get('user', {}).get('id') == fm_user_id)):
                return it
            # or check email field if present
            if email and (it.get('user_email') == email or it.get('ownerEmail') == email or it.get('email') == email):
                return it
    except Exception:
        return None
    return None


@app.get('/api/dashboard')
def api_dashboard(email: Optional[str] = None):
    """Return dashboard summary for a user/email."""
    if not email:
        raise HTTPException(status_code=400, detail='email required')

    fm_user = _find_fm_user_by_email(email)
    fm_user_id = None
    if isinstance(fm_user, dict):
        fm_user_id = fm_user.get('id')
    elif isinstance(fm_user, str):
        fm_user_id = fm_user

    airline = _find_airline_by_user(fm_user_id, email)

    # Build a minimal dashboard response
    dashboard = {
        'user': fm_user,
        'airline': airline,
        'stats': {
            'cash': airline.get('balance') if isinstance(airline, dict) and airline.get('balance') is not None else 10000000,
            'dailyProfit': airline.get('dailyProfit') if isinstance(airline, dict) and airline.get('dailyProfit') is not None else 0,
            'dailyExpenses': airline.get('dailyExpenses') if isinstance(airline, dict) and airline.get('dailyExpenses') is not None else 0,
            'fleetCount': 0,
            'routesCount': 0,
        }
    }

    # Try to count fleet and routes from PocketBase
    try:
        fleet_resp = pocketbase_client.get_records('aircraft_world')
        fleet_items = fleet_resp.get('items') if isinstance(fleet_resp, dict) else fleet_resp
        if isinstance(airline, dict) and airline.get('id'):
            dashboard['stats']['fleetCount'] = len([i for i in (fleet_items or []) if i.get('airline') == airline.get('id') or i.get('owner') == airline.get('id')])
        else:
            dashboard['stats']['fleetCount'] = len(fleet_items or [])
    except Exception:
        dashboard['stats']['fleetCount'] = 0

    try:
        routes_resp = pocketbase_client.get_records('routes')
        routes_items = routes_resp.get('items') if isinstance(routes_resp, dict) else routes_resp
        if isinstance(airline, dict) and airline.get('id'):
            dashboard['stats']['routesCount'] = len([r for r in (routes_items or []) if r.get('airline') == airline.get('id') or r.get('owner') == airline.get('id')])
        else:
            dashboard['stats']['routesCount'] = len(routes_items or [])
    except Exception:
        dashboard['stats']['routesCount'] = 0

    return dashboard


@app.get('/api/fleet')
def api_fleet(email: Optional[str] = None, airlineId: Optional[str] = None):
    # Return fleet for an airline (by email or airlineId)
    fm_user = None
    if email:
        fm_user = _find_fm_user_by_email(email)
        fm_user = fm_user if isinstance(fm_user, dict) else None

    airline = None
    if airlineId:
        try:
            resp = pocketbase_client.get_records('aircraft_world')
            items = resp.get('items') if isinstance(resp, dict) else resp
            return [i for i in (items or []) if i.get('airline') == airlineId or i.get('owner') == airlineId]
        except Exception as e:
            raise HTTPException(status_code=502, detail=f'PocketBase fleet read failed: {e}')
    if fm_user:
        airline = _find_airline_by_user(fm_user.get('id'), fm_user.get('email'))
    if airline:
        try:
            resp = pocketbase_client.get_records('aircraft_world')
            items = resp.get('items') if isinstance(resp, dict) else resp
            return [i for i in (items or []) if i.get('airline') == (airline.get('id') if isinstance(airline, dict) else airline)]
        except Exception as e:
            raise HTTPException(status_code=502, detail=f'PocketBase fleet read failed: {e}')

    # Default: return empty
    return []


@app.post('/api/aircraft/purchase')
def api_aircraft_purchase(payload: PurchasePayload):
    """Purchase an aircraft: create `aircraft_world` record and decrement airline `balance`.

    Requires that the airline exists in the PocketBase `airlines` collection. If the airline has
    a numeric `balance` field it will be checked and decremented by `price`. The price should
    be provided in the payload or resolved from `aircraft_models` collection via `modelId`.
    """
    # fetch airline
    try:
        airline = pocketbase_client.get_record('airlines', payload.airlineId)
    except Exception as e:
        raise HTTPException(status_code=404, detail=f'Airline not found: {e}')

    # resolve price
    price = payload.price
    if price is None and payload.modelId:
        try:
            model = pocketbase_client.get_record('aircraft_models', payload.modelId)
            price = float(model.get('price') or 0)
            if not payload.modelName:
                payload.modelName = model.get('name')
        except Exception:
            price = price or 0

    if price is None:
        raise HTTPException(status_code=400, detail='Price must be provided or resolvable from modelId')

    # check balance if present
    balance = None
    try:
        if isinstance(airline, dict):
            b = airline.get('balance')
            if b is not None:
                balance = float(b)
    except Exception:
        balance = None

    if balance is not None and balance < price:
        raise HTTPException(status_code=400, detail='Insufficient airline balance')

    # create aircraft_world record
    aircraft_payload = {
        'airline': payload.airlineId,
        'model_id': payload.modelId or '',
        'model_name': payload.modelName or '',
        'price': price,
        'status': 'active',
        'bought_at': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
    }
    if payload.serverId:
        aircraft_payload['serverId'] = payload.serverId

    # Normalise payload to dict for optional fields like seatConfig/addons
    try:
        payload_dict = payload.dict() if hasattr(payload, 'dict') else dict(payload)
    except Exception:
        payload_dict = {}

    # attach seat configuration and addons if provided
    try:
        seat_cfg = payload_dict.get('seatConfig') or payload_dict.get('seat_configuration')
        if isinstance(seat_cfg, str):
            try:
                seat_cfg = json.loads(seat_cfg)
            except Exception:
                pass
        if seat_cfg:
            aircraft_payload['seat_configuration'] = seat_cfg
    except Exception:
        pass

    try:
        addons = payload_dict.get('addons')
        if isinstance(addons, str):
            try:
                addons = json.loads(addons)
            except Exception:
                pass
        if addons:
            aircraft_payload['addons'] = addons
    except Exception:
        pass

    # If a modelId is provided, try to resolve the aircraft type record from PB
    type_rec = None
    if payload.modelId:
        try:
            type_rec = pocketbase_client.get_record('aircraft_types', payload.modelId)
        except Exception:
            type_rec = None

    # Prepare payload matching PocketBase `aircraft_world` schema (if present)
    # Map to relation field names used in PB: airline_id, type_id, world_id
    pb_payload = {
        'airline_id': payload.airlineId,
        'type_id': payload.modelId or '',
        'price': price,
        'status': 'available',
    }
    # Prefer model name from resolved type record if available
    if type_rec and not payload.modelName:
        pb_payload['model_name'] = type_rec.get('model') or type_rec.get('name') or ''
    else:
        pb_payload['model_name'] = payload.modelName or ''
    if payload.serverId:
        pb_payload['world_id'] = payload.serverId
    # attach seat configuration and addons into PB payload as extra fields (if collection allows JSON)
    if 'seat_configuration' in aircraft_payload:
        pb_payload['seat_configuration'] = aircraft_payload.get('seat_configuration')
    if 'addons' in aircraft_payload:
        pb_payload['addons'] = aircraft_payload.get('addons')

    # If we resolved an aircraft type, include some of its numeric fields to help PB schema
    if type_rec:
        try:
            # numeric fields
            for k in ('seats','range_km','cruise_speed_kts','fuel_burn_per_hr','base_acquisition_cost','turnaround','production_start_year','production_end_year'):
                if k in type_rec:
                    # map field names as-is (collection schema should accept these or ignore unknowns)
                    pb_payload[k] = type_rec.get(k)
            # ensure price defaults to base_acquisition_cost if not provided
            if (price is None or price == 0) and type_rec.get('base_acquisition_cost'):
                try:
                    pb_payload['price'] = float(type_rec.get('base_acquisition_cost'))
                    price = pb_payload['price']
                except Exception:
                    pass
        except Exception:
            pass
    # Ensure registration and world relation fields match PB schema expectations
    try:
        if payload.serverId:
            pb_payload['world_id'] = payload.serverId

        # Determine registration based on chosen initial hub (prefer hub iata, then airline iata)
        reg_code = None
        try:
            hub = payload_dict.get('hub') or payload_dict.get('home_base') or payload_dict.get('hub_iata') or payload_dict.get('headquarters') or payload_dict.get('serverId')
            if hub:
                # If hub looks like IATA (3 letters), use it directly
                if isinstance(hub, str) and len(hub) == 3 and hub.isalpha():
                    reg_code = hub.upper()
                else:
                    # Try resolving as a PocketBase airport record id
                    try:
                        rec = pocketbase_client.get_record('airports', str(hub))
                        reg_code = (rec.get('iata_code') or rec.get('iata') or rec.get('code'))
                        if reg_code:
                            reg_code = reg_code.upper()
                    except Exception:
                        reg_code = None
        except Exception:
            reg_code = None

        # Fallback to airline iata if available
        if not reg_code:
            try:
                if isinstance(airline, dict):
                    reg_code = airline.get('iata') or airline.get('iata_code') or (airline.get('airline') and airline.get('airline', {}).get('iata'))
                    if reg_code:
                        reg_code = reg_code.upper()
            except Exception:
                reg_code = None

        # Use country-aware registration generator
        try:
            pb_payload['registration'] = _generate_registration(payload_dict, airline)
        except Exception:
            # fallback simple timestamp-based registration
            try:
                pb_payload['registration'] = f"REG-{int(time.time()) % 1000000}"
            except Exception:
                pb_payload['registration'] = f"REG-{int(time.time())}"
    except Exception:
        pass

    # PocketBase-only create
    try:
        created = pocketbase_client.create_record('aircraft_world', pb_payload)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Failed to create aircraft record in PocketBase: {e}')

    # attempt to decrement airline balance
    if balance is not None:
        new_balance = balance - price
        try:
            updated_airline = pocketbase_client.update_record('airlines', payload.airlineId, {'balance': new_balance})
            return {'aircraft': created, 'airline': updated_airline}
        except Exception as e:
            # rollback/mark aircraft cancelled if possible
            try:
                pocketbase_client.update_record('aircraft_world', created.get('id'), {'status': 'cancelled', 'note': 'Balance update failed'})
            except Exception:
                pass
            raise HTTPException(status_code=500, detail=f'Failed to update airline balance: {e}')

    # if balance not present, just return created aircraft and current airline record
    return {'aircraft': created, 'airline': airline}


@app.get('/api/routes')
def api_routes(email: Optional[str] = None, airlineId: Optional[str] = None):
    # Return routes for an airline
    fm_user = None
    if email:
        fm_user = _find_fm_user_by_email(email)
        fm_user = fm_user if isinstance(fm_user, dict) else None

    if airlineId:
        try:
            resp = pocketbase_client.get_records('routes')
            items = resp.get('items') if isinstance(resp, dict) else resp
            return [r for r in (items or []) if r.get('airline') == airlineId or r.get('owner') == airlineId]
        except Exception as e:
            raise HTTPException(status_code=502, detail=f'PocketBase routes read failed: {e}')

    airline = None
    if fm_user:
        airline = _find_airline_by_user(fm_user.get('id'), fm_user.get('email'))
    if airline:
        try:
            resp = pocketbase_client.get_records('routes')
            items = resp.get('items') if isinstance(resp, dict) else resp
            return [r for r in (items or []) if r.get('airline') == (airline.get('id') if isinstance(airline, dict) else airline)]
        except Exception as e:
            raise HTTPException(status_code=502, detail=f'PocketBase routes read failed: {e}')

    # Enrich routes with assigned aircraft details (seat counts, config)
    try:
        # load all aircraft once
        try:
            aw_resp = pocketbase_client.get_records('aircraft_world')
            aw_items = aw_resp.get('items') if isinstance(aw_resp, dict) else aw_resp
        except Exception:
            aw_items = []

        def _enrich(r):
            assigned = []
            for a in (aw_items or []):
                if str(a.get('current_route') or a.get('route') or '') == str(r.get('id')):
                    # resolve type and config
                    type_rec = None
                    cfg = None
                    try:
                        if a.get('modelId'):
                            type_rec = pocketbase_client.get_record('aircraft_types', a.get('modelId'))
                    except Exception:
                        type_rec = None
                    try:
                        # aircraft may reference an aircraft_configs id
                        cfg_id = a.get('configId') or a.get('aircraft_config_id') or a.get('seat_config_id')
                        if cfg_id:
                            cfg = pocketbase_client.get_record('aircraft_configs', cfg_id)
                    except Exception:
                        cfg = None
                    seats = _get_aircraft_seat_count(a, type_rec)
                    assigned.append({'aircraft': a, 'type': type_rec, 'config': cfg, 'seats': seats})
            out = dict(r)
            out['assignedAircraft'] = assigned
            out['assignedSeats'] = sum([int(x.get('seats') or 0) for x in assigned])
            return out

    except Exception:
        return []


    @app.post('/api/aircraft/assign')
    def api_assign_aircraft(payload: dict):
        """Assign an aircraft to a route. Payload: {aircraftId, routeId} """
        aid = payload.get('aircraftId') or payload.get('aircraft_id')
        rid = payload.get('routeId') or payload.get('route_id') or payload.get('route')
        if not aid or not rid:
            raise HTTPException(status_code=400, detail='aircraftId and routeId required')
        try:
            updated = pocketbase_client.update_record('aircraft_world', aid, {'current_route': str(rid)})
            return {'assigned': True, 'aircraft': updated}
        except Exception as e:
            raise HTTPException(status_code=502, detail=f'PocketBase assign failed: {e}')


    @app.post('/api/aircraft/unassign')
    def api_unassign_aircraft(payload: dict):
        """Unassign an aircraft from any route. Payload: {aircraftId} """
        aid = payload.get('aircraftId') or payload.get('aircraft_id')
        if not aid:
            raise HTTPException(status_code=400, detail='aircraftId required')
        try:
            # set to empty string or remove field (PB patch)
            updated = pocketbase_client.update_record('aircraft_world', aid, {'current_route': ''})
            return {'unassigned': True, 'aircraft': updated}
        except Exception as e:
            raise HTTPException(status_code=502, detail=f'PocketBase unassign failed: {e}')


    @app.post('/api/aircraft/assign_auto')
    def api_assign_auto(payload: dict):
        """Auto-assign available aircraft to a route until required capacity met.
        Payload: {routeId, airlineId (optional), requiredSeats (optional)}
        """
        rid = payload.get('routeId') or payload.get('route_id') or payload.get('route')
        airlineId = payload.get('airlineId') or payload.get('airline_id')
        req = int(payload.get('requiredSeats') or 0)
        if not rid:
            raise HTTPException(status_code=400, detail='routeId required')
        # fetch route
        try:
            route = pocketbase_client.get_record('routes', rid)
        except Exception:
            route = None
        if not route:
            raise HTTPException(status_code=404, detail='Route not found')
        # determine required seats from demand if not provided
        if req <= 0:
            try:
                # try airport_demand
                resp = pocketbase_client.get_records('airport_demand')
                items = resp.get('items') if isinstance(resp, dict) else resp
                demand = 0
                for it in (items or []):
                    if str(it.get('route') or it.get('route_id') or '') == str(rid) or (
                        str(it.get('origin') or '').upper() == str(route.get('origin') or '').upper() and
                        str(it.get('destination') or '').upper() == str(route.get('destination') or '').upper()):
                        demand = float(it.get('passengers') or it.get('demand') or 0)
                        break
                if demand:
                    req = int(math.ceil(demand))
            except Exception:
                req = req or 100

        # gather available aircraft
        available = []
        try:
            aw_resp = pocketbase_client.get_records('aircraft_world')
            aw_items = aw_resp.get('items') if isinstance(aw_resp, dict) else aw_resp
        except Exception:
            aw_items = []

        for a in (aw_items or []):
            if a.get('status') and a.get('status') != 'active':
                continue
            if a.get('current_route'):
                continue
            if airlineId and str(a.get('airline') or a.get('airlineId')) != str(airlineId):
                continue
            # resolve seats
            try:
                type_rec = None
                if a.get('modelId'):
                    try:
                        type_rec = pocketbase_client.get_record('aircraft_types', a.get('modelId'))
                    except Exception:
                        type_rec = None
                seats = _get_aircraft_seat_count(a, type_rec)
            except Exception:
                seats = 0
            available.append({'aircraft': a, 'seats': seats})

        # sort by seats descending
        available.sort(key=lambda x: x.get('seats', 0), reverse=True)
        assigned = []
        seats_alloc = 0
        for item in available:
            if seats_alloc >= req:
                break
            a = item['aircraft']
            try:
                pocketbase_client.update_record('aircraft_world', a.get('id'), {'current_route': str(rid)})
                assigned.append(a)
                seats_alloc += int(item.get('seats') or 0)
            except Exception:
                continue

        return {'routeId': rid, 'requestedSeats': req, 'assignedCount': len(assigned), 'assignedSeats': seats_alloc, 'assigned': assigned}

    # Filter and enrich like original logic returned
    results = []
    # reuse existing selection logic above by recomputing allowed routes
    try:
        resp = pocketbase_client.get_records('routes')
        items = resp.get('items') if isinstance(resp, dict) else resp
    except Exception:
        items = []

    for r in (items or []):
        if airlineId and (r.get('airline') != airlineId and r.get('owner') != airlineId and r.get('airlineId') != airlineId):
            continue
        results.append(_enrich(r))

    return results


@app.post('/api/routes')
def api_create_route(payload: dict):
    """Create a route record in PocketBase `routes` collection."""
    try:
        # If frontend sent slots_info as a JSON string, parse it so PB stores structured data
        if isinstance(payload.get('slots_info'), str):
            try:
                payload['slots_info'] = json.loads(payload['slots_info'])
            except Exception:
                # leave as-is if parsing fails
                pass

        # attempt to create in PocketBase
        created = pocketbase_client.create_record('routes', payload)
        return {'route': created}
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Failed to create route in PocketBase: {e}')


@app.get('/api/aircraft_configs')
def api_list_aircraft_configs(airlineId: Optional[str] = None, email: Optional[str] = None):
    """List aircraft seat configurations from PocketBase."""
    try:
        resp = pocketbase_client.get_records('aircraft_configs')
        items = resp.get('items') if isinstance(resp, dict) else resp
        results = []
        for it in (items or []):
            # filter by airlineId or email if provided
            if airlineId and (str(it.get('airlineId') or it.get('airline') or '') != str(airlineId)):
                continue
            if email:
                # try to match ownerEmail or nested user email
                if not (it.get('ownerEmail') == email or (isinstance(it.get('user'), dict) and it.get('user', {}).get('email') == email)):
                    continue
            results.append(it)
        return results
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Failed to list aircraft configs from PocketBase: {e}')


@app.post('/api/aircraft_configs')
def api_create_aircraft_config(payload: dict):
    try:
        # normalize config field if string
        if isinstance(payload.get('config'), str):
            try:
                payload['config'] = json.loads(payload['config'])
            except Exception:
                pass
        created = pocketbase_client.create_record('aircraft_configs', payload)
        return {'config': created}
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Failed to create aircraft config in PocketBase: {e}')


@app.patch('/api/aircraft_configs/{config_id}')
def api_update_aircraft_config(config_id: str, payload: dict):
    try:
        if isinstance(payload.get('config'), str):
            try:
                payload['config'] = json.loads(payload['config'])
            except Exception:
                pass
        updated = pocketbase_client.update_record('aircraft_configs', config_id, payload)
        return {'config': updated}
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Failed to update aircraft config in PocketBase: {e}')


@app.post('/api/register_full')
def register_full(payload: FullRegisterPayload):
    """Register fm_user and create an airline record in PocketBase using schema fields from PB collections."""
    try:
        pb_user = None
        pb_user_id = None
        email_norm = str(payload.email or '').strip().lower()
        auth = None
        user_auth_token = None

        try:
            pb_user = pocketbase_client.create_user(
                payload.email,
                payload.password,
                {
                    'username': payload.nickname,
                    'emailVisibility': True,
                }
            )
            pb_user_id = pb_user.get('id') if isinstance(pb_user, dict) else None
            if not pb_user_id:
                raise Exception('fm_users record id not returned')
        except Exception as create_err:
            err_text = str(create_err)
            duplicate_email = (
                'validation_not_unique' in err_text
                and ('email' in err_text.lower())
            )
            if not duplicate_email:
                raise

            # Existing user flow: verify credentials and reuse record id.
            existing_users = _get_items(
                pocketbase_client.get_records(
                    'fm_users',
                    params={'perPage': 1, 'filter': f'email = "{email_norm}"'}
                )
            )
            if not existing_users:
                raise HTTPException(status_code=409, detail='Email is already registered')

            existing_user = existing_users[0]
            pb_user_id = str(existing_user.get('id') or '')
            if not pb_user_id:
                raise HTTPException(status_code=409, detail='Email is already registered')

            # Ensure caller owns this account.
            try:
                auth = pocketbase_client.auth_with_password(email_norm, payload.password)
                user_auth_token = str((auth or {}).get('token') or '') or None
            except Exception:
                raise HTTPException(status_code=401, detail='Email already exists. Invalid password for existing account')

            pb_user = existing_user

        if not payload.headquarters:
            raise HTTPException(status_code=400, detail='headquarters (airport id) is required')

        headquarters_ref = str(payload.headquarters).strip()
        if len(headquarters_ref) == 3 and headquarters_ref.isalpha():
            iata = headquarters_ref.upper()
            try:
                airports = _get_items(
                    pocketbase_client.get_records(
                        'airports',
                        params={'perPage': 1, 'filter': f'iata_code = "{iata}"'}
                    )
                )
                if airports and airports[0].get('id'):
                    headquarters_ref = str(airports[0].get('id'))
                else:
                    raise HTTPException(status_code=400, detail=f'Airport not found for IATA: {iata}')
            except HTTPException:
                raise
            except Exception as e:
                raise HTTPException(status_code=502, detail=f'Failed to resolve headquarters airport: {e}')

        world_id = _resolve_world_id(payload.serverId)
        if not world_id:
            raise HTTPException(status_code=400, detail='Valid world/server is required')

        # Idempotent recovery: if airline already exists for this user+world, return it.
        existing_airlines = _get_items(
            pocketbase_client.get_records(
                'airlines',
                params={'perPage': 1, 'filter': f'user = "{pb_user_id}" && world = "{world_id}"'}
            )
        )
        if existing_airlines:
            if auth is None:
                try:
                    auth = pocketbase_client.auth_with_password(payload.nickname, payload.password)
                except Exception:
                    try:
                        auth = pocketbase_client.auth_with_password(payload.email, payload.password)
                    except Exception:
                        auth = None
                user_auth_token = str((auth or {}).get('token') or '') or user_auth_token
            return {'fm_user': pb_user, 'airline': existing_airlines[0], 'auth': auth}

        logo_url_value = None
        raw_logo_url = str(payload.logo_url or '').strip()
        if raw_logo_url:
            try:
                parsed_logo = urlparse(raw_logo_url)
                if parsed_logo.scheme in ('http', 'https') and parsed_logo.netloc:
                    logo_url_value = raw_logo_url
            except Exception:
                logo_url_value = None

        airline_payload = {
            'user': pb_user_id,
            'world': world_id,
            'name': payload.airlineName,
            'iata_code': (payload.iata_code or '').upper(),
            'icao_code': (payload.icao_code or '').upper(),
            'headquarters': headquarters_ref,
            'logo_url': logo_url_value,
            'balance': 10000000,
            'status': 'active',
        }
        if auth is None:
            try:
                auth = pocketbase_client.auth_with_password(payload.nickname, payload.password)
            except Exception:
                try:
                    auth = pocketbase_client.auth_with_password(payload.email, payload.password)
                except Exception:
                    auth = None
            user_auth_token = str((auth or {}).get('token') or '') or user_auth_token

        airline = pocketbase_client.create_record('airlines', airline_payload, auth_token=user_auth_token)

        if auth is None:
            try:
                auth = pocketbase_client.auth_with_password(payload.nickname, payload.password)
            except Exception:
                try:
                    auth = pocketbase_client.auth_with_password(payload.email, payload.password)
                except Exception:
                    auth = None

        return {'fm_user': pb_user, 'airline': airline, 'auth': auth}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'PocketBase register_full failed: {e}')



