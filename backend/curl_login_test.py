import requests
r=requests.post('http://127.0.0.1:8001/api/auth/login',json={'email':'sebashow45@gmail.com','password':'K1ashka12'})
print(r.status_code)
try:
    print(r.json())
except Exception:
    print(r.text)
