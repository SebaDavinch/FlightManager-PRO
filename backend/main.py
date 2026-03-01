from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import json
import os
import time
import threading
import datetime
from dateutil import parser
from dotenv import load_dotenv
from . import pocketbase_client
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
from urllib.parse import quote

BASE_DIR = os.path.dirname(__file__)
load_dotenv(os.path.join(BASE_DIR, '.env'))

BASE_DIR = os.path.dirname(__file__)
DATA_FILE = os.path.join(BASE_DIR, 'data.json')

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


@app.on_event('startup')
def startup_restore_worlds():
    """On API startup, restore running world timers both from local `data.json` and from PocketBase if admin token present."""
    # Restore local worlds
    try:
        data = read_data()
        ws = data.get('worlds_states', {})
        for world_id, state in (ws.items() if isinstance(ws, dict) else []):
            try:
                paused = bool(state.get('paused', True))
                if not paused:
                    # start local thread if not already running
                    if world_id in _game_threads and _game_threads[world_id].is_alive():
                        continue
                    interval = int(state.get('tick_interval_minutes', state.get('turn_minutes', 30))) * 60
                    stop_event = threading.Event()
                    _game_thread_stops[world_id] = stop_event
                    t = threading.Thread(target=_game_loop, args=(world_id, interval), daemon=True)
                    _game_threads[world_id] = t
                    t.start()
            except Exception:
                continue
    except Exception:
        pass

    # Restore PB-driven worlds if admin token provided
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

def read_data():
    if not os.path.exists(DATA_FILE):
        return {"company": None, "worlds": []}
    with open(DATA_FILE, 'r', encoding='utf-8') as f:
        return json.load(f)

def write_data(data):
    with open(DATA_FILE, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

@app.get('/api/state')
def get_state():
    return read_data()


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
    {'model': 'Douglas DC-6B', 'manufacturer': 'Douglas', 'seats': 86, 'range_km': 7400, 'cruise_speed_kts': 280, 'fuel_burn_per_hr': 1800, 'base_acquisition_cost': 2800000, 'production_start_year': 1947, 'production_end_year': 1958, 'lifespan_years': 28},
    {'model': 'Ilyushin Il-14', 'manufacturer': 'Ilyushin', 'seats': 36, 'range_km': 2550, 'cruise_speed_kts': 190, 'fuel_burn_per_hr': 900, 'base_acquisition_cost': 1400000, 'production_start_year': 1954, 'production_end_year': 1959, 'lifespan_years': 24},
    {'model': 'Boeing 707-320', 'manufacturer': 'Boeing', 'seats': 174, 'range_km': 9200, 'cruise_speed_kts': 525, 'fuel_burn_per_hr': 5200, 'base_acquisition_cost': 9500000, 'production_start_year': 1958, 'production_end_year': 1979, 'lifespan_years': 26},
    {'model': 'Douglas DC-8-62', 'manufacturer': 'Douglas', 'seats': 189, 'range_km': 10800, 'cruise_speed_kts': 500, 'fuel_burn_per_hr': 5000, 'base_acquisition_cost': 11000000, 'production_start_year': 1959, 'production_end_year': 1972, 'lifespan_years': 26},
    {'model': 'Boeing 727-200', 'manufacturer': 'Boeing', 'seats': 149, 'range_km': 4400, 'cruise_speed_kts': 480, 'fuel_burn_per_hr': 3600, 'base_acquisition_cost': 7600000, 'production_start_year': 1963, 'production_end_year': 1984, 'lifespan_years': 25},
    {'model': 'Tupolev Tu-134A', 'manufacturer': 'Tupolev', 'seats': 72, 'range_km': 3100, 'cruise_speed_kts': 430, 'fuel_burn_per_hr': 2200, 'base_acquisition_cost': 4200000, 'production_start_year': 1966, 'production_end_year': 1989, 'lifespan_years': 24},
    {'model': 'Boeing 737-200', 'manufacturer': 'Boeing', 'seats': 115, 'range_km': 3500, 'cruise_speed_kts': 420, 'fuel_burn_per_hr': 2500, 'base_acquisition_cost': 5200000, 'production_start_year': 1968, 'production_end_year': 1988, 'lifespan_years': 24},
    {'model': 'Airbus A300B4', 'manufacturer': 'Airbus', 'seats': 266, 'range_km': 7500, 'cruise_speed_kts': 470, 'fuel_burn_per_hr': 5400, 'base_acquisition_cost': 16500000, 'production_start_year': 1972, 'production_end_year': 2007, 'lifespan_years': 26},
    {'model': 'Tupolev Tu-154M', 'manufacturer': 'Tupolev', 'seats': 164, 'range_km': 6600, 'cruise_speed_kts': 510, 'fuel_burn_per_hr': 4100, 'base_acquisition_cost': 8900000, 'production_start_year': 1972, 'production_end_year': 2013, 'lifespan_years': 24},
    {'model': 'Yakovlev Yak-42D', 'manufacturer': 'Yakovlev', 'seats': 120, 'range_km': 4000, 'cruise_speed_kts': 430, 'fuel_burn_per_hr': 2700, 'base_acquisition_cost': 6100000, 'production_start_year': 1980, 'production_end_year': 2003, 'lifespan_years': 24},
    {'model': 'Airbus A310-300', 'manufacturer': 'Airbus', 'seats': 220, 'range_km': 9600, 'cruise_speed_kts': 480, 'fuel_burn_per_hr': 4700, 'base_acquisition_cost': 21000000, 'production_start_year': 1983, 'production_end_year': 1998, 'lifespan_years': 25},
    {'model': 'Boeing 757-200', 'manufacturer': 'Boeing', 'seats': 200, 'range_km': 7200, 'cruise_speed_kts': 470, 'fuel_burn_per_hr': 4200, 'base_acquisition_cost': 25500000, 'production_start_year': 1982, 'production_end_year': 2004, 'lifespan_years': 25},
    {'model': 'Airbus A320-200', 'manufacturer': 'Airbus', 'seats': 150, 'range_km': 6150, 'cruise_speed_kts': 455, 'fuel_burn_per_hr': 2600, 'base_acquisition_cost': 32000000, 'production_start_year': 1988, 'production_end_year': 2026, 'lifespan_years': 27},
    {'model': 'Boeing 737-400', 'manufacturer': 'Boeing', 'seats': 146, 'range_km': 3850, 'cruise_speed_kts': 430, 'fuel_burn_per_hr': 2700, 'base_acquisition_cost': 28000000, 'production_start_year': 1988, 'production_end_year': 2000, 'lifespan_years': 24},
    {'model': 'McDonnell Douglas MD-11', 'manufacturer': 'McDonnell Douglas', 'seats': 293, 'range_km': 12600, 'cruise_speed_kts': 500, 'fuel_burn_per_hr': 7900, 'base_acquisition_cost': 62000000, 'production_start_year': 1990, 'production_end_year': 2000, 'lifespan_years': 24},
    {'model': 'Airbus A330-300', 'manufacturer': 'Airbus', 'seats': 300, 'range_km': 11300, 'cruise_speed_kts': 470, 'fuel_burn_per_hr': 5600, 'base_acquisition_cost': 88000000, 'production_start_year': 1994, 'production_end_year': 2026, 'lifespan_years': 26},
    {'model': 'Airbus A321-200', 'manufacturer': 'Airbus', 'seats': 185, 'range_km': 5950, 'cruise_speed_kts': 450, 'fuel_burn_per_hr': 2900, 'base_acquisition_cost': 42000000, 'production_start_year': 1994, 'production_end_year': 2026, 'lifespan_years': 27},
    {'model': 'Boeing 777-200ER', 'manufacturer': 'Boeing', 'seats': 314, 'range_km': 14200, 'cruise_speed_kts': 490, 'fuel_burn_per_hr': 6900, 'base_acquisition_cost': 132000000, 'production_start_year': 1995, 'production_end_year': 2020, 'lifespan_years': 27},
    {'model': 'Boeing 737-800', 'manufacturer': 'Boeing', 'seats': 162, 'range_km': 5400, 'cruise_speed_kts': 445, 'fuel_burn_per_hr': 2550, 'base_acquisition_cost': 47000000, 'production_start_year': 1998, 'production_end_year': 2026, 'lifespan_years': 27},
    {'model': 'Boeing 787-8', 'manufacturer': 'Boeing', 'seats': 242, 'range_km': 13620, 'cruise_speed_kts': 488, 'fuel_burn_per_hr': 5100, 'base_acquisition_cost': 138000000, 'production_start_year': 2011, 'production_end_year': 2026, 'lifespan_years': 28},
    {'model': 'Airbus A350-900', 'manufacturer': 'Airbus', 'seats': 325, 'range_km': 15000, 'cruise_speed_kts': 488, 'fuel_burn_per_hr': 5300, 'base_acquisition_cost': 155000000, 'production_start_year': 2014, 'production_end_year': 2026, 'lifespan_years': 30},
    {'model': 'Airbus A320neo', 'manufacturer': 'Airbus', 'seats': 165, 'range_km': 6500, 'cruise_speed_kts': 450, 'fuel_burn_per_hr': 2200, 'base_acquisition_cost': 52000000, 'production_start_year': 2016, 'production_end_year': 2026, 'lifespan_years': 30},
    {'model': 'Boeing 737 MAX 8', 'manufacturer': 'Boeing', 'seats': 178, 'range_km': 6570, 'cruise_speed_kts': 450, 'fuel_burn_per_hr': 2250, 'base_acquisition_cost': 56000000, 'production_start_year': 2017, 'production_end_year': 2026, 'lifespan_years': 30},
    {'model': 'Airbus A321neo', 'manufacturer': 'Airbus', 'seats': 206, 'range_km': 7400, 'cruise_speed_kts': 452, 'fuel_burn_per_hr': 2450, 'base_acquisition_cost': 62000000, 'production_start_year': 2017, 'production_end_year': 2026, 'lifespan_years': 30},
    {'model': 'Embraer E195-E2', 'manufacturer': 'Embraer', 'seats': 132, 'range_km': 4815, 'cruise_speed_kts': 450, 'fuel_burn_per_hr': 1800, 'base_acquisition_cost': 43000000, 'production_start_year': 2019, 'production_end_year': 2026, 'lifespan_years': 28},
    {'model': 'Airbus A321XLR', 'manufacturer': 'Airbus', 'seats': 195, 'range_km': 8700, 'cruise_speed_kts': 452, 'fuel_burn_per_hr': 2500, 'base_acquisition_cost': 67000000, 'production_start_year': 2024, 'production_end_year': 2026, 'lifespan_years': 30},
    {'model': 'COMAC C919', 'manufacturer': 'COMAC', 'seats': 158, 'range_km': 5555, 'cruise_speed_kts': 445, 'fuel_burn_per_hr': 2300, 'base_acquisition_cost': 50000000, 'production_start_year': 2023, 'production_end_year': 2026, 'lifespan_years': 28},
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
    """Get or update per-world fuel index state.

    The index behaves like a random walk around 100 and is persisted in local
    data.json under `fuel_index_states` to avoid schema dependency on PB.
    """
    world_key = _fuel_world_key(world)
    data = read_data()
    store = data.setdefault('fuel_index_states', {})
    state = store.get(world_key)
    if not isinstance(state, dict):
        state = {
            'index': DEFAULT_FUEL_INDEX,
            'last_change_pct': 0.0,
            'updated_at': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
        }

    if advance:
        delta_pct = random.uniform(-FUEL_INDEX_VOLATILITY_PCT, FUEL_INDEX_VOLATILITY_PCT)
        old_index = float(state.get('index') or DEFAULT_FUEL_INDEX)
        new_index = old_index * (1.0 + (delta_pct / 100.0))
        new_index = max(FUEL_INDEX_MIN, min(FUEL_INDEX_MAX, new_index))
        state['index'] = round(new_index, 3)
        state['last_change_pct'] = round(delta_pct, 3)
        state['updated_at'] = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
        store[world_key] = state
        write_data(data)

        # Best effort PB mirror (if worlds schema includes fields)
        try:
            pb_world_id = _resolve_world_id(world)
            if pb_world_id:
                pocketbase_client.update_record('worlds', pb_world_id, {
                    'fuel_index': state['index'],
                    'fuel_index_change_pct': state['last_change_pct'],
                    'fuel_price_per_liter': _fuel_price_from_index(state['index']),
                })
        except Exception:
            pass

    idx = float(state.get('index') or DEFAULT_FUEL_INDEX)
    return {
        'world_id': world_key,
        'fuel_index': round(idx, 3),
        'fuel_index_change_pct': float(state.get('last_change_pct') or 0.0),
        'fuel_price_per_liter': round(_fuel_price_from_index(idx), 6),
        'updated_at': state.get('updated_at'),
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
        # fallback to local store
        data = read_data()
        for a in data.get('fleet', []):
            if str(a.get('route') or a.get('current_route') or '') == str(route.get('id')):
                assigned.append(a)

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

    # demand
    origin = route.get('origin') or route.get('from')
    destination = route.get('destination') or route.get('to')
    demand = float(route.get('demand') or 0)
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

    # route fare
    fare = float(route.get('fare') or route.get('price') or _expected_fare_for_route(route))
    effective_fuel_price = float(fuel_price_per_liter if fuel_price_per_liter is not None else DEFAULT_FUEL_PRICE_PER_LITER)
    effective_world_year = int(world_year) if world_year else _get_world_year(world)

    # allocate passengers across aircraft proportionally to seats
    passengers_remaining = demand
    # compute per-aircraft load and economics
    for ac, type_rec, seats in ac_details:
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
        revenue = flow * fare * max(0.0, effective_flights_per_day) * demand_coverage
        expenses = (per_flight_expenses * max(0.0, effective_flights_per_day)) + maintenance_daily + daily_cost_fixed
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
            'passengers': int(round(flow * max(0.0, effective_flights_per_day) * demand_coverage)),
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
        })
        summary['total_passengers'] += int(round(flow * max(0.0, effective_flights_per_day) * demand_coverage))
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

    return summary


def process_economy_turn_for_world(world: str):
    """Process economy for all routes in the given world and update airline balances accordingly."""
    results = {'world': world, 'routes': [], 'airlines': {}}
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
        data = read_data()
        routes = data.get('routes', [])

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
                    'income': income,
                    'expenses': expenses,
                    'profit': float(profit),
                    'balance': float(new_bal),
                })
            except Exception:
                pass
        except Exception:
            # fallback to local data.json
            try:
                data = read_data()
                for i, a in enumerate(data.get('airlines', [])):
                    if str(a.get('id') or a.get('airline', {}).get('id')) == str(aid) or str(a.get('serverId')) == str(aid):
                        old = float(a.get('balance') or 0)
                        a['balance'] = old + float(profit)
                        write_data(data)
                        results.setdefault('airline_updates', {})[aid] = {'old_balance': old, 'delta': profit, 'new_balance': a['balance'], 'fallback': True}
                        break
            except Exception:
                results.setdefault('airline_updates', {})[aid] = {'error': 'failed to apply balance update'}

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
        return None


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
def api_pb_worlds_list(collection: str = 'worlds'):
    """Return a simplified list of world records from PocketBase for selection in registration UI."""
    try:
        resp = pocketbase_client.get_records(collection)
        items = resp.get('items') if isinstance(resp, dict) else resp
        simplified = []
        for it in (items or []):
            simplified.append({
                'id': it.get('id'),
                'name': it.get('name') or it.get('title') or it.get('server_name'),
                'year': int(it.get('year') or it.get('y') or 1950),
                'day': int(it.get('day') or it.get('day_of_year') or 1),
                'tick_interval_minutes': int(it.get('tick_interval_minutes') or it.get('tick_interval') or 30),
                'paused': bool(it.get('paused', False)),
            })

        # Also include local worlds from `data.json` (merge without duplicates).
        try:
            data = read_data()
            local_worlds = data.get('worlds', []) if isinstance(data, dict) else []
            for lw in (local_worlds or []):
                wid = lw.get('id') or lw.get('name')
                if not any(w.get('id') == wid for w in simplified):
                    simplified.append({
                        'id': lw.get('id') or str(wid),
                        'name': lw.get('name') or lw.get('title') or 'Local World',
                        'year': int(lw.get('year') or 1950),
                        'day': int(lw.get('day') or 1),
                        'tick_interval_minutes': int(lw.get('tick_interval_minutes') or lw.get('turn_minutes') or 30),
                        'paused': bool(lw.get('paused', False)),
                    })
        except Exception:
            pass

        # If nothing found, provide a small set of dev sample worlds
        if not simplified:
            simplified = [
                {'id': 'local-world-1', 'name': 'Test World Alpha', 'year': 2026, 'day': 1, 'tick_interval_minutes': 30, 'paused': False},
                {'id': 'local-world-2', 'name': 'Test World Beta', 'year': 2026, 'day': 1, 'tick_interval_minutes': 60, 'paused': True},
                {'id': 'local-world-3', 'name': 'Test World Gamma', 'year': 2024, 'day': 120, 'tick_interval_minutes': 30, 'paused': True},
            ]

        # Prefer the dedicated test server only: if a PB or local test server exists,
        # return only that so the registration UI shows the single test server option.
        test_matches = []
        for w in simplified:
            n = (w.get('name') or '').lower()
            wid = str(w.get('id') or '')
            if 'test server' in n or wid in ('test-world-1950', 's7et2pqvy88oirc'):
                test_matches.append(w)
        if test_matches:
            return test_matches

        return simplified
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get('/api/airports')
def api_airports():
    """Return airports from PocketBase if available, else fallback to local data.json."""
    try:
        resp = pocketbase_client.get_records('airports')
        items = resp.get('items') if isinstance(resp, dict) else resp
        out = []
        for it in (items or []):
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
        data = read_data()
        # Expect local airports under 'airports' key; ensure they follow PB schema
        return data.get('airports', [])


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
    data = read_data()
    state = _get_world_state(data, world)
    state['paused'] = True
    state['updated'] = int(time.time())
    write_data(data)
    return {'status': 'stopped', 'world': world}


@app.post('/api/game/advance')
def api_game_advance(world: str):
    """Manually advance one turn for the given world immediately (for testing)."""
    entry = _advance_game_turn(world)
    # after advancing world date, also process economy for that world and return results
    try:
        econ = process_economy_turn_for_world(world)
    except Exception:
        econ = None
    return {'status': 'advanced', 'world': world, 'entry': entry, 'economy': econ}


@app.get('/api/game/state')
def api_game_state(world: Optional[str] = None):
    """Return game state for specified world (year/month/day numbers and turn info)."""
    data = read_data()
    if world:
        state = _get_world_state(data, world)
        # return fields matching the requested per-world layout (year + day-of-year)
        return {
            'id': state.get('id') or str(world),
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
    # fallback: return global game
    return data.get('game', {})

@app.post('/api/company')
def create_company(company: Company):
    data = read_data()
    data['company'] = company.dict()
    write_data(data)
    return data['company']

@app.get('/api/worlds', response_model=List[World])
def list_worlds():
    # Prefer PocketBase 'worlds' collection if available so registration shows
    # up-to-date server list. Fallback to local `data.json`.
    try:
        resp = pocketbase_client.get_records('worlds')
        items = resp.get('items') if isinstance(resp, dict) else resp
        if items:
            out = []
            for it in (items or []):
                out.append({
                    'name': it.get('name') or it.get('title') or it.get('server_name'),
                    'players': int(it.get('players') or it.get('player_count') or 1),
                    'created': it.get('created') or it.get('createdAt') or None,
                })
            return out
    except Exception:
        pass
    data = read_data()
    return data.get('worlds', [])

@app.post('/api/worlds', response_model=World)
def create_world(world: World):
    data = read_data()
    world.created = int(time.time())
    data.setdefault('worlds', []).append(world.dict())
    write_data(data)
    return world

@app.get('/api/worlds/{idx}', response_model=World)
def get_world(idx: int):
    data = read_data()
    try:
        w = data['worlds'][idx]
        return w
    except Exception:
        raise HTTPException(status_code=404, detail='World not found')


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
        # Fallback for development when no admin token is present or PB
        # rejects write requests: simulate a created record so the UI can
        # continue to function without PB writes. Include the original
        # payload and an id indicating a local fallback.
        try:
            ts = int(time.time() * 1000)
            created = dict(payload) if isinstance(payload, dict) else {'data': payload}
            created['id'] = f"local-{ts}"
            created['_fallback'] = True
            created['_pb_error'] = str(e)
            return created
        except Exception:
            raise HTTPException(status_code=500, detail=str(e))


class AuthPayload(BaseModel):
    email: str
    password: str
    nickname: Optional[str] = None


class GameLoginPayload(BaseModel):
    nickname: str
    password: str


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

    existing_by_model = {
        str(i.get('model') or '').strip().lower(): i
        for i in (existing or [])
        if i.get('model')
    }
    existing_models = set(existing_by_model.keys())

    upserted = 0
    for rec in REFERENCE_AIRCRAFT_TYPES:
        model_key = str(rec.get('model') or '').strip().lower()
        turnaround = int(rec.get('turnaround') or _estimate_turnaround_minutes(rec))

        if model_key in existing_models:
            if not force:
                # For existing records, backfill missing critical fields.
                current = existing_by_model.get(model_key) or {}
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
            existing_models.add(model_key)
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
                existing_models.add(model_key)
                upserted += 1
            except Exception:
                continue
    return upserted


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
def api_gateway(payload: GatewayPayload):
    """Single frontend entrypoint to reduce API surface visibility in browser network logs."""
    op = (payload.op or '').strip().lower()
    params = payload.params or {}
    try:
        if op == 'auth.login':
            return auth_login(GameLoginPayload(**params))

        if op == 'auth.register_full':
            return register_full(FullRegisterPayload(**params))

        if op == 'availability.check':
            return availability_check(
                type=params.get('type'),
                check_type=params.get('check_type'),
                value=params.get('value') or '',
            )

        if op == 'worlds.list':
            return api_pb_worlds_list(collection=params.get('collection') or 'worlds')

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
        return None
    return None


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
    return [
        'airline_daily_finance',
        'airline_daily_finances',
        'airline_daily_fi',
        'airline_daily_fin',
    ]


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
                'income': float(row.get('income') or 0),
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
        world_calendar = _calendar_from_world_day(
            int((world_record or {}).get('year') or 1950),
            int((world_record or {}).get('day') or 1),
        )
        return {
            'world': {
                'id': (world_record or {}).get('id') or airline.get('world'),
                'name': (world_record or {}).get('name') or 'World',
                'year': world_calendar.get('year'),
                'month': world_calendar.get('month'),
                'day': world_calendar.get('day'),
                'world_day': world_calendar.get('world_day'),
                'date_iso': world_calendar.get('date_iso'),
                'tick_interval_minutes': int((world_record or {}).get('tick_interval_minutes') or 30),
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
            },
            'earnings': earnings,
            'topRoutes': {'profitable': top_routes_profit, 'loss': top_routes_loss},
            'topAircraft': {'profitable': top_aircraft_profit, 'loss': top_aircraft_loss},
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
            daily_income = float(finance_row.get('income') or 0)
            daily_expenses = float(finance_row.get('expenses') or 0)
            daily_profit = float(finance_row.get('profit') or (daily_income - daily_expenses))

            entries.append({
                'airlineId': airline_id,
                'airlineName': str(airline.get('name') or 'Unknown Airline'),
                'iataCode': str(airline.get('iata_code') or airline.get('iata') or ''),
                'icaoCode': str(airline.get('icao_code') or airline.get('icao') or ''),
                'logo': airline.get('logo_url') or '✈️',
                'hq': _resolve_hq_iata(airline.get('headquarters')),
                'netWorth': float(airline.get('balance') or 0),
                'dailyRevenue': daily_income,
                'dailyProfit': daily_profit,
                'fleet': int(fleet_count_by_airline.get(airline_id, 0)),
                'routes': int(route_count_by_airline.get(airline_id, 0)),
                'passengers': int(finance_row.get('passengers') or 0),
                'reputation': float(airline.get('reputation') or 50),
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
        if world_id:
            resolved_world = _resolve_world_id(world_id) or world_id
            flt += f' && world_id = "{resolved_world}"'
        items = _get_items(pocketbase_client.get_records('routes', params={'perPage': 500, 'filter': flt}))
        return items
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
        for ac in fleet:
            rid = str(ac.get('route') or '')
            if not rid:
                continue
            type_name = (
                type_name_by_id.get(str(ac.get('type_id')))
                or ac.get('model_name')
                or 'Unknown'
            )
            route_aircraft_type.setdefault(rid, type_name)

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
                'status': route.get('status') or 'active',
                'demand': float(route_demand or 0),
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
        route_payload = {
            'world_id': _resolve_world_id(payload.get('world_id') or payload.get('world') or payload.get('serverId')),
            'airline_id': payload.get('airline_id') or payload.get('airlineId'),
            'origin': payload.get('origin') or payload.get('from'),
            'destination': payload.get('destination') or payload.get('to'),
            'flights_per_day': int(payload.get('flights_per_day') or payload.get('frequency') or 1),
            'price': float(payload.get('price') or payload.get('ticketPrice') or 0),
            'seats': int(payload.get('seats') or 0),
            'demand': float(payload.get('demand') or 0),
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


@app.get('/api/v2/fleet')
def api_fleet_v2(airline_id: str, world_id: Optional[str] = None):
    try:
        flt = f'airline_id = "{airline_id}"'
        if world_id:
            resolved_world = _resolve_world_id(world_id) or world_id
            flt += f' && world_id = "{resolved_world}"'
        items = _get_items(pocketbase_client.get_records('aircraft_world', params={'perPage': 500, 'filter': flt}))

        try:
            data = read_data()
            state_store = data.get('aircraft_state', {}) if isinstance(data, dict) else {}
            for it in (items or []):
                sid = state_store.get(str(it.get('id') or '')) if isinstance(state_store, dict) else None
                if not isinstance(sid, dict):
                    continue
                it['condition_pct'] = float(sid.get('condition_pct') or 100.0)
                if it.get('condition') is None:
                    it['condition'] = round(it['condition_pct'], 3)
                if it.get('age') is None and sid.get('age_years') is not None:
                    it['age'] = round(float(sid.get('age_years') or 0.0), 6)
                it['daily_cost'] = float(sid.get('daily_cost_base') or 0.0)
                it['maintenance_daily_cost'] = float(sid.get('maintenance_daily_base') or 0.0)
                it['lifespan_years'] = int(sid.get('lifespan_years') or 0)
                it['acquired_year'] = int(sid.get('acquired_year') or 0)
        except Exception:
            pass

        return items
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Failed to load fleet: {e}')


@app.post('/api/v2/aircraft/purchase')
def api_aircraft_purchase_v2(payload: dict):
    try:
        user_id = payload.get('user_id')
        world_id = _resolve_world_id(payload.get('world_id') or payload.get('world') or payload.get('serverId'))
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
        ac_type = pocketbase_client.get_record('aircraft_types', type_id)

        world_rec = pocketbase_client.get_record('worlds', world_id)
        world_year = int((world_rec or {}).get('year') or 1950)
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
        aircraft_payload = {
            'world_id': world_id,
            'airline_id': airline_id,
            'type_id': type_id,
            'registration': registration,
            'status': 'available',
            'route': payload.get('route') or '',
            'condition': 100,
            'age': 0,
        }
        created = pocketbase_client.create_record('aircraft_world', aircraft_payload)

        try:
            purchase_world_year = int((world_rec or {}).get('year') or datetime.datetime.utcnow().year)
            lifecycle_data = read_data()
            state_store = lifecycle_data.setdefault('aircraft_state', {})
            created_id = str(created.get('id') or '')
            if created_id:
                lifecycle_entry = _ensure_aircraft_state_entry(
                    created_id,
                    {
                        'id': created_id,
                        'price': price,
                        'bought_at': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
                        'manufacture_year': purchase_world_year,
                        'condition': 100,
                    },
                    ac_type or {},
                    purchase_world_year,
                    state_store,
                )
                state_store[created_id] = lifecycle_entry
                write_data(lifecycle_data)
        except Exception:
            pass

        updated_airline = pocketbase_client.update_record('airlines', airline_id, {'balance': balance - price})
        delivery_notification = {
            'id': f"delivery-{created.get('id')}",
            'type': 'delivery',
            'title': 'Aircraft Delivered',
            'message': f"{ac_type.get('manufacturer') or ''} {ac_type.get('model') or ''} ({registration}) has been delivered to your fleet",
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

        return {'aircraft': created, 'airline': updated_airline, 'price': price, 'notification': delivery_notification}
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
    data = read_data()
    users = data.get('users', [])
    for u in users:
        if u.get('email', '').lower() == email.lower():
            return u
    raise HTTPException(status_code=404, detail='User not found')


@app.post('/api/users')
def create_user(user: UserModel):
    data = read_data()
    users = data.setdefault('users', [])
    existing = next((u for u in users if u.get('email','').lower() == user.email.lower()), None)
    if existing:
        raise HTTPException(status_code=400, detail='User already exists')
    new_user = {
        'email': user.email,
        'password': user.password,
        'nickname': user.nickname,
        'registeredDate': user.registeredDate or time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
    }
    users.append(new_user)
    write_data(data)
    return new_user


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


def _find_fm_user_by_email(email: str):
    # Try PocketBase first
    try:
        resp = pocketbase_client.get_records('fm_users')
        items = resp.get('items') if isinstance(resp, dict) else resp
        for it in items or []:
            if it.get('email','').lower() == email.lower():
                return it
    except Exception:
        pass

    # Fallback to local storage
    data = read_data()
    users = data.get('users', [])
    for u in users:
        if u.get('email','').lower() == email.lower():
            return u
    return None


def _find_airline_by_user(fm_user_id: Optional[str], email: Optional[str]):
    # Try PocketBase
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
        pass

    # Fallback local
    data = read_data()
    for a in data.get('airlines', []):
        try:
            if fm_user_id and a.get('user') == fm_user_id:
                return a
            # check nested airline.ownerEmail or airline fields
            if email and (a.get('airline', {}).get('ownerEmail') == email or a.get('email') == email):
                return a
        except Exception:
            continue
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
        # fallback to local
        data = read_data()
        dashboard['stats']['fleetCount'] = len(data.get('fleet', []))

    try:
        routes_resp = pocketbase_client.get_records('routes')
        routes_items = routes_resp.get('items') if isinstance(routes_resp, dict) else routes_resp
        if isinstance(airline, dict) and airline.get('id'):
            dashboard['stats']['routesCount'] = len([r for r in (routes_items or []) if r.get('airline') == airline.get('id') or r.get('owner') == airline.get('id')])
        else:
            dashboard['stats']['routesCount'] = len(routes_items or [])
    except Exception:
        data = read_data()
        dashboard['stats']['routesCount'] = len(data.get('routes', []))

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
        except Exception:
            data = read_data()
            return [f for f in data.get('fleet', []) if f.get('airlineId') == airlineId]
    if fm_user:
        airline = _find_airline_by_user(fm_user.get('id'), fm_user.get('email'))
    if airline:
        try:
            resp = pocketbase_client.get_records('aircraft_world')
            items = resp.get('items') if isinstance(resp, dict) else resp
            return [i for i in (items or []) if i.get('airline') == (airline.get('id') if isinstance(airline, dict) else airline)]
        except Exception:
            data = read_data()
            return [f for f in data.get('fleet', []) if f.get('serverId') == (airline.get('serverId') if isinstance(airline, dict) else None)]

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

    # Try create in PocketBase; if it fails, fallback to local storage
    try:
        created = pocketbase_client.create_record('aircraft_world', pb_payload)
    except Exception as e:
        # Fallback: persist to local storage and return fallback indicator (include PB error text)
        try:
            data = read_data()
            fleet = data.setdefault('fleet', [])
            local_rec = {
                'id': 'local-' + str(int(time.time() * 1000)),
                'airlineId': payload.airlineId,
                'modelId': payload.modelId,
                'modelName': payload.modelName,
                'price': price,
                'status': 'available',
                'bought_at': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
            }
            if payload.serverId:
                local_rec['serverId'] = payload.serverId
            if aircraft_payload.get('seat_configuration'):
                local_rec['seat_configuration'] = aircraft_payload.get('seat_configuration')
            if aircraft_payload.get('addons'):
                local_rec['addons'] = aircraft_payload.get('addons')
            fleet.append(local_rec)
            write_data(data)
            return {'aircraft': local_rec, 'airline': airline, 'fallback': True, 'pb_error': str(e)}
        except Exception as e2:
            raise HTTPException(status_code=500, detail=f'Failed to create aircraft record: {e} / {e2}')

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
        except Exception:
            data = read_data()
            return [r for r in data.get('routes', []) if r.get('airlineId') == airlineId]

    airline = None
    if fm_user:
        airline = _find_airline_by_user(fm_user.get('id'), fm_user.get('email'))
    if airline:
        try:
            resp = pocketbase_client.get_records('routes')
            items = resp.get('items') if isinstance(resp, dict) else resp
            return [r for r in (items or []) if r.get('airline') == (airline.get('id') if isinstance(airline, dict) else airline)]
        except Exception:
            data = read_data()
            return [r for r in data.get('routes', []) if r.get('serverId') == (airline.get('serverId') if isinstance(airline, dict) else None)]

    # Enrich routes with assigned aircraft details (seat counts, config)
    try:
        # load all aircraft once
        try:
            aw_resp = pocketbase_client.get_records('aircraft_world')
            aw_items = aw_resp.get('items') if isinstance(aw_resp, dict) else aw_resp
        except Exception:
            data = read_data()
            aw_items = data.get('fleet', [])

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
            # fallback to local
            try:
                data = read_data()
                fleet = data.get('fleet', [])
                for i, a in enumerate(fleet):
                    if str(a.get('id')) == str(aid):
                        fleet[i]['current_route'] = str(rid)
                        write_data(data)
                        return {'assigned': True, 'aircraft': fleet[i], 'fallback': True}
                raise HTTPException(status_code=404, detail='Aircraft not found')
            except HTTPException:
                raise
            except Exception as e2:
                raise HTTPException(status_code=500, detail=str(e))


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
            try:
                data = read_data()
                fleet = data.get('fleet', [])
                for i, a in enumerate(fleet):
                    if str(a.get('id')) == str(aid):
                        fleet[i].pop('current_route', None)
                        write_data(data)
                        return {'unassigned': True, 'aircraft': fleet[i], 'fallback': True}
                raise HTTPException(status_code=404, detail='Aircraft not found')
            except HTTPException:
                raise
            except Exception:
                raise HTTPException(status_code=500, detail=str(e))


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
            data = read_data()
            route = next((r for r in data.get('routes', []) if str(r.get('id')) == str(rid)), None)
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
            data = read_data()
            aw_items = data.get('fleet', [])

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
                # fallback local update
                try:
                    data = read_data()
                    for i, f in enumerate(data.get('fleet', [])):
                        if str(f.get('id')) == str(a.get('id')):
                            data['fleet'][i]['current_route'] = str(rid)
                            write_data(data)
                            assigned.append(a)
                            seats_alloc += int(item.get('seats') or 0)
                            break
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
        data = read_data()
        items = data.get('routes', [])

    for r in (items or []):
        if airlineId and (r.get('airline') != airlineId and r.get('owner') != airlineId and r.get('airlineId') != airlineId):
            continue
        results.append(_enrich(r))

    return results


@app.post('/api/routes')
def api_create_route(payload: dict):
    """Create a route record in PocketBase `routes` collection or persist to local data.json on failure."""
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
        # fallback to local storage
        try:
            data = read_data()
            routes = data.setdefault('routes', [])
            new_route = payload.copy()
            if not new_route.get('id'):
                new_route['id'] = str(int(time.time() * 1000))
            routes.append(new_route)
            write_data(data)
            return {'route': new_route, 'fallback': True}
        except Exception as e2:
            raise HTTPException(status_code=500, detail=f'Failed to create route: {e} / {e2}')


@app.get('/api/aircraft_configs')
def api_list_aircraft_configs(airlineId: Optional[str] = None, email: Optional[str] = None):
    """List aircraft seat configurations. Tries PocketBase first, falls back to local `savedSeatConfigurations` in data.json."""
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
    except Exception:
        # fallback to local savedSeatConfigurations
        data = read_data()
        saved = data.get('savedSeatConfigurations') or []
        if airlineId:
            saved = [s for s in saved if s.get('airlineId') == airlineId]
        return saved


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
    except Exception:
        # fallback to local
        try:
            data = read_data()
            configs = data.setdefault('savedSeatConfigurations', [])
            newc = payload.copy()
            if not newc.get('id'):
                newc['id'] = str(int(time.time() * 1000))
            configs.append(newc)
            write_data(data)
            return {'config': newc, 'fallback': True}
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))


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
    except Exception:
        # fallback to local update
        try:
            data = read_data()
            configs = data.get('savedSeatConfigurations', [])
            for i, c in enumerate(configs):
                if str(c.get('id')) == str(config_id):
                    configs[i] = {**c, **payload}
                    write_data(data)
                    return {'config': configs[i], 'fallback': True}
            raise HTTPException(status_code=404, detail='Config not found')
        except HTTPException:
            raise
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))


@app.post('/api/register_full')
def register_full(payload: FullRegisterPayload):
    """Register fm_user and create an airline record in PocketBase using schema fields from PB collections."""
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

        if not payload.headquarters:
            raise HTTPException(status_code=400, detail='headquarters (airport id) is required')

        world_id = payload.serverId
        try:
            world_rec = pocketbase_client.get_record('worlds', str(payload.serverId))
            if not world_rec:
                worlds = pocketbase_client.get_records('worlds', params={'perPage': 200})
                world_items = worlds.get('items') if isinstance(worlds, dict) else worlds
                lowered = str(payload.serverId).lower()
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
                world_id = world_rec.get('id')
        except Exception:
            world_id = payload.serverId

        airline_payload = {
            'user': pb_user_id,
            'world': world_id,
            'name': payload.airlineName,
            'iata_code': (payload.iata_code or '').upper(),
            'icao_code': (payload.icao_code or '').upper(),
            'headquarters': payload.headquarters,
            'logo_url': payload.logo_url,
            'balance': 10000000,
            'status': 'active',
        }
        airline = pocketbase_client.create_record('airlines', airline_payload)

        auth = None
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


@app.get('/api/airports')
def api_airports():
    """Return airports list from PocketBase (collection 'airports') or empty list on failure."""
    try:
        resp = pocketbase_client.get_records('airports')
        items = resp.get('items') if isinstance(resp, dict) else resp
        # normalize fields
        result = []
        for it in (items or []):
            ai = {
                'id': it.get('id'),
                'iata_code': it.get('iata_code') or it.get('iata') or it.get('code'),
                'icao_code': it.get('icao_code') or it.get('icao'),
                'name': it.get('name') or it.get('airport_name') or None,
                'city': it.get('city') or None,
                'country': it.get('country') or None,
                'lat': it.get('lat') or it.get('latitude') or None,
                'lon': it.get('lon') or it.get('longitude') or None,
            }
            result.append(ai)
        return result
    except Exception as e:
        # return empty list if PocketBase not accessible
        return []



