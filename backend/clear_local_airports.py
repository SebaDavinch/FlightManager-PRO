import os
import json

DATA_FILE = os.path.join(os.path.dirname(__file__), 'data.json')

def main():
    if not os.path.exists(DATA_FILE):
        print('data.json not found')
        return
    with open(DATA_FILE, 'r', encoding='utf-8') as f:
        data = json.load(f)
    before = len(data.get('airports', []))
    data['airports'] = []
    with open(DATA_FILE, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f'Cleared local airports: before={before}, after=0')

if __name__ == "__main__":
    main()
