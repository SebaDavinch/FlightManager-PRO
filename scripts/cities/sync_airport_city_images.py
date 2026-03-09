from __future__ import annotations

import json
import re
import shutil
import unicodedata
from dataclasses import dataclass, asdict
from pathlib import Path

WORKSPACE_ROOT = Path(__file__).resolve().parents[2]
AIRPORTS_TS = WORKSPACE_ROOT / "FlightmanagerPro-main" / "src" / "app" / "data" / "airports.ts"
CITY_IMAGES_DIR = WORKSPACE_ROOT / "FlightmanagerPro-main" / "public" / "city_images"
INDEX_JSON = CITY_IMAGES_DIR / "index.json"
REPORT_JSON = CITY_IMAGES_DIR / "airport_city_sync_report.json"


@dataclass
class SyncRow:
    city: str
    target_file: str
    status: str
    source_file: str | None = None
    note: str | None = None


def normalize_text(value: str) -> str:
    value = unicodedata.normalize("NFD", value)
    value = value.encode("ascii", "ignore").decode("ascii")
    return value.lower().strip()


def slugify_city(city: str) -> str:
    text = normalize_text(city)
    text = re.sub(r"[^a-z0-9]+", "-", text).strip("-")
    return text


def underscore_name(city: str) -> str:
    text = normalize_text(city)
    text = re.sub(r"[^a-z0-9]+", "_", text).strip("_")
    return f"{text}.jpg"


def parse_airport_cities() -> list[str]:
    content = AIRPORTS_TS.read_text(encoding="utf-8")
    cities = re.findall(r"city:\s*'([^']+)'", content)

    seen: set[str] = set()
    out: list[str] = []
    for city in cities:
        key = normalize_text(city)
        if key in seen:
            continue
        seen.add(key)
        out.append(city)
    return out


def load_index_entries() -> list[dict]:
    if not INDEX_JSON.exists():
        return []
    data = json.loads(INDEX_JSON.read_text(encoding="utf-8"))
    if isinstance(data, list):
        return [x for x in data if isinstance(x, dict)]
    return []


def build_city_to_source_map(entries: list[dict]) -> dict[str, Path]:
    by_city: dict[str, Path] = {}
    for row in entries:
        city = str(row.get("city") or "").strip()
        rel_file = str(row.get("filename") or "").strip()
        if not city or not rel_file:
            continue

        source = CITY_IMAGES_DIR / rel_file.replace("\\", "/")
        if not source.exists() or not source.is_file() or source.stat().st_size <= 0:
            continue

        by_city[normalize_text(city)] = source
    return by_city


def fallback_source_scan() -> dict[str, Path]:
    out: dict[str, Path] = {}
    for file in CITY_IMAGES_DIR.rglob("*.jpg"):
        if file.parent == CITY_IMAGES_DIR:
            continue
        out[file.name.lower()] = file
    return out


def main() -> None:
    CITY_IMAGES_DIR.mkdir(parents=True, exist_ok=True)

    airport_cities = parse_airport_cities()
    index_entries = load_index_entries()
    by_city = build_city_to_source_map(index_entries)
    scanned = fallback_source_scan()

    results: list[SyncRow] = []

    for city in airport_cities:
        slug = slugify_city(city)
        target = CITY_IMAGES_DIR / f"{slug}.jpg"

        if target.exists() and target.is_file() and target.stat().st_size > 0:
            results.append(SyncRow(city=city, target_file=target.name, status="exists"))
            continue

        source = by_city.get(normalize_text(city))

        if source is None:
            fallback_name = underscore_name(city).lower()
            source = scanned.get(fallback_name)

        if source is None:
            results.append(SyncRow(city=city, target_file=target.name, status="missing", note="no source file found"))
            continue

        shutil.copy2(source, target)
        results.append(
            SyncRow(
                city=city,
                target_file=target.name,
                status="copied",
                source_file=str(source.relative_to(CITY_IMAGES_DIR)).replace("\\", "/"),
            )
        )

    REPORT_JSON.write_text(
        json.dumps([asdict(r) for r in results], ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    copied = sum(1 for r in results if r.status == "copied")
    exists = sum(1 for r in results if r.status == "exists")
    missing = sum(1 for r in results if r.status == "missing")

    print(f"Report: {REPORT_JSON}")
    print(f"Airport cities total: {len(results)}")
    print(f"Copied: {copied}")
    print(f"Already existed: {exists}")
    print(f"Missing: {missing}")


if __name__ == "__main__":
    main()
