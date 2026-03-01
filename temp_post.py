import requests, json
url='http://127.0.0.1:8000/api/aircraft/purchase'
import json
payload=json.load(open('purchase_test_hub.json'))
r=requests.post(url,json=payload)
print(r.status_code)
print(r.text)
