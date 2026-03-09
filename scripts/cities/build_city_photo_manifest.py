from __future__ import annotations

import csv
import json
import re
import unicodedata
from dataclasses import asdict, dataclass
from pathlib import Path
from urllib.parse import quote_plus

WORKSPACE_ROOT = Path(__file__).resolve().parents[2]
AIRPORTS_TS = WORKSPACE_ROOT / "FlightmanagerPro-main" / "src" / "app" / "data" / "airports.ts"
CITY_DIR = WORKSPACE_ROOT / "FlightmanagerPro-main" / "public" / "city_images"
MANIFEST_JSON = CITY_DIR / "city_manifest.json"
MANIFEST_CSV = CITY_DIR / "city_manifest.csv"
QUALITY_RULES = CITY_DIR / "QUALITY_RULES.md"

LANDMARK_HINTS: dict[str, str] = {
    "Moscow": "Red Square Spasskaya Tower clock full view",
    "St. Petersburg": "Palace Square Saint Isaac Cathedral New Holland full view",
    "Dubai": "Burj Khalifa Burj Al Arab full view",
    "New York": "Manhattan skyline Central Park full view",
    "Los Angeles": "Hollywood Sign full view",
    "London": "Big Ben Elizabeth Tower full view",
    "Paris": "Eiffel Tower full view",
    "Tokyo": "Tokyo Tower skyline full view",
    "Rome": "Colosseum full view",
    "Barcelona": "Sagrada Familia full view",
    "Istanbul": "Hagia Sophia Blue Mosque full view",
    "Singapore": "Marina Bay skyline full view",
    "Chicago": "downtown skyline full view",
    "Sydney": "Sydney Opera House Harbour Bridge full view",
    "Rio de Janeiro": "Christ the Redeemer Sugarloaf full view",
    "Cairo": "Pyramids Giza full view",
}

BAD_TERMS = (
    "satellite",
    "from space",
    "nasa",
    "planet",
    "map",
    "cartoon",
    "illustration",
    "render",
    "low quality",
    "blurry",
)


@dataclass
class CityPhotoRow:
    city: str
    country: str
    target_file: str
    search_query: str
    min_width: int
    min_height: int
    preferred_ratio: str
    openverse_search: str
    status: str
    note: str


def slugify(text: str) -> str:
    normalized = unicodedata.normalize("NFD", text)
    ascii_text = normalized.encode("ascii", "ignore").decode("ascii")
    slug = re.sub(r"[^a-z0-9]+", "-", ascii_text.lower()).strip("-")
    return slug


def parse_airports() -> list[tuple[str, str]]:
    content = AIRPORTS_TS.read_text(encoding="utf-8")
    pattern = re.compile(r"city:\s*'([^']+)'\s*,\s*country:\s*'([^']+)'")
    found = pattern.findall(content)

    seen: set[str] = set()
    rows: list[tuple[str, str]] = []
    for city, country in found:
        key = city.strip().lower()
        if key in seen:
            continue
        seen.add(key)
        rows.append((city.strip(), country.strip()))
    return sorted(rows, key=lambda x: x[0])


def build_query(city: str, country: str) -> str:
    hint = LANDMARK_HINTS.get(city, "landmark skyline city center full view")
    banned = " ".join(f"-{term}" for term in BAD_TERMS)
    return f"{city} {country} {hint} 1920x1080 landscape {banned}".strip()


def write_quality_rules() -> None:
    text = """# City Images Quality Rules

1. Resolution must be at least 1920x1080.
2. Frame must show a clear city landmark or beautiful full city plan.
3. Do not use satellite, space, map-like, heavily blurred, or low-detail images.
4. Prefer iconic landmarks and recognizable city identity.
5. Prefer landscape orientation close to 16:9.
6. Keep composition readable for UI overlays.
"""
    QUALITY_RULES.write_text(text, encoding="utf-8")


def main() -> None:
    CITY_DIR.mkdir(parents=True, exist_ok=True)

    cities = parse_airports()
    rows: list[CityPhotoRow] = []

    for city, country in cities:
        slug = slugify(city)
        query = build_query(city, country)
        rows.append(
            CityPhotoRow(
                city=city,
                country=country,
                target_file=f"{slug}.jpg",
                search_query=query,
                min_width=1920,
                min_height=1080,
                preferred_ratio="16:9",
                openverse_search=f"https://openverse.org/search/image?q={quote_plus(query)}",
                status="ready" if (CITY_DIR / f"{slug}.jpg").exists() else "missing",
                note="landmark-focused 1080p city image",
            )
        )

    MANIFEST_JSON.write_text(json.dumps([asdict(row) for row in rows], ensure_ascii=False, indent=2), encoding="utf-8")

    with MANIFEST_CSV.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(asdict(rows[0]).keys()) if rows else [])
        if rows:
            writer.writeheader()
            for row in rows:
                writer.writerow(asdict(row))

    write_quality_rules()

    total = len(rows)
    ready = sum(1 for row in rows if row.status == "ready")
    print(f"Manifest generated: {MANIFEST_JSON}")
    print(f"CSV generated: {MANIFEST_CSV}")
    print(f"Quality rules: {QUALITY_RULES}")
    print(f"Coverage: {ready}/{total} city images present")


if __name__ == "__main__":
    main()
