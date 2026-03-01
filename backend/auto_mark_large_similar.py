import os
import json
import subprocess
from pocketbase_client import POCKETBASE_URL

TOKEN_FILE = os.path.join(os.path.dirname(__file__), 'pb_token.json')


def get_token():
    if os.path.exists(TOKEN_FILE):
        try:
            with open(TOKEN_FILE, 'r', encoding='utf-8') as f:
                d = json.load(f)
                return d.get('token')
        except Exception:
            pass
    try:
        from pocketbase_client import ADMIN_TOKEN
        return ADMIN_TOKEN
    except Exception:
        return None


def fetch_all_airports(token):
    all_items = []
    page = 1
    per_page = 1000
    while True:
        url = f"{POCKETBASE_URL}/api/collections/airports/records?perPage={per_page}&page={page}"
        cmd = ['curl.exe', '-s', '-S', '-H', f'X-Admin-Token: {token}', url]
        proc = subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=30)
        out = proc.stdout or proc.stderr or ''
        try:
            data = json.loads(out)
            items = data.get('items', [])
        except Exception:
            print(f'Failed to parse PB response for page {page}')
            break
        if not items:
            break
        all_items.extend(items)
        if len(items) < per_page:
            break
        page += 1
    return all_items


def patch_airport(token, rec_id, klass='L'):
    url = f"{POCKETBASE_URL}/api/collections/airports/records/{rec_id}"
    cmd = ['curl.exe', '-s', '-S', '-i', '-X', 'PATCH', url, '-H', f'X-Admin-Token: {token}', '-F', f'airport_class={klass}']
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=30)
    out = proc.stdout or proc.stderr or ''
    ok = any(s in out for s in ('HTTP/1.1 200', 'HTTP/1.1 204', 'HTTP/2 200', 'HTTP/2 204'))
    return ok, out


def run():
    token = get_token()
    if not token:
        print('No token found; set pb_token.json or ADMIN_TOKEN in pocketbase_client')
        return

    items = fetch_all_airports(token)
    print(f'Fetched {len(items)} airport records from PB')

    # derive cities of already-marked Large airports
    large_cities = set()
    for it in items:
        ac = (it.get('airport_class') or '').strip().upper()
        if ac == 'L':
            city = (it.get('city') or '').strip().lower()
            if city:
                large_cities.add(city)

    print(f'Found {len(large_cities)} cities from existing Large airports')

    candidates = []
    for it in items:
        ac = (it.get('airport_class') or '').strip().upper()
        if ac == 'L':
            continue
        name = (it.get('name') or '').lower()
        city = (it.get('city') or '').strip().lower()
        # Heuristics: name contains International/Intl OR same city as known Large airport
        if 'international' in name or 'intl' in name:
            candidates.append(it)
            continue
        if city and city in large_cities:
            candidates.append(it)

    # Deduplicate by id
    seen = set()
    uniq_candidates = []
    for it in candidates:
        rid = it.get('id')
        if rid and rid not in seen:
            seen.add(rid)
            uniq_candidates.append(it)

    print(f'Found {len(uniq_candidates)} candidate airports to mark as Large')

    updated = []
    failed = []
    for it in uniq_candidates:
        rid = it.get('id')
        iata = (it.get('iata_code') or '').strip().upper()
        ok, out = patch_airport(token, rid, 'L')
        if ok:
            updated.append((rid, iata, it.get('name')))
        else:
            failed.append((rid, iata, out))

    print(f'Updated {len(updated)}, failed={len(failed)}')
    if updated:
        print('Sample updated (id, IATA, name):')
        for a in updated[:20]:
            print(a)


if __name__ == '__main__':
    run()
