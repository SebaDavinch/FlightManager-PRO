import json, time
p='c:/Users/grish/Documents/FlightManagerPro/backend/data.json'
with open(p,'r',encoding='utf-8') as f:
    data=json.load(f)
users=data.setdefault('users',[])
email='sebashow45@gmail.com'
# avoid duplicate
if not any(u.get('email','').lower()==email.lower() for u in users):
    new_user={'id':'local-'+str(int(time.time()*1000)),'email':email,'password':'Stream1_er12','nickname':'SebaDavinch','registeredDate':time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())}
    users.append(new_user)
    with open(p,'w',encoding='utf-8') as f:
        json.dump(data,f,ensure_ascii=False,indent=2)
    print('Added user')
else:
    print('User already present')
