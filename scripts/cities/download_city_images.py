from __future__ import annotations

import argparse
import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import dataclass
from pathlib import Path
from typing import Any

WORKSPACE_ROOT = Path(__file__).resolve().parents[2]
CITY_DIR = WORKSPACE_ROOT / "FlightmanagerPro-main" / "public" / "city_images"
MANIFEST_JSON = CITY_DIR / "city_manifest.json"
REPORT_JSON = CITY_DIR / "download_report.json"
OPENVERSE_API = "https://api.openverse.org/v1/images/"
USER_AGENT = "FlightManagerPro-CityDownloader/1.0"

ALLOWED_LICENSES = {"cc0", "pdm", "by", "by-sa", "cc-by", "cc-by-sa"}
ALLOWED_EXTENSIONS = (".jpg", ".jpeg")
EXCLUDED_SOURCES = {"wikimedia", "wikipedia"}

NEGATIVE_TERMS = (
    "satellite",
    "from space",
    "nasa",
    "planet",
    "map",
    "illustration",
    "render",
    "game screenshot",
    "poster",
    "wallpaper low",
)

POSITIVE_TERMS = (
    "city",
    "cityscape",
    "landmark",
    "skyline",
    "square",
    "cathedral",
    "tower",
    "bridge",
    "park",
)


@dataclass
class DownloadResult:
    city: str
    country: str
    target_file: str
    status: str
    source: str | None = None
    source_page: str | None = None
    source_image: str | None = None
    license: str | None = None
    note: str | None = None


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Download city images into public/city_images")
    parser.add_argument("--start", type=int, default=0, help="Start index in city manifest")
    parser.add_argument("--limit", type=int, default=20, help="How many rows to process")
    parser.add_argument("--sleep", type=float, default=1.2, help="Sleep between rows")
    parser.add_argument("--attempts", type=int, default=4, help="Retry attempts for provider errors")
    parser.add_argument("--retry-base", type=float, default=4.0, help="Initial retry delay seconds")
    return parser.parse_args()


def http_get_json(url: str, timeout: int = 30) -> dict[str, Any]:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        body = resp.read().decode("utf-8", errors="replace")
    return json.loads(body)


def http_download(url: str, path: Path, timeout: int = 60) -> None:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        content_type = str(resp.headers.get("Content-Type") or "").lower()
        data = resp.read()

    if "image/" not in content_type:
        raise RuntimeError(f"Non-image content-type: {content_type}")
    if not is_jpeg_bytes(data):
        raise RuntimeError("Downloaded data is not a JPEG payload")
    path.write_bytes(data)


def is_jpeg_bytes(data: bytes) -> bool:
    return len(data) > 3 and data[:3] == b"\xff\xd8\xff"


def is_valid_file(path: Path) -> bool:
    if not path.exists() or path.stat().st_size <= 0:
        return False
    try:
        head = path.read_bytes()[:8]
    except Exception:
        return False
    return head.startswith(b"\xff\xd8\xff")


def normalize_license_name(value: str) -> str:
    return value.strip().lower().replace("_", "-")


def license_allowed(value: str) -> bool:
    name = normalize_license_name(value)
    if name in ALLOWED_LICENSES:
        return True
    return any(name.startswith(prefix + "-") for prefix in ALLOWED_LICENSES)


def has_bad_terms(text: str) -> bool:
    t = text.lower()
    return any(term in t for term in NEGATIVE_TERMS)


def score_candidate(item: dict[str, Any], city: str, country: str) -> int:
    title = str(item.get("title") or "")
    tags = " ".join(item.get("tags") or []) if isinstance(item.get("tags"), list) else ""
    text = f"{title} {tags}".lower()

    if has_bad_terms(text):
        return -10_000

    score = 0
    if city.lower() in text:
        score += 5
    if country.lower() in text:
        score += 2
    score += sum(1 for term in POSITIVE_TERMS if term in text)

    width = int(item.get("width") or 0)
    height = int(item.get("height") or 0)
    if width >= 2560 and height >= 1440:
        score += 3
    elif width >= 1920 and height >= 1080:
        score += 2

    ratio = width / height if height else 0
    if 1.70 <= ratio <= 1.90:
        score += 3
    elif 1.55 <= ratio <= 2.05:
        score += 1

    source = str(item.get("source") or "").lower()
    if source in {"flickr", "deviantart"}:
        score += 1

    return score


def search_openverse(query: str, page_size: int = 30) -> list[dict[str, Any]]:
    params = {
        "q": query,
        "page_size": str(page_size),
        "mature": "false",
        "license_type": "all",
    }
    url = f"{OPENVERSE_API}?{urllib.parse.urlencode(params)}"
    data = http_get_json(url)
    results = data.get("results") or []
    return [item for item in results if isinstance(item, dict)]


def pick_best_candidate(items: list[dict[str, Any]], city: str, country: str, min_width: int, min_height: int) -> tuple[dict[str, Any] | None, str | None]:
    best: dict[str, Any] | None = None
    best_license: str | None = None
    best_score = -10_000

    for item in items:
        source = str(item.get("source") or "").strip().lower()
        if source in EXCLUDED_SOURCES:
            continue

        image_url = str(item.get("url") or "").strip()
        if not image_url:
            continue

        image_url_l = image_url.lower()
        if not any(image_url_l.endswith(ext) for ext in ALLOWED_EXTENSIONS):
            continue

        width = int(item.get("width") or 0)
        height = int(item.get("height") or 0)
        if width < min_width or height < min_height:
            continue

        license_name = str(item.get("license") or "unknown")
        if not license_allowed(license_name):
            continue

        ratio = width / height if height else 0
        if not (1.55 <= ratio <= 2.05):
            continue

        score = score_candidate(item, city, country)
        if score > best_score:
            best_score = score
            best = item
            best_license = license_name

    return best, best_license


def with_retry_search(query: str, attempts: int, retry_base: float) -> list[dict[str, Any]]:
    delay = max(1.0, retry_base)
    for attempt in range(1, attempts + 1):
        try:
            return search_openverse(query)
        except urllib.error.HTTPError as exc:
            if exc.code in (429, 500, 502, 503, 504) and attempt < attempts:
                time.sleep(delay)
                delay = min(delay * 2, 60.0)
                continue
            raise
    return []


def load_manifest() -> list[dict[str, Any]]:
    if not MANIFEST_JSON.exists():
        raise RuntimeError(f"Manifest not found: {MANIFEST_JSON}")
    return json.loads(MANIFEST_JSON.read_text(encoding="utf-8"))


def main() -> None:
    args = parse_args()
    CITY_DIR.mkdir(parents=True, exist_ok=True)

    rows = load_manifest()
    start = max(0, int(args.start))
    end = min(len(rows), start + max(1, int(args.limit)))
    selected = rows[start:end]

    results: list[DownloadResult] = []

    for idx, row in enumerate(selected, start=1):
        city = str(row.get("city") or "").strip()
        country = str(row.get("country") or "").strip()
        target_file = str(row.get("target_file") or "").strip()
        query = str(row.get("search_query") or "").strip()
        min_width = int(row.get("min_width") or 1920)
        min_height = int(row.get("min_height") or 1080)

        if not city or not target_file or not query:
            results.append(DownloadResult(city=city, country=country, target_file=target_file, status="skipped", note="invalid manifest row"))
            continue

        target_path = CITY_DIR / target_file
        if is_valid_file(target_path):
            results.append(DownloadResult(city=city, country=country, target_file=target_file, status="exists"))
            continue

        try:
            items = with_retry_search(query=query, attempts=max(1, int(args.attempts)), retry_base=max(1.0, float(args.retry_base)))
            best, license_name = pick_best_candidate(items, city, country, min_width=min_width, min_height=min_height)
            if not best:
                results.append(DownloadResult(city=city, country=country, target_file=target_file, status="not_found", note="no suitable 1080p landmark candidate"))
                continue

            image_url = str(best.get("url") or "")
            http_download(image_url, target_path)
            results.append(
                DownloadResult(
                    city=city,
                    country=country,
                    target_file=target_file,
                    status="downloaded",
                    source=str(best.get("source") or ""),
                    source_page=str(best.get("foreign_landing_url") or best.get("detail_url") or ""),
                    source_image=image_url,
                    license=license_name,
                    note="auto-selected 1080p landmark-style image",
                )
            )
        except Exception as exc:
            results.append(DownloadResult(city=city, country=country, target_file=target_file, status="error", note=str(exc)))

        if idx % 10 == 0:
            print(f"Processed {idx}/{len(selected)}")
        time.sleep(max(0.0, float(args.sleep)))

    REPORT_JSON.write_text(json.dumps([r.__dict__ for r in results], ensure_ascii=False, indent=2), encoding="utf-8")

    downloaded = sum(1 for r in results if r.status == "downloaded")
    exists = sum(1 for r in results if r.status == "exists")
    missing = sum(1 for r in results if r.status == "not_found")
    errors = sum(1 for r in results if r.status == "error")

    print(f"Report: {REPORT_JSON}")
    print(f"Downloaded: {downloaded}")
    print(f"Already existed: {exists}")
    print(f"Not found: {missing}")
    print(f"Errors: {errors}")
    print(f"Total in this run: {len(results)}")


if __name__ == "__main__":
    main()
