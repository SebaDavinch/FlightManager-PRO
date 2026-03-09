import os
from dotenv import load_dotenv

load_dotenv()

DISCORD_BOT_TOKEN = os.getenv("DISCORD_BOT_TOKEN", "")
DISCORD_GUILD_ID = os.getenv("DISCORD_GUILD_ID", "")

POCKETBASE_URL = os.getenv("POCKETBASE_URL", "http://127.0.0.1:8090")
POCKETBASE_ADMIN_TOKEN = os.getenv("POCKETBASE_ADMIN_TOKEN", "")

GAME_BACKEND_URL = os.getenv("GAME_BACKEND_URL", "http://127.0.0.1:8000")
GAME_ADMIN_TOKEN = os.getenv("GAME_ADMIN_TOKEN", "")

ALERT_POLL_SECONDS = int(os.getenv("ALERT_POLL_SECONDS", "60"))
DEFAULT_EMBED_COLOR = os.getenv("DEFAULT_EMBED_COLOR", "#06b6d4")

STATE_FILE = os.path.join(os.path.dirname(__file__), "state", "bot_state.json")

DISCORD_FIELD_CANDIDATES = ["Discord", "discord", "discord_id", "discordId"]
ALERTS_FIELD = "discord_alerts"
LANG_FIELD = "discord_lang"

SUPPORTED_LANGS = {"ru", "en"}
DEFAULT_LANG = "en"


def parse_color(hex_color: str, fallback: int = 0x06B6D4) -> int:
    value = (hex_color or "").strip().lstrip("#")
    if len(value) not in (3, 6):
        return fallback
    if len(value) == 3:
        value = "".join(ch * 2 for ch in value)
    try:
        return int(value, 16)
    except ValueError:
        return fallback
