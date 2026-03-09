import json
from pathlib import Path
p=Path('c:/Users/grish/Documents/FlightManagerPro/backend/data.json')
s=p.read_text(encoding='utf-8')
# Try full parse first
try:
    obj=json.loads(s)
    print('OK: already valid')
    exit(0)
except Exception as e:
    print('Initial parse failed:',repr(e))

# Find last closing brace positions and attempt to trim
last_valid=None
for i in range(len(s)-1,0,-1):
    if s[i]=='}':
        try:
            candidate=s[:i+1]
            obj=json.loads(candidate)
            last_valid=candidate
            print('Found valid JSON at pos',i)
            break
        except Exception:
            continue
if last_valid:
    backup=p.with_suffix('.json.bak')
    p.rename(backup)
    Path(backup).write_text(s,encoding='utf-8')
    p.write_text(last_valid,encoding='utf-8')
    print('Repaired: wrote trimmed JSON and backed up original to',backup)
else:
    print('Failed to repair: no trim produced valid JSON')
    exit(2)
