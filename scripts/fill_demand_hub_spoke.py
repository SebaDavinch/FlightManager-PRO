import math
import os
import sys
from typing import Any, Dict, List, Tuple

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from backend import pocketbase_client


def get_all(collection: str, per_page: int = 500) -> List[Dict[str, Any]]:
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


def distance_km(a: Dict[str, Any], b: Dict[str, Any]) -> float:
    try:
        lat1 = float(a.get("lat") or 0.0)
        lon1 = float(a.get("lon") or 0.0)
        lat2 = float(b.get("lat") or 0.0)
        lon2 = float(b.get("lon") or 0.0)
    except Exception:
        return 3000.0

    if not lat1 and not lon1:
        return 3000.0
    if not lat2 and not lon2:
        return 3000.0

    r = 6371.0
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)

    h = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return 2 * r * math.atan2(math.sqrt(h), math.sqrt(max(1e-12, 1 - h)))


def demand_by_distance(dist: float) -> float:
    if dist < 400:
        return 1100.0
    if dist < 900:
        return 900.0
    if dist < 1800:
        return 700.0
    if dist < 3500:
        return 560.0
    if dist < 7000:
        return 430.0
    return 320.0


def pick_hubs(airports: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    preferred = {
        "LHR", "JFK", "DXB", "SIN", "HND", "CDG", "FRA", "AMS", "MAD", "IST", "SVO", "LAX", "ORD",
    }
    by_iata = {str(a.get("iata_code") or "").upper().strip(): a for a in airports if a.get("id")}
    hubs = [by_iata[c] for c in preferred if c in by_iata]

    # Fallback: if some preferred are absent, extend with first airports having IATA
    if len(hubs) < 8:
        for a in airports:
            code = str(a.get("iata_code") or "").upper().strip()
            if code and a not in hubs:
                hubs.append(a)
            if len(hubs) >= 12:
                break

    return hubs


def find_world_id(worlds: List[Dict[str, Any]]) -> str:
    if not worlds:
        return ""
    sorted_worlds = sorted(worlds, key=lambda w: (int(w.get("year") or 9999), str(w.get("name") or "")))
    return str(sorted_worlds[0].get("id") or "")


def build_existing_pair_keys(demand_records: List[Dict[str, Any]]) -> set[str]:
    keys = set()
    for r in demand_records:
        k = str(r.get("pair_key") or "").upper().strip()
        if k:
            keys.add(k)
    return keys


def main() -> None:
    airports = get_all("airports", per_page=1000)
    worlds = get_all("worlds", per_page=200)
    demand = get_all("airport_demand", per_page=1000)

    world_id = find_world_id(worlds)
    hubs = pick_hubs(airports)
    existing_pair_keys = build_existing_pair_keys(demand)

    if not airports or not hubs:
        print({"ok": False, "reason": "No airports or hubs available"})
        return

    created = 0
    skipped_existing = 0
    errors = 0

    for idx, airport in enumerate(airports, start=1):
        aid = str(airport.get("id") or "")
        code = str(airport.get("iata_code") or "").upper().strip()
        if not aid or not code:
            continue

        # Choose nearest hub that is not itself
        nearest_hub = None
        nearest_dist = float("inf")
        for hub in hubs:
            hid = str(hub.get("id") or "")
            hcode = str(hub.get("iata_code") or "").upper().strip()
            if not hid or not hcode or hid == aid:
                continue
            dist = distance_km(airport, hub)
            if dist < nearest_dist:
                nearest_dist = dist
                nearest_hub = hub

        if not nearest_hub:
            continue

        hub_id = str(nearest_hub.get("id") or "")
        hub_code = str(nearest_hub.get("iata_code") or "").upper().strip()
        if not hub_id or not hub_code:
            continue

        base_demand = demand_by_distance(nearest_dist)

        pairs: List[Tuple[str, str, str, str]] = [
            (code, hub_code, aid, hub_id),
            (hub_code, code, hub_id, aid),
        ]

        for o_code, d_code, o_id, d_id in pairs:
            pair_key = f"{o_code}-{d_code}"
            if pair_key in existing_pair_keys:
                skipped_existing += 1
                continue

            payload = {
                "pair_key": pair_key,
                "Origin": o_id,
                "Destination": d_id,
                "demand": round(base_demand, 2),
            }
            if world_id:
                payload["world_id"] = world_id

            try:
                pocketbase_client.create_record("airport_demand", payload)
                existing_pair_keys.add(pair_key)
                created += 1
            except Exception:
                errors += 1

        if idx % 250 == 0:
            print({
                "progress_airports": idx,
                "total_airports": len(airports),
                "created": created,
                "skipped_existing": skipped_existing,
                "errors": errors,
            })

    print({
        "ok": True,
        "airports_total": len(airports),
        "hubs_used": len(hubs),
        "world_id": world_id,
        "created": created,
        "skipped_existing": skipped_existing,
        "errors": errors,
        "total_pairs_after": len(existing_pair_keys),
    })


if __name__ == "__main__":
    main()
