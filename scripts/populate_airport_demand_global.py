import math
import time
import os
import sys
from typing import Any, Dict, List, Optional, Set, Tuple

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from backend import pocketbase_client

# High-traffic hubs with relative weight
HUB_WEIGHTS: Dict[str, float] = {
    "LHR": 1.30,
    "JFK": 1.30,
    "DXB": 1.20,
    "SIN": 1.10,
    "HND": 1.10,
    "FRA": 1.05,
    "CDG": 1.05,
    "IST": 1.00,
    "LAX": 1.00,
    "SVO": 0.95,
}


def get_all_records(collection: str, per_page: int = 1000) -> List[Dict[str, Any]]:
    out: List[Dict[str, Any]] = []
    page = 1
    while True:
        resp = pocketbase_client.get_records(collection, params={"perPage": per_page, "page": page})
        if isinstance(resp, dict):
            items = resp.get("items") or []
            total_pages = int(resp.get("totalPages") or 0)
        else:
            items = resp or []
            total_pages = 0

        if not items:
            break

        out.extend(items)

        if total_pages and page >= total_pages:
            break
        if not total_pages and len(items) < per_page:
            break

        page += 1
    return out


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return 2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def demand_from_distance(distance_km: float, hub_weight: float) -> int:
    # Higher demand on short/medium routes, still meaningful on long-haul.
    base = 900.0 / (1.0 + (distance_km / 1800.0)) + 120.0
    value = base * hub_weight
    return int(max(80, min(1600, round(value))))


def main() -> None:
    worlds = get_all_records("worlds", per_page=200)
    if not worlds:
        raise RuntimeError("No worlds found. Create at least one world first.")

    worlds_sorted = sorted(worlds, key=lambda w: (int(w.get("year") or 9999), str(w.get("name") or "")))
    default_world_id = str(worlds_sorted[0].get("id"))

    airports = get_all_records("airports", per_page=1000)
    airport_by_iata: Dict[str, Dict[str, Any]] = {}
    for a in airports:
        iata = str(a.get("iata_code") or "").upper().strip()
        if iata:
            airport_by_iata[iata] = a

    # Keep only hubs available in current airports dataset.
    active_hubs = {k: v for k, v in HUB_WEIGHTS.items() if k in airport_by_iata}
    if not active_hubs:
        raise RuntimeError("None of configured hub IATA codes exist in airports collection.")

    existing = get_all_records("airport_demand", per_page=1000)
    existing_keys: Set[str] = set()
    for d in existing:
        pair_key = str(d.get("pair_key") or "").upper().strip()
        if pair_key:
            existing_keys.add(pair_key)

    created = 0
    skipped_existing = 0
    skipped_bad_geo = 0
    errors = 0

    airport_items = list(airport_by_iata.items())
    total_candidates = len(airport_items) * len(active_hubs) * 2
    processed = 0

    print({
        "world_id": default_world_id,
        "airports_with_iata": len(airport_items),
        "active_hubs": sorted(list(active_hubs.keys())),
        "existing_demand_pairs": len(existing_keys),
        "total_candidate_pairs": total_candidates,
    })

    for code, a in airport_items:
        try:
            lat1 = float(a.get("lat"))
            lon1 = float(a.get("lon"))
        except Exception:
            skipped_bad_geo += len(active_hubs) * 2
            continue

        for hub_code, hub_weight in active_hubs.items():
            if code == hub_code:
                processed += 2
                continue

            h = airport_by_iata[hub_code]
            try:
                lat2 = float(h.get("lat"))
                lon2 = float(h.get("lon"))
            except Exception:
                skipped_bad_geo += 2
                processed += 2
                continue

            dist = haversine_km(lat1, lon1, lat2, lon2)
            demand = demand_from_distance(dist, hub_weight)

            pair_forward = f"{code}-{hub_code}"
            pair_reverse = f"{hub_code}-{code}"

            # forward
            if pair_forward in existing_keys:
                skipped_existing += 1
            else:
                payload = {
                    "world_id": default_world_id,
                    "Origin": a.get("id"),
                    "Destination": h.get("id"),
                    "pair_key": pair_forward,
                    "demand": demand,
                }
                try:
                    pocketbase_client.create_record("airport_demand", payload)
                    existing_keys.add(pair_forward)
                    created += 1
                except Exception:
                    errors += 1

            # reverse
            if pair_reverse in existing_keys:
                skipped_existing += 1
            else:
                payload = {
                    "world_id": default_world_id,
                    "Origin": h.get("id"),
                    "Destination": a.get("id"),
                    "pair_key": pair_reverse,
                    "demand": demand,
                }
                try:
                    pocketbase_client.create_record("airport_demand", payload)
                    existing_keys.add(pair_reverse)
                    created += 1
                except Exception:
                    errors += 1

            processed += 2
            if processed % 2000 == 0:
                print({
                    "processed": processed,
                    "created": created,
                    "skipped_existing": skipped_existing,
                    "errors": errors,
                })

    print({
        "done": True,
        "processed": processed,
        "created": created,
        "skipped_existing": skipped_existing,
        "skipped_bad_geo": skipped_bad_geo,
        "errors": errors,
        "final_pairs": len(existing_keys),
    })


if __name__ == "__main__":
    t0 = time.time()
    main()
    print({"elapsed_sec": round(time.time() - t0, 2)})
