from __future__ import annotations

import ast
import csv
import json
import re
from dataclasses import dataclass, asdict
from pathlib import Path
from typing import Any, Iterable
from urllib.parse import quote_plus

WORKSPACE_ROOT = Path(__file__).resolve().parents[2]
BACKEND_MAIN = WORKSPACE_ROOT / "backend" / "main.py"
FLEET_DIR = WORKSPACE_ROOT / "FlightmanagerPro-main" / "public" / "fleet"
MANIFEST_JSON = FLEET_DIR / "photo_manifest.json"
MANIFEST_CSV = FLEET_DIR / "photo_manifest.csv"
QUALITY_GUIDE = FLEET_DIR / "QUALITY_RULES.md"


@dataclass
class FleetPhotoRow:
    manufacturer: str
    model: str
    production_start_year: int | None
    production_end_year: int | None
    target_file: str
    exists_locally: bool
    jetphotos_search: str
    planespotters_search: str
    airliners_search: str
    flickr_search: str
    openverse_search: str
    duckduckgo_images_search: str
    bing_images_search: str
    status: str
    note: str


def slugify_model(model: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", model.strip().lower())
    return slug.strip("-")


def parse_reference_aircraft(main_py_text: str) -> list[dict[str, Any]]:
    match = re.search(
        r"^REFERENCE_AIRCRAFT_TYPES\s*:\s*List\[Dict\[str,\s*Any\]\]\s*=\s*\[",
        main_py_text,
        flags=re.MULTILINE,
    )
    if not match:
        raise RuntimeError("REFERENCE_AIRCRAFT_TYPES assignment not found in backend/main.py")

    bracket_start = match.end() - 1

    depth = 0
    end = -1
    for i in range(bracket_start, len(main_py_text)):
        ch = main_py_text[i]
        if ch == "[":
            depth += 1
        elif ch == "]":
            depth -= 1
            if depth == 0:
                end = i
                break

    if end < 0:
        raise RuntimeError("Could not locate list end for REFERENCE_AIRCRAFT_TYPES")

    list_text = main_py_text[bracket_start:end + 1]
    data = ast.literal_eval(list_text)
    if not isinstance(data, list):
        raise RuntimeError("REFERENCE_AIRCRAFT_TYPES is not a list")
    return [item for item in data if isinstance(item, dict)]


def dedupe_aircraft(records: Iterable[dict[str, Any]]) -> list[dict[str, Any]]:
    best_by_key: dict[str, dict[str, Any]] = {}

    def score(rec: dict[str, Any]) -> int:
        fields = (
            "manufacturer",
            "model",
            "seats",
            "range_km",
            "cruise_speed_kts",
            "fuel_burn_per_hr",
            "base_acquisition_cost",
            "production_start_year",
            "production_end_year",
        )
        return sum(1 for f in fields if rec.get(f) not in (None, "", 0))

    for rec in records:
        manufacturer = str(rec.get("manufacturer") or "").strip()
        model = str(rec.get("model") or "").strip()
        if not manufacturer or not model:
            continue

        key = f"{manufacturer.lower()}|{model.lower()}"
        current = best_by_key.get(key)
        if current is None or score(rec) > score(current):
            best_by_key[key] = rec

    return sorted(
        best_by_key.values(),
        key=lambda r: (
            int(r.get("production_start_year") or 0),
            str(r.get("manufacturer") or ""),
            str(r.get("model") or ""),
        ),
    )


def build_search_urls(manufacturer: str, model: str) -> dict[str, str]:
    query = f"{manufacturer} {model} full aircraft side view"
    q = quote_plus(query)
    q_bing = quote_plus(f"{query} (site:jetphotos.com OR site:planespotters.net OR site:airliners.net)")
    return {
        "jetphotos": f"https://www.jetphotos.com/photo/keyword/{q}",
        "planespotters": f"https://www.planespotters.net/search?q={q}",
        "airliners": f"https://www.airliners.net/search?keywords={q}",
        "flickr": f"https://www.flickr.com/search/?text={q}",
        "openverse": f"https://openverse.org/search/image?q={q}",
        "duckduckgo_images": f"https://duckduckgo.com/?q={q}&iax=images&ia=images",
        "bing_images": f"https://www.bing.com/images/search?q={q_bing}",
    }


def write_quality_guide(path: Path) -> None:
    text = """# Fleet Photo Quality Rules

Use this checklist for every aircraft background:

1. Full aircraft must be visible in frame (nose + tail + both wings as a whole aircraft).
2. Reject close-ups: wing only, winglet only, engine only, cockpit detail, cabin interior.
3. Prefer side or 3/4 side exterior view with clear silhouette.
4. Avoid heavy occlusion, aggressive cropping, or cluttered foreground.
5. Keep aircraft centered enough for card backgrounds and text readability.
6. Verify licensing/usage rights before download or redistribution.

Primary source: JetPhotos.
Secondary sources: Planespotters, Airliners.net, Flickr, Openverse, image-search aggregators.
"""
    path.write_text(text, encoding="utf-8")


def main() -> None:
    FLEET_DIR.mkdir(parents=True, exist_ok=True)

    text = BACKEND_MAIN.read_text(encoding="utf-8")
    parsed = parse_reference_aircraft(text)
    unique = dedupe_aircraft(parsed)

    rows: list[FleetPhotoRow] = []
    for rec in unique:
        manufacturer = str(rec.get("manufacturer") or "").strip()
        model = str(rec.get("model") or "").strip()
        slug = slugify_model(model)
        target_file = f"{slug}.jpg"
        target_path = FLEET_DIR / target_file

        urls = build_search_urls(manufacturer, model)
        rows.append(
            FleetPhotoRow(
                manufacturer=manufacturer,
                model=model,
                production_start_year=(int(rec["production_start_year"]) if rec.get("production_start_year") not in (None, "") else None),
                production_end_year=(int(rec["production_end_year"]) if rec.get("production_end_year") not in (None, "") else None),
                target_file=target_file,
                exists_locally=target_path.exists(),
                jetphotos_search=urls["jetphotos"],
                planespotters_search=urls["planespotters"],
                airliners_search=urls["airliners"],
                flickr_search=urls["flickr"],
                openverse_search=urls["openverse"],
                duckduckgo_images_search=urls["duckduckgo_images"],
                bing_images_search=urls["bing_images"],
                status="ready" if target_path.exists() else "missing",
                note="Select full-aircraft shot only",
            )
        )

    MANIFEST_JSON.write_text(
        json.dumps([asdict(row) for row in rows], ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    with MANIFEST_CSV.open("w", newline="", encoding="utf-8") as csv_file:
        writer = csv.DictWriter(csv_file, fieldnames=list(asdict(rows[0]).keys()) if rows else [])
        if rows:
            writer.writeheader()
            for row in rows:
                writer.writerow(asdict(row))

    write_quality_guide(QUALITY_GUIDE)

    total = len(rows)
    ready = sum(1 for row in rows if row.exists_locally)
    print(f"Manifest generated: {MANIFEST_JSON}")
    print(f"CSV generated: {MANIFEST_CSV}")
    print(f"Quality guide: {QUALITY_GUIDE}")
    print(f"Coverage: {ready}/{total} images present in {FLEET_DIR}")


if __name__ == "__main__":
    main()
