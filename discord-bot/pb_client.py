from __future__ import annotations

from typing import Any, Dict, List, Optional
import requests


class PocketBaseClient:
    def __init__(self, base_url: str, admin_token: str = ""):
        self.base_url = base_url.rstrip("/")
        self.admin_token = admin_token

    def _headers(self) -> Dict[str, str]:
        headers = {"Content-Type": "application/json"}
        if self.admin_token:
            headers["X-Admin-Token"] = self.admin_token
        return headers

    @staticmethod
    def _items(payload: Any) -> List[dict]:
        if isinstance(payload, dict):
            items = payload.get("items")
            if isinstance(items, list):
                return items
        if isinstance(payload, list):
            return payload
        return []

    @staticmethod
    def q(value: Any) -> str:
        return str(value).replace('"', '\\"')

    def get_records(self, collection: str, params: Optional[Dict[str, Any]] = None) -> List[dict]:
        url = f"{self.base_url}/api/collections/{collection}/records"
        resp = requests.get(url, params=params or {}, headers=self._headers(), timeout=10)
        if not resp.ok:
            return []
        return self._items(resp.json())

    def get_record(self, collection: str, record_id: str) -> Optional[dict]:
        url = f"{self.base_url}/api/collections/{collection}/records/{record_id}"
        resp = requests.get(url, headers=self._headers(), timeout=10)
        if not resp.ok:
            return None
        return resp.json()

    def create_record(self, collection: str, payload: Dict[str, Any]) -> dict:
        url = f"{self.base_url}/api/collections/{collection}/records"
        resp = requests.post(url, json=payload, headers=self._headers(), timeout=10)
        resp.raise_for_status()
        return resp.json()

    def update_record(self, collection: str, record_id: str, payload: Dict[str, Any]) -> dict:
        url = f"{self.base_url}/api/collections/{collection}/records/{record_id}"
        resp = requests.patch(url, json=payload, headers=self._headers(), timeout=10)
        resp.raise_for_status()
        return resp.json()

    def find_fm_user_by_id(self, user_id: str) -> Optional[dict]:
        return self.get_record("fm_users", user_id)

    def find_fm_user_by_discord(self, discord_id: str, field_candidates: List[str]) -> Optional[dict]:
        did = self.q(discord_id)
        for field in field_candidates:
            rows = self.get_records(
                "fm_users",
                {
                    "perPage": 1,
                    "filter": f'{field} = "{did}"',
                },
            )
            if rows:
                return rows[0]
        return None

    def link_fm_user_discord(self, user_id: str, discord_id: str, field_candidates: List[str]) -> bool:
        for field in field_candidates:
            try:
                self.update_record("fm_users", user_id, {field: str(discord_id)})
                return True
            except Exception:
                continue
        return False

    def set_fm_user_field(self, user_id: str, field_name: str, value: Any) -> bool:
        try:
            self.update_record("fm_users", user_id, {field_name: value})
            return True
        except Exception:
            return False

    def list_user_airlines(self, user_id: str) -> List[dict]:
        uid = self.q(user_id)
        return self.get_records("airlines", {"perPage": 200, "filter": f'user = "{uid}"'})

    def list_airlines_by_world(self, world_id: str, per_page: int = 200) -> List[dict]:
        wid = self.q(world_id)
        return self.get_records("airlines", {"perPage": max(1, int(per_page)), "filter": f'world = "{wid}"'})

    def list_routes_by_airline(self, airline_id: str) -> List[dict]:
        aid = self.q(airline_id)
        return self.get_records("routes", {"perPage": 1000, "filter": f'airline_id = "{aid}"'})

    def list_fleet_by_airline(self, airline_id: str, world_id: Optional[str] = None) -> List[dict]:
        aid = self.q(airline_id)
        if world_id:
            wid = self.q(world_id)
            flt = f'airline_id = "{aid}" && world_id = "{wid}"'
        else:
            flt = f'airline_id = "{aid}"'
        return self.get_records("aircraft_world", {"perPage": 1000, "filter": flt})

    def latest_finance_row(self, airline_id: str, world_id: Optional[str] = None) -> Optional[dict]:
        aid = self.q(airline_id)
        flt = f'airline_id = "{aid}"'
        if world_id:
            wid = self.q(world_id)
            flt += f' && world_id = "{wid}"'
        rows = self.get_records(
            "airline_daily_finance",
            {"perPage": 1, "page": 1, "sort": "-created", "filter": flt},
        )
        return rows[0] if rows else None

    def get_world(self, world_id: str) -> Optional[dict]:
        return self.get_record("worlds", world_id)

    def list_worlds(self) -> List[dict]:
        return self.get_records("worlds", {"perPage": 1000})

    def resolve_world(self, world_ref: str) -> Optional[dict]:
        target = str(world_ref or "").strip().lower()
        if not target:
            return None

        direct = self.get_world(world_ref)
        if direct:
            return direct

        worlds = self.list_worlds()
        for world in worlds:
            world_id = str(world.get("id") or "").strip().lower()
            name = str(world.get("name") or "").strip().lower()
            slug = str(world.get("slug") or world.get("serverId") or "").strip().lower()
            if target in {world_id, name, slug}:
                return world
        return None

    def get_alliance(self, alliance_id: str) -> Optional[dict]:
        if not str(alliance_id or "").strip():
            return None
        return self.get_record("alliances", str(alliance_id))

    def list_users_by_alliance(self, alliance_id: str) -> List[dict]:
        aid = self.q(alliance_id)
        rows = self.get_records("fm_users", {"perPage": 5000, "filter": f'alliance = "{aid}"'})
        if rows:
            return rows

        all_users = self.get_records("fm_users", {"perPage": 5000})
        fallback: List[dict] = []
        for user in all_users:
            relation = user.get("alliance")
            if isinstance(relation, list):
                if any(str(item or "").strip() == str(alliance_id) for item in relation):
                    fallback.append(user)
            elif str(relation or "").strip() == str(alliance_id):
                fallback.append(user)
        return fallback

    def list_users_for_alerts(self) -> List[dict]:
        return self.get_records("fm_users", {"perPage": 1000})
