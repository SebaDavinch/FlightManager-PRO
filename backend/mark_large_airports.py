import os
import json
import subprocess
from pocketbase_client import POCKETBASE_URL

TOKEN_FILE = os.path.join(os.path.dirname(__file__), 'pb_token.json')

LARGE_IATAS = ['SVO', 'LED', 'LGW', 'LHR', 'DME', 'VKO']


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
    target_set = set(LARGE_IATAS)
    updated = 0
    skipped = 0
    failed = 0
    for it in items:
        iata = (it.get('iata_code') or '').strip().upper()
        if iata in target_set:
            rec_id = it.get('id')
            current = (it.get('airport_class') or '').strip().upper()
            if current == 'L':
                skipped += 1
                continue
            ok, out = patch_airport(token, rec_id, 'L')
            if ok:
                updated += 1
            else:
                failed += 1
                print('Failed to patch', rec_id, iata, out)

    print(f'Done. updated={updated}, skipped={skipped}, failed={failed}')


if __name__ == '__main__':
    run()
