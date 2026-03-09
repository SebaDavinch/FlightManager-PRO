import os
import json
import time
from pocketbase_client import create_record, POCKETBASE_URL

BASE_DIR = os.path.dirname(__file__)
DATA_FILE = os.path.join(BASE_DIR, 'data.json')

def read_data():
    if not os.path.exists(DATA_FILE):
        return {}
    with open(DATA_FILE, 'r', encoding='utf-8') as f:
        return json.load(f)

def write_data(d):
    with open(DATA_FILE, 'w', encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False, indent=2)


AIRPORTS = [
    {'name': 'John F. Kennedy International Airport', 'iata_code': 'JFK', 'icao_code': 'KJFK', 'country': 'United States', 'iso_country': 'US', 'city': 'New York', 'lat': 40.6413, 'lon': -73.7781, 'timezone': 'America/New_York'},
    {'name': 'Los Angeles International Airport', 'iata_code': 'LAX', 'icao_code': 'KLAX', 'country': 'United States', 'iso_country': 'US', 'city': 'Los Angeles', 'lat': 33.9416, 'lon': -118.4085, 'timezone': 'America/Los_Angeles'},
    {'name': 'Heathrow Airport', 'iata_code': 'LHR', 'icao_code': 'EGLL', 'country': 'United Kingdom', 'iso_country': 'GB', 'city': 'London', 'lat': 51.4700, 'lon': -0.4543, 'timezone': 'Europe/London'},
    {'name': 'Sheremetyevo International Airport', 'iata_code': 'SVO', 'icao_code': 'UUEE', 'country': 'Russia', 'iso_country': 'RU', 'city': 'Moscow', 'lat': 55.9726, 'lon': 37.4146, 'timezone': 'Europe/Moscow'},
    {'name': 'Domodedovo International Airport', 'iata_code': 'DME', 'icao_code': 'UUDD', 'country': 'Russia', 'iso_country': 'RU', 'city': 'Moscow', 'lat': 55.4088, 'lon': 37.9063, 'timezone': 'Europe/Moscow'},
    {'name': 'Vnukovo International Airport', 'iata_code': 'VKO', 'icao_code': 'UUWW', 'country': 'Russia', 'iso_country': 'RU', 'city': 'Moscow', 'lat': 55.5915, 'lon': 37.2619, 'timezone': 'Europe/Moscow'},
    {'name': 'Charles de Gaulle Airport', 'iata_code': 'CDG', 'icao_code': 'LFPG', 'country': 'France', 'iso_country': 'FR', 'city': 'Paris', 'lat': 49.0097, 'lon': 2.5479, 'timezone': 'Europe/Paris'},
    {'name': 'Frankfurt am Main Airport', 'iata_code': 'FRA', 'icao_code': 'EDDF', 'country': 'Germany', 'iso_country': 'DE', 'city': 'Frankfurt', 'lat': 50.0379, 'lon': 8.5622, 'timezone': 'Europe/Berlin'},
    {'name': 'Amsterdam Airport Schiphol', 'iata_code': 'AMS', 'icao_code': 'EHAM', 'country': 'Netherlands', 'iso_country': 'NL', 'city': 'Amsterdam', 'lat': 52.3105, 'lon': 4.7683, 'timezone': 'Europe/Amsterdam'},
    {'name': 'Sherlock Field (Test Local)', 'iata_code': 'TST', 'icao_code': 'TST1', 'country': 'Testland', 'iso_country': 'TL', 'city': 'Testville', 'lat': 0.0, 'lon': 0.0, 'timezone': 'UTC'}
]


def seed():
    data = read_data()
    local_airports = data.setdefault('airports', [])
    created = 0
    fallback = 0
    for a in AIRPORTS:
        # avoid duplicates in local data.json by iata
        try:
            if any(str(x.get('iata','')).upper() == a['iata_code'].upper() for x in local_airports):
                print(f"Skipping existing local airport {a['iata_code']}")
                continue
        except Exception:
            pass

        now_iso = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
        payload = {
            'name': a['name'],
            'iata_code': a['iata_code'],
            'icao_code': a['icao_code'],
            'lat': a['lat'],
            'lon': a['lon'],
            'airport_class': a.get('airport_class') or '',
            'city': a['city'],
            'country': a['country'],
            'created': now_iso,
            'updated': now_iso,
        }

        try:
            rec = create_record('airports', payload)
            print(f"Created PB airport: {a['iata_code']} -> id={rec.get('id')}")
            created += 1
        except Exception as e:
            # fallback to local data.json
            print(f"PB create failed for {a['iata_code']}: {e}; adding to data.json fallback")
            entry = payload.copy()
            entry['id'] = 'local-' + str(int(time.time() * 1000))
            # ensure fallback uses the PB field names exactly
            local_airports.append(entry)
            fallback += 1

    write_data(data)
    print(f"Seeding complete. PB-created: {created}, fallback-local: {fallback}")


if __name__ == '__main__':
    print(f"Seeding airports to PocketBase at {POCKETBASE_URL}")
    seed()
