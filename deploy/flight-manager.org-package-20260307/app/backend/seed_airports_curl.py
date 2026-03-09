import os
import json
import subprocess
from pocketbase_client import POCKETBASE_URL, ADMIN_TOKEN

BASE_DIR = os.path.dirname(__file__)
DATA_FILE = os.path.join(BASE_DIR, 'data.json')
TOKEN_FILE = os.path.join(BASE_DIR, 'pb_token.json')

def read_data():
    if not os.path.exists(DATA_FILE):
        return {}
    with open(DATA_FILE, 'r', encoding='utf-8') as f:
        return json.load(f)

def get_token():
    # prefer explicit token file (created earlier), then ADMIN_TOKEN
    if os.path.exists(TOKEN_FILE):
        try:
            with open(TOKEN_FILE, 'r', encoding='utf-8') as f:
                d = json.load(f)
                return d.get('token')
        except Exception:
            pass
    return ADMIN_TOKEN

def push_with_curl(item, token):
    url = f"{POCKETBASE_URL}/api/collections/airports/records"
    args = [
        'curl.exe', '-s', '-S', '-i', '-X', 'POST', url,
        '-H', f'X-Admin-Token: {token}',
        '-F', f"name={item.get('name')}",
        '-F', f"iata_code={item.get('iata_code')}",
        '-F', f"icao_code={item.get('icao_code')}",
        '-F', f"lat={item.get('latitude') or item.get('lat')}",
        '-F', f"lon={item.get('longitude') or item.get('lon')}",
        '-F', f"city={item.get('city')}",
        '-F', f"country={item.get('country')}"
    ]
    try:
        proc = subprocess.run(args, capture_output=True, text=True, timeout=20)
        return proc.returncode, proc.stdout + proc.stderr
    except Exception as e:
        return 1, str(e)

def main():
    data = read_data()
    airports = data.get('airports', [])
    if not airports:
        print('No airports to push in data.json')
        return
    token = get_token()
    if not token:
        print('No admin token found (pb_token.json or ADMIN_TOKEN). Aborting.')
        return
    created = 0
    failed = 0
    for a in airports:
        code, out = push_with_curl(a, token)
        if code == 0 and 'HTTP/1.1 200' in out:
            print(f"Created {a.get('iata_code')}")
            created += 1
        else:
            print(f"Failed {a.get('iata_code')}: return={code} output=\n{out}\n----")
            failed += 1
    print(f"Done. created={created}, failed={failed}")

if __name__ == '__main__':
    main()
