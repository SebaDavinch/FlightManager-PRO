import json
p='c:/Users/grish/Documents/FlightManagerPro/backend/data.json'
try:
    with open(p,'r',encoding='utf-8') as f:
        json.load(f)
    print('OK')
except Exception as e:
    print('ERR',repr(e))
    raise
