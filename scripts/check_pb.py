import requests

try:
    r = requests.get('http://127.0.0.1:8000/api/pb/health', timeout=10)
    print('status', r.status_code)
    print(r.text)
except Exception as e:
    print('error', e)
