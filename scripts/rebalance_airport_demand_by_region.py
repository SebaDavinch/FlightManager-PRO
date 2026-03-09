import argparse
import math
import os
import sys
import time
from collections import defaultdict
from typing import Any, Dict, List, Optional, Tuple

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from backend import pocketbase_client

# Region codes used in demand balancing.
REGIONS = {
    "NORTH_AMERICA",
    "LATAM",
    "EUROPE",
    "CIS",
    "MENA",
    "AFRICA",
    "ASIA",
    "OCEANIA",
    "OTHER",
}

COUNTRY_TO_REGION: Dict[str, str] = {
    # CIS
    "russia": "CIS",
    "belarus": "CIS",
    "kazakhstan": "CIS",
    "armenia": "CIS",
    "azerbaijan": "CIS",
    "kyrgyzstan": "CIS",
    "tajikistan": "CIS",
    "uzbekistan": "CIS",
    "turkmenistan": "CIS",
    "moldova": "CIS",
    "ukraine": "CIS",

    # Europe
    "united kingdom": "EUROPE",
    "england": "EUROPE",
    "scotland": "EUROPE",
    "ireland": "EUROPE",
    "france": "EUROPE",
    "germany": "EUROPE",
    "netherlands": "EUROPE",
    "belgium": "EUROPE",
    "spain": "EUROPE",
    "italy": "EUROPE",
    "portugal": "EUROPE",
    "switzerland": "EUROPE",
    "austria": "EUROPE",
    "poland": "EUROPE",
    "czech republic": "EUROPE",
    "czechia": "EUROPE",
    "hungary": "EUROPE",
    "romania": "EUROPE",
    "greece": "EUROPE",
    "norway": "EUROPE",
    "sweden": "EUROPE",
    "finland": "EUROPE",
    "denmark": "EUROPE",
    "estonia": "EUROPE",
    "latvia": "EUROPE",
    "lithuania": "EUROPE",
    "croatia": "EUROPE",
    "serbia": "EUROPE",
    "slovakia": "EUROPE",
    "slovenia": "EUROPE",
    "bulgaria": "EUROPE",
    "iceland": "EUROPE",

    # North America
    "united states": "NORTH_AMERICA",
    "usa": "NORTH_AMERICA",
    "canada": "NORTH_AMERICA",
    "mexico": "NORTH_AMERICA",

    # LATAM
    "brazil": "LATAM",
    "argentina": "LATAM",
    "chile": "LATAM",
    "colombia": "LATAM",
    "peru": "LATAM",
    "ecuador": "LATAM",
    "uruguay": "LATAM",
    "paraguay": "LATAM",
    "bolivia": "LATAM",
    "venezuela": "LATAM",
    "panama": "LATAM",
    "costa rica": "LATAM",
    "guatemala": "LATAM",
    "dominican republic": "LATAM",
    "cuba": "LATAM",

    # MENA
    "united arab emirates": "MENA",
    "saudi arabia": "MENA",
    "qatar": "MENA",
    "oman": "MENA",
    "bahrain": "MENA",
    "kuwait": "MENA",
    "jordan": "MENA",
    "israel": "MENA",
    "lebanon": "MENA",
    "egypt": "MENA",
    "morocco": "MENA",
    "algeria": "MENA",
    "tunisia": "MENA",
    "turkey": "MENA",

    # Africa
    "south africa": "AFRICA",
    "nigeria": "AFRICA",
    "ethiopia": "AFRICA",
    "kenya": "AFRICA",
    "tanzania": "AFRICA",
    "uganda": "AFRICA",
    "ghana": "AFRICA",
    "angola": "AFRICA",
    "senegal": "AFRICA",

    # Asia
    "china": "ASIA",
    "japan": "ASIA",
    "south korea": "ASIA",
    "korea": "ASIA",
    "india": "ASIA",
    "indonesia": "ASIA",
    "malaysia": "ASIA",
    "singapore": "ASIA",
    "thailand": "ASIA",
    "vietnam": "ASIA",
    "philippines": "ASIA",
    "pakistan": "ASIA",
    "sri lanka": "ASIA",
    "bangladesh": "ASIA",

    # Oceania
    "australia": "OCEANIA",
    "new zealand": "OCEANIA",
    "fiji": "OCEANIA",
    "papua new guinea": "OCEANIA",
}

RAW_REGION_PAIR_MULTIPLIER: Dict[Tuple[str, str], float] = {
    # Intra-regional uplift
    ("CIS", "CIS"): 1.22,
    ("EUROPE", "EUROPE"): 1.16,
    ("NORTH_AMERICA", "NORTH_AMERICA"): 1.12,
    ("LATAM", "LATAM"): 1.10,
    ("MENA", "MENA"): 1.10,
    ("ASIA", "ASIA"): 1.15,
    ("AFRICA", "AFRICA"): 1.06,
    ("OCEANIA", "OCEANIA"): 1.08,

    # Near-regional corridors
    ("EUROPE", "CIS"): 1.12,
    ("EUROPE", "MENA"): 1.10,
    ("EUROPE", "AFRICA"): 1.08,
    ("MENA", "ASIA"): 1.08,
    ("MENA", "AFRICA"): 1.07,
    ("ASIA", "OCEANIA"): 1.14,
    ("NORTH_AMERICA", "LATAM"): 1.13,

    # Long-haul core lanes
    ("EUROPE", "NORTH_AMERICA"): 1.05,
    ("EUROPE", "ASIA"): 0.97,
    ("NORTH_AMERICA", "ASIA"): 0.96,

    # Low-intensity fallback pairs
    ("AFRICA", "LATAM"): 0.92,
    ("CIS", "LATAM"): 0.90,
    ("OCEANIA", "CIS"): 0.88,
}


def _pair(a: str, b: str) -> Tuple[str, str]:
    return tuple(sorted((a, b)))


REGION_PAIR_MULTIPLIER: Dict[Tuple[str, str], float] = {
    _pair(a, b): v for (a, b), v in RAW_REGION_PAIR_MULTIPLIER.items()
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


def norm_country(value: Optional[str]) -> str:
    if not value:
        return ""
    return str(value).strip().lower()


def get_region(airport: Dict[str, Any]) -> str:
    country = norm_country(airport.get("country") or airport.get("iso_country") or airport.get("country_name"))

    if country in COUNTRY_TO_REGION:
        return COUNTRY_TO_REGION[country]

    timezone = str(airport.get("timezone") or "").strip().lower()
    if timezone.startswith("europe/"):
        return "EUROPE"
    if timezone.startswith("asia/") or timezone.startswith("indian/"):
        return "ASIA"
    if timezone.startswith("africa/"):
        return "AFRICA"
    if timezone.startswith("america/"):
        lat = airport.get("lat")
        try:
            lat_f = float(lat)
            return "NORTH_AMERICA" if lat_f >= 15.0 else "LATAM"
        except Exception:
            return "NORTH_AMERICA"
    if timezone.startswith("australia/") or timezone.startswith("pacific/"):
        return "OCEANIA"

    # Geo fallback
    try:
        lat = float(airport.get("lat") or 0.0)
        lon = float(airport.get("lon") or 0.0)
        if -170.0 <= lon <= -30.0:
            return "NORTH_AMERICA" if lat >= 15.0 else "LATAM"
        if -30.0 < lon < 60.0 and lat >= 35.0:
            return "EUROPE"
        if -20.0 <= lon <= 55.0 and -35.0 <= lat <= 37.0:
            return "AFRICA"
        if 55.0 < lon <= 180.0 and lat > -15.0:
            return "ASIA"
        if 110.0 <= lon <= 180.0 and lat <= -10.0:
            return "OCEANIA"
    except Exception:
        pass

    return "OTHER"


def resolve_relation_id(value: Any) -> Optional[str]:
    if value is None:
        return None
    if isinstance(value, list):
        if not value:
            return None
        return str(value[0])
    v = str(value).strip()
    return v or None


def pair_multiplier(region_a: str, region_b: str) -> float:
    if region_a not in REGIONS:
        region_a = "OTHER"
    if region_b not in REGIONS:
        region_b = "OTHER"
    return REGION_PAIR_MULTIPLIER.get(_pair(region_a, region_b), 1.0)


def clamp_demand(value: int) -> int:
    return int(max(40, min(2000, value)))


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return 2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def base_demand_from_distance(distance_km: float) -> int:
    base = 900.0 / (1.0 + (distance_km / 1800.0)) + 120.0
    return int(max(80, min(1600, round(base))))


def compute_absolute_target(origin_airport: Dict[str, Any], destination_airport: Dict[str, Any], mult: float) -> Optional[int]:
    try:
        lat1 = float(origin_airport.get("lat"))
        lon1 = float(origin_airport.get("lon"))
        lat2 = float(destination_airport.get("lat"))
        lon2 = float(destination_airport.get("lon"))
    except Exception:
        return None
    distance_km = haversine_km(lat1, lon1, lat2, lon2)
    base = base_demand_from_distance(distance_km)
    return clamp_demand(int(round(base * mult)))


def update_demand_with_retry(record_id: str, new_demand: int, retries: int = 3, delay_sec: float = 0.03) -> bool:
    for attempt in range(1, retries + 1):
        try:
            pocketbase_client.update_record("airport_demand", record_id, {"demand": new_demand})
            return True
        except Exception:
            if attempt >= retries:
                return False
            time.sleep(delay_sec * attempt)
    return False


def main() -> None:
    parser = argparse.ArgumentParser(description="Rebalance airport_demand by region pairs")
    parser.add_argument("--world-id", default="", help="Only process one world_id (optional)")
    parser.add_argument(
        "--mode",
        choices=["relative", "absolute"],
        default="absolute",
        help="relative: multiply existing demand; absolute: recalc from distance and apply region multipliers",
    )
    parser.add_argument("--apply", action="store_true", help="Persist updates (otherwise dry-run)")
    parser.add_argument("--dry-run", action="store_true", help="Calculate only, do not persist updates")
    parser.add_argument("--min-change", type=int, default=2, help="Minimum absolute demand delta to apply")
    parser.add_argument("--sample", type=int, default=0, help="Limit amount of demand records for quick test")
    args = parser.parse_args()
    effective_dry_run = args.dry_run or not args.apply

    t0 = time.time()

    airports = get_all_records("airports", per_page=1000)
    airport_by_id: Dict[str, Dict[str, Any]] = {str(a.get("id")): a for a in airports if a.get("id")}
    airport_region: Dict[str, str] = {aid: get_region(a) for aid, a in airport_by_id.items()}

    demand_records = get_all_records("airport_demand", per_page=1000)
    if args.world_id:
        demand_records = [d for d in demand_records if str(d.get("world_id") or "") == str(args.world_id)]
    if args.sample and args.sample > 0:
        demand_records = demand_records[: args.sample]

    if not demand_records:
        print({"ok": False, "message": "No airport_demand records found for selected scope"})
        return

    updated = 0
    unchanged = 0
    skipped_missing_airport = 0
    skipped_bad_demand = 0
    errors = 0

    before_by_pair: Dict[str, List[int]] = defaultdict(list)
    after_by_pair: Dict[str, List[int]] = defaultdict(list)

    total = len(demand_records)
    for idx, rec in enumerate(demand_records, start=1):
        rec_id = str(rec.get("id") or "")
        if not rec_id:
            unchanged += 1
            continue

        origin_id = resolve_relation_id(rec.get("Origin") or rec.get("origin") or rec.get("origin_id"))
        destination_id = resolve_relation_id(rec.get("Destination") or rec.get("destination") or rec.get("destination_id"))
        if not origin_id or not destination_id:
            skipped_missing_airport += 1
            continue

        origin_airport = airport_by_id.get(origin_id)
        destination_airport = airport_by_id.get(destination_id)
        if not origin_airport or not destination_airport:
            skipped_missing_airport += 1
            continue

        try:
            base_demand = int(float(rec.get("demand") or 0))
        except Exception:
            skipped_bad_demand += 1
            continue

        if base_demand <= 0:
            skipped_bad_demand += 1
            continue

        region_o = airport_region.get(origin_id, "OTHER")
        region_d = airport_region.get(destination_id, "OTHER")
        mult = pair_multiplier(region_o, region_d)

        pair_name = "-".join(_pair(region_o, region_d))
        before_by_pair[pair_name].append(base_demand)

        if args.mode == "relative":
            new_demand = clamp_demand(int(round(base_demand * mult)))
        else:
            absolute_target = compute_absolute_target(origin_airport, destination_airport, mult)
            if absolute_target is None:
                skipped_missing_airport += 1
                continue
            new_demand = absolute_target
        after_by_pair[pair_name].append(new_demand)

        if abs(new_demand - base_demand) < max(1, args.min_change):
            unchanged += 1
        else:
            if not effective_dry_run:
                ok = update_demand_with_retry(rec_id, new_demand)
                if not ok:
                    errors += 1
                    continue
            updated += 1

        if idx % 2000 == 0:
            print({
                "progress": f"{idx}/{total}",
                "updated": updated,
                "unchanged": unchanged,
                "errors": errors,
            })

    top_pairs = sorted(before_by_pair.items(), key=lambda kv: len(kv[1]), reverse=True)[:15]
    audit = []
    for pair_name, values in top_pairs:
        before_avg = sum(values) / max(1, len(values))
        after_values = after_by_pair.get(pair_name, values)
        after_avg = sum(after_values) / max(1, len(after_values))
        audit.append(
            {
                "pair": pair_name,
                "count": len(values),
                "avg_before": round(before_avg, 2),
                "avg_after": round(after_avg, 2),
                "delta_pct": round((after_avg / before_avg - 1.0) * 100.0, 2) if before_avg > 0 else 0.0,
            }
        )

    print(
        {
            "ok": True,
            "dry_run": effective_dry_run,
            "apply": args.apply,
            "mode": args.mode,
            "world_id": args.world_id or "ALL",
            "total_processed": total,
            "updated": updated,
            "unchanged": unchanged,
            "skipped_missing_airport": skipped_missing_airport,
            "skipped_bad_demand": skipped_bad_demand,
            "errors": errors,
            "elapsed_sec": round(time.time() - t0, 2),
            "top_region_pairs": audit,
        }
    )


if __name__ == "__main__":
    main()
