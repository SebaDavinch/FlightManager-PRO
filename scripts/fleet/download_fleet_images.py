from __future__ import annotations

import json
import argparse
import re
import time
from urllib.parse import urlparse
import urllib.parse
import urllib.request
import urllib.error
from dataclasses import dataclass
from pathlib import Path
from typing import Any

WORKSPACE_ROOT = Path(__file__).resolve().parents[2]
FLEET_DIR = WORKSPACE_ROOT / "FlightmanagerPro-main" / "public" / "fleet"
MANIFEST_JSON = FLEET_DIR / "photo_manifest.json"
REPORT_JSON = FLEET_DIR / "download_report.json"

OPENVERSE_API = "https://api.openverse.org/v1/images/"
USER_AGENT = "FlightManagerPro-FleetDownloader/1.2 (non-commercial educational use; contact: local project maintainer)"

BAD_TERMS = (
    "cockpit",
    "cabin",
    "interior",
    "winglet",
    "wing",
    "engine",
    "close-up",
    "detail",
    "instrument",
)

GOOD_TERMS = (
    "side",
    "profile",
    "taxi",
    "takeoff",
    "landing",
    "aircraft",
    "airplane",
)

ALLOWED_LICENSES = {
    "cc0",
    "pdm",
    "by",
    "by-sa",
    "cc-by",
    "cc-by-sa",
}

EXCLUDED_SOURCES = {
    "wikimedia",
    "wikipedia",
}

ALLOWED_IMAGE_EXTENSIONS = (".jpg", ".jpeg", ".png", ".webp")


@dataclass
class DownloadResult:
    model: str
    manufacturer: str
    target_file: str
    status: str
    source_page: str | None = None
    source_image: str | None = None
    license: str | None = None
    note: str | None = None


def http_get_json(url: str, timeout: int = 30) -> dict[str, Any]:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as response:
        body = response.read().decode("utf-8", errors="replace")
    return json.loads(body)


def http_download(url: str, path: Path, timeout: int = 60) -> None:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as response:
        content_type = str(response.headers.get("Content-Type") or "").lower()
        data = response.read()

    if "image/" not in content_type:
        raise RuntimeError(f"Non-image content-type: {content_type}")

    if not is_image_bytes(data):
        raise RuntimeError("Downloaded content is not a valid image payload")

    path.write_bytes(data)


def is_image_bytes(data: bytes) -> bool:
    if not data:
        return False
    return (
        data.startswith(b"\xff\xd8\xff")
        or data.startswith(b"\x89PNG\r\n\x1a\n")
        or data.startswith(b"RIFF") and b"WEBP" in data[:16]
    )


def is_valid_image_file(path: Path) -> bool:
    if not path.exists() or path.stat().st_size <= 0:
        return False
    try:
        head = path.read_bytes()[:32]
    except Exception:
        return False
    return is_image_bytes(head)


def score_title(title: str) -> int:
    t = title.lower()
    if any(term in t for term in BAD_TERMS):
        return -100
    score = 0
    if "aircraft" in t or "airplane" in t:
        score += 3
    if any(term in t for term in GOOD_TERMS):
        score += 2
    if re.search(r"\b(boeing|airbus|antonov|embraer|mcdonnell|douglas|lockheed|fokker|tupolev|ilyushin)\b", t):
        score += 2
    return score


def normalize_license_name(value: str) -> str:
    return value.strip().lower().replace("_", "-")


def is_allowed_license(license_name: str) -> bool:
    name = normalize_license_name(license_name)
    if name in ALLOWED_LICENSES:
        return True
    return any(name.startswith(prefix + "-") for prefix in ALLOWED_LICENSES)


def extension_from_url(url: str) -> str:
    try:
        path = urlparse(url).path.lower()
    except Exception:
        return ""
    for ext in ALLOWED_IMAGE_EXTENSIONS:
        if path.endswith(ext):
            return ext
    return ""


def build_search_query(manufacturer: str, model: str) -> str:
    model_clean = model.strip()
    manufacturer_clean = manufacturer.strip()
    model_l = model_clean.lower()
    manufacturer_l = manufacturer_clean.lower()

    if manufacturer_l and model_l.startswith(manufacturer_l + " "):
        return f"{model_clean} aircraft side view"
    return f"{manufacturer_clean} {model_clean} aircraft side view"


def build_query_variants(manufacturer: str, model: str) -> list[str]:
    base = build_search_query(manufacturer, model)
    model_clean = model.strip()
    manufacturer_clean = manufacturer.strip()
    return [
        base,
        f"{model_clean} airplane side view",
        f"{model_clean} airliner side view",
        f"{manufacturer_clean} {model_clean} passenger aircraft",
        f"{model_clean} full aircraft profile",
    ]


def search_openverse_with_query(query: str, limit: int = 32) -> list[dict[str, Any]]:
    params = {
        "q": query,
        "page_size": str(limit),
        "mature": "false",
        "license_type": "all",
    }
    url = f"{OPENVERSE_API}?{urllib.parse.urlencode(params)}"
    data = http_get_json(url)
    results = data.get("results") or []
    return [item for item in results if isinstance(item, dict)]


def search_openverse(manufacturer: str, model: str, limit: int = 32) -> list[dict[str, Any]]:
    merged: list[dict[str, Any]] = []
    seen_ids: set[str] = set()
    for query in build_query_variants(manufacturer, model):
        results = search_openverse_with_query(query, limit=limit)
        for item in results:
            image_id = str(item.get("id") or "")
            if image_id and image_id in seen_ids:
                continue
            if image_id:
                seen_ids.add(image_id)
            merged.append(item)
        if len(merged) >= 80:
            break
    return merged


def pick_best_candidate(pages: list[dict[str, Any]]) -> tuple[dict[str, Any] | None, str | None]:
    best = None
    best_score = -10_000
    best_license = None

    for page in pages:
        title = str(page.get("title") or "")
        title_l = title.lower()
        if any(term in title_l for term in BAD_TERMS):
            continue

        source = str(page.get("source") or "").strip().lower()
        if source in EXCLUDED_SOURCES:
            continue

        image_url = str(page.get("url") or "").strip()
        if not image_url:
            continue
        filetype = str(page.get("filetype") or "").lower().strip()
        url_ext = extension_from_url(image_url)
        if filetype and not filetype.startswith("image/"):
            continue
        if not url_ext and filetype not in ("", "image/jpeg", "image/jpg", "image/png", "image/webp"):
            continue

        license_name = str(page.get("license") or "unknown")
        if not is_allowed_license(license_name):
            continue

        width = int(page.get("width") or 0)
        height = int(page.get("height") or 0)
        if width < 900 or height < 500:
            continue

        score = score_title(title)
        if source in {"flickr", "smugmug"}:
            score += 1
        if width >= 1600:
            score += 1

        if score > best_score:
            best_score = score
            best = {
                "title": title,
                "image_url": image_url,
                "page_url": str(page.get("foreign_landing_url") or page.get("detail_url") or ""),
                "source": source,
            }
            best_license = license_name

    return best, best_license


def load_manifest() -> list[dict[str, Any]]:
    if not MANIFEST_JSON.exists():
        raise RuntimeError(f"Manifest not found: {MANIFEST_JSON}")
    return json.loads(MANIFEST_JSON.read_text(encoding="utf-8"))


def with_retry_get_pages(manufacturer: str, model: str, attempts: int = 4, retry_base: float = 6.0) -> list[dict[str, Any]]:
    delay = max(1.0, float(retry_base))
    for attempt in range(1, attempts + 1):
        try:
            return search_openverse(manufacturer, model, limit=32)
        except urllib.error.HTTPError as exc:
            if exc.code in (429, 500, 502, 503, 504) and attempt < attempts:
                print(f"Provider error {exc.code} for {manufacturer} {model}; retry in {delay:.1f}s (attempt {attempt}/{attempts})")
                time.sleep(delay)
                delay = min(delay * 2, 90.0)
                continue
            raise
    return []


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Download fleet aircraft photos")
    parser.add_argument("--start", type=int, default=0, help="Start index in manifest")
    parser.add_argument("--limit", type=int, default=40, help="How many rows to process in this run")
    parser.add_argument("--sleep", type=float, default=0.8, help="Delay between rows (seconds)")
    parser.add_argument("--attempts", type=int, default=5, help="Retry attempts for API requests")
    parser.add_argument("--retry-base", type=float, default=8.0, help="Initial backoff for 429 retries (seconds)")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    FLEET_DIR.mkdir(parents=True, exist_ok=True)

    all_rows = load_manifest()
    start = max(0, int(args.start))
    end = min(len(all_rows), start + max(1, int(args.limit)))
    rows = all_rows[start:end]
    results: list[DownloadResult] = []

    for idx, row in enumerate(rows, start=1):
        manufacturer = str(row.get("manufacturer") or "").strip()
        model = str(row.get("model") or "").strip()
        target_file = str(row.get("target_file") or "").strip()

        if not manufacturer or not model or not target_file:
            results.append(DownloadResult(model=model, manufacturer=manufacturer, target_file=target_file or "", status="skipped", note="invalid row"))
            continue

        target_path = FLEET_DIR / target_file
        if is_valid_image_file(target_path):
            results.append(DownloadResult(model=model, manufacturer=manufacturer, target_file=target_file, status="exists"))
            continue

        try:
            pages = with_retry_get_pages(
                manufacturer,
                model,
                attempts=max(1, int(args.attempts)),
                retry_base=max(1.0, float(args.retry_base)),
            )
            best, license_name = pick_best_candidate(pages)
            if not best:
                results.append(DownloadResult(model=model, manufacturer=manufacturer, target_file=target_file, status="not_found", note="no suitable open-license candidate"))
                continue

            http_download(best["image_url"], target_path)
            results.append(
                DownloadResult(
                    model=model,
                    manufacturer=manufacturer,
                    target_file=target_file,
                    status="downloaded",
                    source_page=best.get("page_url"),
                    source_image=best.get("image_url"),
                    license=license_name,
                    note=f"auto-selected from {best.get('source') or 'openverse'}; manual angle review recommended",
                )
            )
        except Exception as exc:
            results.append(DownloadResult(model=model, manufacturer=manufacturer, target_file=target_file, status="error", note=str(exc)))

        if idx % 10 == 0:
            print(f"Processed {idx}/{len(rows)} (slice {start}:{end})")
        time.sleep(max(0.0, float(args.sleep)))

    REPORT_JSON.write_text(
        json.dumps([r.__dict__ for r in results], ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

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
