import requests, json, sys
BASE='http://127.0.0.1:8000'
results = {}

print('1) List airlines from PB proxy')
try:
    r = requests.get(f'{BASE}/api/pb/collections/airlines')
    print('status', r.status_code)
    lst = r.json()
    print('count', len(lst) if isinstance(lst, list) else 'n/a')
    results['airlines'] = lst
except Exception as e:
    print('airlines error', e)
    results['airlines'] = None

# pick an airline id if available
airline_id = None
if isinstance(results['airlines'], list) and len(results['airlines'])>0:
    airline_id = results['airlines'][0].get('id')
    print('picked airline id', airline_id)
else:
    print('no airline found via PB proxy; trying local /api/airlines')
    try:
        r2 = requests.get(f'{BASE}/api/airlines')
        print('local airlines status', r2.status_code)
        la = r2.json()
        print('local count', len(la))
        if la:
            airline_id = la[0].get('id')
            print('picked local airline id', airline_id)
    except Exception as e:
        print('local airlines error', e)

# Test aircraft purchase if airline_id exists
if airline_id:
    print('\n2) Attempt aircraft purchase')
    payload = {'airlineId': airline_id, 'modelName': 'TestJet', 'price': 123456.0}
    try:
        r = requests.post(f'{BASE}/api/aircraft/purchase', json=payload)
        print('purchase status', r.status_code)
        print(r.text)
        results['purchase'] = r.json()
    except Exception as e:
        print('purchase error', e)
        results['purchase'] = None
else:
    print('Skipping purchase (no airline id)')

# Test create route
print('\n3) Create a test route')
route_payload = {
    'airline': airline_id or 'local-airline',
    'origin': 'AAA',
    'destination': 'BBB',
    'slots_info': [
        {'day':1,'dep':'08:00','arr':'10:00','flightNumber':'TST101'}
    ],
    'price': 5000
}
try:
    r = requests.post(f'{BASE}/api/routes', json=route_payload)
    print('routes POST status', r.status_code)
    print(r.text)
    results['route_create'] = r.json()
except Exception as e:
    print('routes error', e)
    results['route_create'] = None

# Update aircraft_configs (if any exist) - PATCH the first one
print('\n4) Update aircraft_configs (PATCH)')
try:
    r = requests.get(f'{BASE}/api/aircraft_configs')
    cfgs = r.json()
    print('configs count', len(cfgs) if isinstance(cfgs, list) else 'n/a')
    if isinstance(cfgs, list) and len(cfgs)>0:
        cid = cfgs[0].get('id')
        print('patching config', cid)
        patch = {'name': 'patched-'+str(int(time.time())) if 'time' in globals() else 'patched-1', 'config': cfgs[0].get('config')}
        rp = requests.patch(f'{BASE}/api/aircraft_configs/{cid}', json=patch)
        print('patch status', rp.status_code)
        print(rp.text)
        results['patch'] = rp.json()
    else:
        print('no configs to patch')
        results['patch'] = None
except Exception as e:
    print('configs error', e)
    results['patch'] = None

print('\nDone. Summary:')
print(json.dumps(results, indent=2, ensure_ascii=False))
