import os
import json
import time
import requests
from pocketbase_client import POCKETBASE_URL, ADMIN_TOKEN

BASE_DIR = os.path.dirname(__file__)
DATA_FILE = os.path.join(BASE_DIR, 'data.json')

def read_data():
    if not os.path.exists(DATA_FILE):
        return {}
    with open(DATA_FILE, 'r', encoding='utf-8') as f:
        return json.load(f)


def load_airports():
    data = read_data()
    if data.get('airports'):
        return data.get('airports')
    # else fallback list
    return []


def multipart_create(collection: str, payload: dict):
    url = f"{POCKETBASE_URL}/api/collections/{collection}/records"
    headers = {}
    if ADMIN_TOKEN:
        headers['X-Admin-Token'] = ADMIN_TOKEN

    # Force multipart/form-data by using `files` with (None, value) for each field
    files = {k: (None, str(v)) for k, v in payload.items()}
    r = requests.post(url, files=files, headers=headers, timeout=10)
    return r


def run():
    airports = load_airports()
    if not airports:
        print('No airports found in data.json to push.')
        return
    created = 0
    failed = 0
    for a in airports:
        # Exclude PB-managed system fields (`created`, `updated`) when posting via API
        payload = {
            'name': a.get('name'),
            'iata_code': a.get('iata_code'),
            'icao_code': a.get('icao_code'),
            'lat': a.get('latitude') or a.get('lat'),
            'lon': a.get('longitude') or a.get('lon'),
            'airport_class': a.get('airport_class',''),
            'city': a.get('city'),
            'country': a.get('country')
        }
        try:
            r = multipart_create('airports', payload)
            if r.ok:
                print(f"PB created airport {payload.get('iata_code')} -> id={r.json().get('id')}")
                created += 1
            else:
                print(f"Failed to create {payload.get('iata_code')}: status={r.status_code} response=\n{r.text}\n---")
                failed += 1
        except Exception as e:
            print(f"Error creating {payload.get('iata_code')}: {e}")
            failed += 1

    print(f"Multipart seeding finished. created={created}, failed={failed}")


if __name__ == '__main__':
    print(f"Attempting multipart/form-data seeding to {POCKETBASE_URL} using ADMIN_TOKEN={'present' if ADMIN_TOKEN else 'absent'}")
    run()
