import traceback
from backend import pocketbase_client

try:
    resp = pocketbase_client.get_records('airlines')
    print('resp type:', type(resp))
    items = resp.get('items') if isinstance(resp, dict) else resp
    print('items count:', len(items or []))
    for i, it in enumerate(items or []):
        print(i, type(it))
        try:
            print('keys:', list(it.keys()))
        except Exception:
            print('item not dict')
        try:
            nm = (it.get('name') or it.get('title') or it.get('airline') or it.get('company') or '')
            print('nm raw:', nm)
        except Exception:
            traceback.print_exc()
except Exception:
    traceback.print_exc()
