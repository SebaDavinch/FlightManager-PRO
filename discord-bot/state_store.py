import json
import os
import threading
from typing import Any, Dict


class JsonStateStore:
    def __init__(self, path: str):
        self.path = path
        self._lock = threading.Lock()
        self._state: Dict[str, Any] = {
            "last_turn": {},
            "ticket_lang": {},
            "news_config": {},
        }
        self._load()

    def _load(self) -> None:
        os.makedirs(os.path.dirname(self.path), exist_ok=True)
        if not os.path.exists(self.path):
            self._save()
            return
        try:
            with open(self.path, "r", encoding="utf-8") as f:
                raw = json.load(f)
            if isinstance(raw, dict):
                self._state.update(raw)
        except Exception:
            self._save()

    def _save(self) -> None:
        os.makedirs(os.path.dirname(self.path), exist_ok=True)
        with open(self.path, "w", encoding="utf-8") as f:
            json.dump(self._state, f, ensure_ascii=False, indent=2)

    def get(self, key: str, default: Any = None) -> Any:
        with self._lock:
            return self._state.get(key, default)

    def set(self, key: str, value: Any) -> None:
        with self._lock:
            self._state[key] = value
            self._save()

    def get_nested(self, root: str, key: str, default: Any = None) -> Any:
        with self._lock:
            node = self._state.get(root, {})
            if not isinstance(node, dict):
                return default
            return node.get(key, default)

    def set_nested(self, root: str, key: str, value: Any) -> None:
        with self._lock:
            node = self._state.setdefault(root, {})
            if not isinstance(node, dict):
                node = {}
                self._state[root] = node
            node[key] = value
            self._save()
