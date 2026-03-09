import os
import requests
import socket
from urllib.parse import urlparse
from dotenv import load_dotenv, dotenv_values

BASE_DIR = os.path.dirname(__file__)
env_path = os.path.join(BASE_DIR, '.env')
load_dotenv(env_path)
# Prefer explicit values from the .env file to avoid picking up external process env overrides
env_vals = dotenv_values(env_path) if os.path.exists(env_path) else {}
POCKETBASE_URL = env_vals.get('POCKETBASE_URL') or os.getenv('POCKETBASE_URL') or 'http://127.0.0.1:8090'
ADMIN_TOKEN = env_vals.get('POCKETBASE_ADMIN_TOKEN') or os.getenv('POCKETBASE_ADMIN_TOKEN')

print(f"[pocketbase_client] POCKETBASE_URL={POCKETBASE_URL}")

def _headers(auth_token: str = None):
    h = {'Content-Type': 'application/json'}
    if ADMIN_TOKEN:
        h['X-Admin-Token'] = ADMIN_TOKEN
    if auth_token:
        h['Authorization'] = f'Bearer {auth_token}'
    return h

def health():
    # First, try a simple TCP connect to the pocketbase host:port to determine
    # whether the service is reachable at all. This avoids treating HTTP 4xx/5xx
    # responses as an unreachable backend during development.
    try:
        parsed = urlparse(POCKETBASE_URL)
        host = parsed.hostname or '127.0.0.1'
        port = parsed.port or (443 if parsed.scheme == 'https' else 80)
        sock = socket.create_connection((host, port), timeout=2)
        sock.close()
    except Exception as e:
        return {"ok": False, "error": f"unreachable: {e}"}

    # If TCP connect succeeded, attempt an HTTP call — treat 401/403/503 as
    # reachable but unauthorized/unavailable for management operations.
    try:
        r = requests.get(f"{POCKETBASE_URL}/api/collections", headers=_headers(), timeout=5)
        if r.status_code in (401, 403):
            return {"ok": True, "unauthorized": True}
        if r.status_code >= 500:
            return {"ok": True, "available": False, "status": r.status_code}
        r.raise_for_status()
        return {"ok": True}
    except Exception as e:
        return {"ok": True, "note": str(e)}

def get_records(collection: str, params: dict = None, auth_token: str = None):
    url = f"{POCKETBASE_URL}/api/collections/{collection}/records"
    try:
        r = requests.get(url, params=params, headers=_headers(auth_token=auth_token))
        if not r.ok:
            # return an empty list for callers to gracefully fallback to local store
            try:
                body = r.json()
            except Exception:
                body = r.text
            print(f"[pocketbase_client] get_records failed: {r.status_code} {body}")
            return []
        return r.json()
    except Exception as e:
        # network/auth errors — surface minimal info but let callers fallback
        print(f"[pocketbase_client] exception in get_records: {e}")
        return []


def get_record(collection: str, record_id: str, auth_token: str = None):
    """Get a single record by id from a PocketBase collection."""
    url = f"{POCKETBASE_URL}/api/collections/{collection}/records/{record_id}"
    try:
        r = requests.get(url, headers=_headers(auth_token=auth_token))
        if not r.ok:
            try:
                body = r.json()
            except Exception:
                body = r.text
            print(f"[pocketbase_client] get_record failed: {r.status_code} {body}")
            return None
        return r.json()
    except Exception as e:
        print(f"[pocketbase_client] exception in get_record: {e}")
        return None

def list_collections():
    url = f"{POCKETBASE_URL}/api/collections"
    try:
        r = requests.get(url, headers=_headers())
        if not r.ok:
            try:
                body = r.json()
            except Exception:
                body = r.text
            print(f"[pocketbase_client] list_collections failed: {r.status_code} {body}")
            return []
        return r.json()
    except Exception as e:
        print(f"[pocketbase_client] exception in list_collections: {e}")
        return []

def create_record(collection: str, data: dict, auth_token: str = None):
    url = f"{POCKETBASE_URL}/api/collections/{collection}/records"
    r = requests.post(url, json=data, headers=_headers(auth_token=auth_token))
    if not r.ok:
        try:
            body = r.json()
        except Exception:
            body = r.text
        raise Exception(f"PocketBase create_record failed: {r.status_code} {body}")
    return r.json()


def update_record(collection: str, record_id: str, data: dict, auth_token: str = None):
    """Update an existing record in a PocketBase collection. Requires admin token for non-public writes."""
    url = f"{POCKETBASE_URL}/api/collections/{collection}/records/{record_id}"
    r = requests.patch(url, json=data, headers=_headers(auth_token=auth_token))
    if not r.ok:
        try:
            body = r.json()
        except Exception:
            body = r.text
        raise Exception(f"PocketBase update_record failed: {r.status_code} {body}")
    return r.json()


def delete_record(collection: str, record_id: str, auth_token: str = None):
    """Delete a record from a PocketBase collection."""
    url = f"{POCKETBASE_URL}/api/collections/{collection}/records/{record_id}"
    r = requests.delete(url, headers=_headers(auth_token=auth_token))
    if not r.ok:
        try:
            body = r.json()
        except Exception:
            body = r.text
        raise Exception(f"PocketBase delete_record failed: {r.status_code} {body}")
    return {'ok': True}

def create_user(email: str, password: str, data: dict = None):
    payload = data.copy() if data else {}
    nickname = payload.pop('nickname', None)
    if nickname and not payload.get('username'):
        payload['username'] = nickname
    payload.update({
        'email': email,
        'password': password,
        'passwordConfirm': password,
    })
    # create user record in game users collection `fm_users` (game-level users)
    url = f"{POCKETBASE_URL}/api/collections/fm_users/records"
    r = requests.post(url, json=payload, headers=_headers())
    if not r.ok:
        try:
            body = r.json()
        except Exception:
            body = r.text
        raise Exception(f"PocketBase create_user failed: {r.status_code} {body}")
    return r.json()

def auth_with_password(email: str, password: str):
    # For game authentication prefer the `fm_users` collection. Try JSON first
    # then multipart/form-data if JSON is rejected by the server. As a secondary
    # fallback try the legacy `users` collection.
    collections_to_try = ['fm_users', 'users']
    for coll in collections_to_try:
        url = f"{POCKETBASE_URL}/api/collections/{coll}/auth-with-password"
        # JSON attempt
        try:
            r = requests.post(url, json={'identity': email, 'password': password}, headers=_headers(), timeout=5)
            if r.ok:
                return r.json()
        except Exception:
            pass

        # form-data attempt (no explicit Content-Type)
        try:
            headers = {}
            if ADMIN_TOKEN:
                headers['X-Admin-Token'] = ADMIN_TOKEN
            r2 = requests.post(url, data={'identity': email, 'password': password}, headers=headers, timeout=5)
            if r2.ok:
                return r2.json()
        except Exception:
            pass

    raise Exception('PocketBase auth failed for fm_users and users')
