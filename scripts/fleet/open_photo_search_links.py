from __future__ import annotations

import argparse
import json
import webbrowser
from pathlib import Path

WORKSPACE_ROOT = Path(__file__).resolve().parents[2]
MANIFEST_JSON = WORKSPACE_ROOT / "FlightmanagerPro-main" / "public" / "fleet" / "photo_manifest.json"
FLEET_DIR = WORKSPACE_ROOT / "FlightmanagerPro-main" / "public" / "fleet"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Open photo search links for manual fleet curation")
    parser.add_argument("--start", type=int, default=0, help="Start row index")
    parser.add_argument("--limit", type=int, default=10, help="How many aircraft rows to open")
    parser.add_argument(
        "--sources",
        nargs="+",
        default=["jetphotos_search", "planespotters_search", "airliners_search", "flickr_search", "openverse_search"],
        choices=[
            "jetphotos_search",
            "planespotters_search",
            "airliners_search",
            "flickr_search",
            "openverse_search",
            "duckduckgo_images_search",
            "bing_images_search",
        ],
        help="Which source links to open",
    )
    parser.add_argument("--missing-only", action="store_true", help="Open links only for rows that do not have a local image yet")
    return parser.parse_args()


def has_local_image(target_file: str) -> bool:
    path = FLEET_DIR / target_file
    return path.exists() and path.is_file()


def main() -> None:
    args = parse_args()
    rows = json.loads(MANIFEST_JSON.read_text(encoding="utf-8"))

    if args.missing_only:
        rows = [row for row in rows if not has_local_image(str(row.get("target_file") or ""))]

    start = max(0, args.start)
    end = min(len(rows), start + max(1, args.limit))
    selected = rows[start:end]

    for idx, row in enumerate(selected, start=start):
        model = row.get("model")
        manufacturer = row.get("manufacturer")
        print(f"[{idx}] {manufacturer} {model}")
        for source_key in args.sources:
            url = row.get(source_key)
            if not url:
                continue
            print(f"  - {source_key}: {url}")
            webbrowser.open_new_tab(url)


if __name__ == "__main__":
    main()
