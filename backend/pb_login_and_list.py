import requests, json
URL = 'http://127.0.0.1:8090'
creds = {'identity': 'sebashow45@gmail.com', 'password': 'Stream1_er12'}
try:
    r = requests.post(f'{URL}/api/collections/users/auth-with-password', json=creds, timeout=10)
    print('AUTH_STATUS', r.status_code)
    try:
        print(json.dumps(r.json(), indent=2, ensure_ascii=False))
    except Exception:
        print(r.text)
    token = None
    try:
        token = r.json().get('token')
    except Exception:
        token = None
    if token:
        headers = {'Authorization': f'Bearer {token}'}
        rr = requests.get(f'{URL}/api/collections/fm_users/records', headers=headers, timeout=10)
        print('FM_USERS_STATUS', rr.status_code)
        try:
            print(json.dumps(rr.json(), indent=2, ensure_ascii=False))
        except Exception:
            print(rr.text)
    else:
        print('No auth token received; trying unauthenticated GET')
        rr = requests.get(f'{URL}/api/collections/fm_users/records', timeout=10)
        print('FM_USERS_STATUS', rr.status_code)
        try:
            print(json.dumps(rr.json(), indent=2, ensure_ascii=False))
        except Exception:
            print(rr.text)
except Exception as e:
    print('ERROR', e)
