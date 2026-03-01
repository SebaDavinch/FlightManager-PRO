import os
import csv
import time
import requests
import subprocess
from pocketbase_client import POCKETBASE_URL, ADMIN_TOKEN

DATA_URL = 'https://raw.githubusercontent.com/jpatokal/openflights/master/data/airports.dat'
LOCAL_FILE = os.path.join(os.path.dirname(__file__), 'openflights_airports.dat')
TOKEN_FILE = os.path.join(os.path.dirname(__file__), 'pb_token.json')

def get_token():
    if os.path.exists(TOKEN_FILE):
        try:
            import json
            with open(TOKEN_FILE, 'r', encoding='utf-8') as f:
                d = json.load(f)
                return d.get('token')
        except Exception:
            pass
    return ADMIN_TOKEN


def download_dataset():
    print('Downloading OpenFlights airports.dat...')
    try:
        r = requests.get(DATA_URL, timeout=30)
        r.raise_for_status()
        with open(LOCAL_FILE, 'w', encoding='utf-8') as f:
            f.write(r.text)
        print('Downloaded to', LOCAL_FILE)
        return True
    except Exception as e:
        print('Failed to download dataset:', e)
        return False


def parse_openflights(file_path):
    # OpenFlights airports.dat is CSV with fields (quoted):
    # 0: Airport ID, 1: Name, 2: City, 3: Country, 4: IATA, 5: ICAO, 6: Latitude, 7: Longitude, ...
    rows = []
    with open(file_path, 'r', encoding='utf-8', errors='replace') as f:
        reader = csv.reader(f)
        for r in reader:
            if len(r) < 8:
                continue
            rows.append({
                'name': r[1],
                'city': r[2],
                'country': r[3],
                'iata_code': r[4],
                'icao_code': r[5],
                'lat': r[6],
                'lon': r[7]
            })
    return rows


def create_record_via_curl(token, item):
    url = f"{POCKETBASE_URL}/api/collections/airports/records"
    # classify: 'M' = has IATA code, 'L' = no IATA
    iata = (item.get('iata_code') or '').strip().upper()
    airport_class = 'M' if iata and iata != '\\N' else 'L'
    fields = [
        '-F', f"name={item.get('name') or ''}",
        '-F', f"iata_code={item.get('iata_code') or ''}",
        '-F', f"icao_code={item.get('icao_code') or ''}",
        '-F', f"lat={item.get('lat') or ''}",
        '-F', f"lon={item.get('lon') or ''}",
        '-F', f"city={item.get('city') or ''}",
        '-F', f"country={item.get('country') or ''}",
        '-F', f"airport_class={airport_class}"
    ]
    cmd = ['curl.exe', '-s', '-S', '-i', '-X', 'POST', url, '-H', f'X-Admin-Token: {token}'] + fields
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=30)
    out = (proc.stdout or '') + (proc.stderr or '')
    success = any(s in out for s in ('HTTP/1.1 200', 'HTTP/1.1 201', 'HTTP/1.1 204', 'HTTP/2 200', 'HTTP/2 201', 'HTTP/2 204'))
    return success, out


def run(batch_limit=None, pause=0.05):
    token = get_token()
    if not token:
        print('No admin token found; add `pb_token.json` or set ADMIN_TOKEN in .env')
        return

    if not os.path.exists(LOCAL_FILE):
        ok = download_dataset()
        if not ok:
            print('Please place OpenFlights `airports.dat` at', LOCAL_FILE)
            return

    rows = parse_openflights(LOCAL_FILE)
    print(f'Parsed {len(rows)} airports from OpenFlights')

    # Build set of existing IATA codes in PB to avoid duplicates
    existing = set()
    try:
        list_cmd = ['curl.exe', '-s', '-S', '-H', f'X-Admin-Token: {token}', f"{POCKETBASE_URL}/api/collections/airports/records?perPage=10000"]
        proc = subprocess.run(list_cmd, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=30)
        out = proc.stdout or proc.stderr or ''
        try:
            js = json.loads(out)
            for it in js.get('items', []):
                i = (it.get('iata_code') or '').strip().upper()
                if i and i != '\\N':
                    existing.add(i)
        except Exception:
            pass
    except Exception:
        pass
    print(f'Found {len(existing)} existing IATA codes in PB; will skip those')

    created = 0
    failed = 0
    count = 0
    for it in rows:
        # skip entries without IATA (optional) if desired; we'll upload all
        iata = (it.get('iata_code') or '').strip().upper()
        if iata and iata != '\\N' and iata in existing:
            # skip existing
            continue
        count += 1
        if batch_limit and count > batch_limit:
            break
        ok, out = create_record_via_curl(token, it)
        if ok:
            created += 1
        else:
            failed += 1
            print('Failed to create:', it.get('iata_code') or it.get('name'), '\n', out)
        time.sleep(pause)

    print(f'Import finished. created={created}, failed={failed}')


if __name__ == '__main__':
    # By default import all; you can pass a small batch_limit by editing this file.
    run()
