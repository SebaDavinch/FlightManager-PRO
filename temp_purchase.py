import requests
url='http://127.0.0.1:8000/api/aircraft/purchase'
payload={'airlineId':'ulsdr2eifunfzqu','modelName':'TestJet','price':100000}
r=requests.post(url,json=payload)
print('status', r.status_code)
print('headers', r.headers)
print('text repr', repr(r.text))
