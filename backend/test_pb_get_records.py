import json
from backend import pocketbase_client
print('POCKETBASE_URL', pocketbase_client.POCKETBASE_URL)
res = pocketbase_client.get_records('fm_users')
print('RESULT:', json.dumps(res, ensure_ascii=False))
