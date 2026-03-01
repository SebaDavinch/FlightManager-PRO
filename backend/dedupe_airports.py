import os
import json
import requests
import subprocess
from pocketbase_client import POCKETBASE_URL, ADMIN_TOKEN

def get_token():
    token = None
    token_file = os.path.join(os.path.dirname(__file__), 'pb_token.json')
    if os.path.exists(token_file):
        try:
            with open(token_file, 'r', encoding='utf-8') as f:
                data = json.load(f)
                token = data.get('token')
        except Exception:
            token = None
    if not token:
        token = ADMIN_TOKEN
    return token


def fetch_airports(token):
    url = f"{POCKETBASE_URL}/api/collections/airports/records?perPage=1000"
    headers = {}
    if token:
        # Use curl to avoid occasional 503 responses observed with requests
        cmd = [
            'curl.exe', '-s', '-S', '-H', f'X-Admin-Token: {token}', url
        ]
        try:
            proc = subprocess.run(cmd, capture_output=True, text=True, timeout=10)
            out = proc.stdout
            data = json.loads(out)
            return data.get('items', [])
        except Exception:
            # fallback to requests
            headers['X-Admin-Token'] = token
    try:
        r = requests.get(url, headers=headers, timeout=10)
        r.raise_for_status()
        return r.json().get('items', [])
    except Exception as e:
        print(f'Failed to fetch airports: {e}')
        return []


def delete_record(token, rec_id):
    url = f"{POCKETBASE_URL}/api/collections/airports/records/{rec_id}"
    if token:
        cmd = ['curl.exe', '-s', '-S', '-i', '-X', 'DELETE', url, '-H', f'X-Admin-Token: {token}']
    else:
        cmd = ['curl.exe', '-s', '-S', '-i', '-X', 'DELETE', url]
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=10)
        # return a simple object with status and text
        class R:
            pass
        res = R()
        # try to parse status from stdout header
        out = proc.stdout or proc.stderr
        res.text = out
        # crude status check
        res.ok = any(s in out for s in ('HTTP/1.1 200', 'HTTP/1.1 204', 'HTTP/2 200', 'HTTP/2 204'))
        # extract status code
        if 'HTTP/1.1 204' in out or 'HTTP/2 204' in out:
            res.status_code = 204
        elif 'HTTP/1.1 200' in out or 'HTTP/2 200' in out:
            res.status_code = 200
        else:
            res.status_code = 503
        return res
    except Exception as e:
        class R:
            pass
        res = R()
        res.ok = False
        res.status_code = 500
        res.text = str(e)
        return res


def main():
    token = get_token()
    if not token:
        print('No admin token available (pb_token.json or ADMIN_TOKEN). Aborting.')
        return

    items = fetch_airports(token)
    print(f'Fetched {len(items)} airport records from PB')

    groups = {}
    for it in items:
        iata = (it.get('iata_code') or '').strip().upper()
        if not iata:
            # group under empty key but don't delete
            iata = '__NO_IATA__'
        groups.setdefault(iata, []).append(it)

    to_delete = []
    for iata, recs in groups.items():
        if len(recs) <= 1:
            continue
        # keep the first, delete the rest
        keep = recs[0]
        deletes = recs[1:]
        print(f'IATA {iata}: keeping id={keep.get("id")}, deleting {len(deletes)} duplicates')
        for d in deletes:
            to_delete.append(d.get('id'))

    deleted = 0
    failed = 0
    for rid in to_delete:
        try:
            r = delete_record(token, rid)
            if r.ok:
                print(f'Deleted {rid}')
                deleted += 1
            else:
                print(f'Failed to delete {rid}: status={r.status_code} body={r.text}')
                failed += 1
        except Exception as e:
            print(f'Error deleting {rid}: {e}')
            failed += 1

    print(f'Dedup finished. deleted={deleted}, failed={failed}')


if __name__ == '__main__':
    main()
