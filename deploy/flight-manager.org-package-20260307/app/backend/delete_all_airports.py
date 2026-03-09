import os
import json
import subprocess
from pocketbase_client import POCKETBASE_URL, ADMIN_TOKEN

TOKEN_FILE = os.path.join(os.path.dirname(__file__), 'pb_token.json')

def get_token():
    if os.path.exists(TOKEN_FILE):
        try:
            with open(TOKEN_FILE, 'r', encoding='utf-8') as f:
                d = json.load(f)
                return d.get('token')
        except Exception:
            pass
    return ADMIN_TOKEN


def list_airports(token):
    url = f"{POCKETBASE_URL}/api/collections/airports/records?perPage=1000"
    cmd = ['curl.exe', '-s', '-S', '-H', f'X-Admin-Token: {token}', url]
    proc = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
    try:
        data = json.loads(proc.stdout)
        return data.get('items', [])
    except Exception:
        return []


def delete_record(token, rec_id):
    url = f"{POCKETBASE_URL}/api/collections/airports/records/{rec_id}"
    cmd = ['curl.exe', '-s', '-S', '-i', '-X', 'DELETE', url, '-H', f'X-Admin-Token: {token}']
    proc = subprocess.run(cmd, capture_output=True, text=True, timeout=20)
    out = proc.stdout + proc.stderr
    return any(c in out for c in ('HTTP/1.1 200', 'HTTP/1.1 204', 'HTTP/2 200', 'HTTP/2 204'))


def main():
    token = get_token()
    if not token:
        print('No admin token found in pb_token.json or ADMIN_TOKEN; aborting')
        return
    items = list_airports(token)
    print(f'Found {len(items)} airport records; deleting...')
    deleted = 0
    failed = 0
    for it in items:
        rid = it.get('id')
        if not rid:
            continue
        ok = delete_record(token, rid)
        if ok:
            deleted += 1
            print(f'Deleted {rid}')
        else:
            failed += 1
            print(f'Failed to delete {rid}')
    print(f'Deletion complete. deleted={deleted}, failed={failed}')


if __name__ == '__main__':
    main()
