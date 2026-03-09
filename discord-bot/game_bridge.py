from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, List, Optional

import requests


class GameBackendBridge:
    def __init__(self, base_url: str, admin_token: str = "") -> None:
        self.base_url = str(base_url or "").rstrip("/")
        self.admin_token = str(admin_token or "").strip()

    @property
    def enabled(self) -> bool:
        return bool(self.base_url)

    def _headers(self) -> Dict[str, str]:
        headers = {"Content-Type": "application/json"}
        if self.admin_token:
            headers["X-Admin-Token"] = self.admin_token
            headers["Authorization"] = f"Bearer {self.admin_token}"
        return headers

    def _get_admin_discord(self) -> Optional[Dict[str, Any]]:
        if not self.enabled:
            return None
        try:
            resp = requests.get(
                f"{self.base_url}/api/admin/discord",
                headers=self._headers(),
                timeout=8,
            )
            if not resp.ok:
                return None
            payload = resp.json()
            return payload if isinstance(payload, dict) else None
        except Exception:
            return None

    def _put_admin_discord(self, payload: Dict[str, Any]) -> bool:
        if not self.enabled:
            return False
        try:
            resp = requests.put(
                f"{self.base_url}/api/admin/discord",
                json=payload,
                headers=self._headers(),
                timeout=8,
            )
            return bool(resp.ok)
        except Exception:
            return False

    def gateway_call(self, op: str, params: Optional[Dict[str, Any]] = None) -> Optional[Dict[str, Any]]:
        if not self.enabled:
            return None
        try:
            resp = requests.post(
                f"{self.base_url}/api/gateway",
                json={"op": str(op or "").strip(), "params": params or {}},
                headers=self._headers(),
                timeout=10,
            )
            if not resp.ok:
                return None
            payload = resp.json()
            return payload if isinstance(payload, dict) else None
        except Exception:
            return None

    def get_alliance_settings(self, alliance_id: str, user_id: str) -> Optional[Dict[str, Any]]:
        return self.gateway_call(
            "alliances.settings.get",
            {
                "alliance_id": str(alliance_id or "").strip(),
                "user_id": str(user_id or "").strip(),
            },
        )

    def set_alliance_settings(
        self,
        alliance_id: str,
        user_id: str,
        discord_config: Optional[Dict[str, Any]] = None,
        notification_prefs: Optional[Dict[str, Any]] = None,
    ) -> Optional[Dict[str, Any]]:
        params: Dict[str, Any] = {
            "alliance_id": str(alliance_id or "").strip(),
            "user_id": str(user_id or "").strip(),
        }
        if isinstance(discord_config, dict):
            params["discord_config"] = discord_config
        if isinstance(notification_prefs, dict):
            params["notification_prefs"] = notification_prefs
        return self.gateway_call("alliances.settings.set", params)

    def get_alliance_discord_resources(self, alliance_id: str, user_id: str, server_id: str = "") -> Optional[Dict[str, Any]]:
        params: Dict[str, Any] = {
            "alliance_id": str(alliance_id or "").strip(),
            "user_id": str(user_id or "").strip(),
        }
        if str(server_id or "").strip():
            params["server_id"] = str(server_id).strip()
        return self.gateway_call("alliances.discord.resources", params)

    def get_discord_notify_feed(self, discord_id: str, limit: int = 20, include_read: bool = False) -> Optional[Dict[str, Any]]:
        return self.gateway_call(
            "discord.notify.feed",
            {
                "discord_id": str(discord_id or "").strip(),
                "limit": max(1, min(int(limit or 20), 100)),
                "include_read": bool(include_read),
            },
        )

    def get_discord_notify_preferences(self, discord_id: str) -> Optional[Dict[str, Any]]:
        return self.gateway_call(
            "discord.notify.preferences.get",
            {
                "discord_id": str(discord_id or "").strip(),
            },
        )

    def ack_discord_notifications(self, discord_id: str, notification_ids: List[str]) -> Optional[Dict[str, Any]]:
        ids = [str(item or "").strip() for item in (notification_ids or []) if str(item or "").strip()]
        if not ids:
            return None
        return self.gateway_call(
            "discord.notify.ack",
            {
                "discord_id": str(discord_id or "").strip(),
                "notification_ids": ids,
            },
        )

    @staticmethod
    def _ensure_envelope(source: Optional[Dict[str, Any]]) -> Dict[str, Any]:
        src = source if isinstance(source, dict) else {}
        stats = src.get("stats") if isinstance(src.get("stats"), dict) else {}
        bot_info = src.get("botInfo") if isinstance(src.get("botInfo"), dict) else {}
        commands = src.get("commands") if isinstance(src.get("commands"), list) else []
        logs = src.get("logs") if isinstance(src.get("logs"), list) else []
        return {
            "stats": stats,
            "botInfo": bot_info,
            "commands": commands,
            "logs": logs,
        }

    def update_runtime(self, stats_patch: Dict[str, Any], bot_info_patch: Optional[Dict[str, Any]] = None) -> bool:
        current = self._get_admin_discord()
        if not current:
            return False

        envelope = self._ensure_envelope(current)
        envelope["stats"].update({k: v for k, v in (stats_patch or {}).items() if v is not None})
        if isinstance(bot_info_patch, dict):
            envelope["botInfo"].update({k: v for k, v in bot_info_patch.items() if v is not None})
        return self._put_admin_discord(envelope)

    def increment_command_usage(self, name: str, description: str = "", category: str = "Game") -> bool:
        current = self._get_admin_discord()
        if not current:
            return False

        envelope = self._ensure_envelope(current)
        commands: List[Dict[str, Any]] = [c for c in envelope["commands"] if isinstance(c, dict)]

        found = None
        for item in commands:
            if str(item.get("name") or "").strip().lower() == str(name or "").strip().lower():
                found = item
                break

        if found is None:
            commands.append({
                "name": str(name or "").strip() or "unknown",
                "description": str(description or "").strip(),
                "uses": 1,
                "category": str(category or "Game").strip() or "Game",
            })
        else:
            found["uses"] = int(found.get("uses") or 0) + 1
            if description and not found.get("description"):
                found["description"] = str(description)
            if category and not found.get("category"):
                found["category"] = str(category)

        envelope["commands"] = commands
        return self._put_admin_discord(envelope)

    def append_log(self, level: str, message: str, source: str = "Bot", max_items: int = 300) -> bool:
        current = self._get_admin_discord()
        if not current:
            return False

        envelope = self._ensure_envelope(current)
        logs: List[Dict[str, Any]] = [row for row in envelope["logs"] if isinstance(row, dict)]

        ts = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
        next_id = str(int(datetime.utcnow().timestamp() * 1000))
        logs.insert(0, {
            "id": next_id,
            "timestamp": ts,
            "level": str(level or "info"),
            "message": str(message or ""),
            "source": str(source or "Bot"),
        })

        if max_items > 0 and len(logs) > max_items:
            logs = logs[:max_items]

        envelope["logs"] = logs
        return self._put_admin_discord(envelope)