import argparse
import os
import sys
from typing import Any, Dict, List, Tuple

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from backend import main as backend_main  # noqa: E402
from backend import pocketbase_client  # noqa: E402

HOT_PAIRS = {
    ("LHR", "BOS"),
    ("DME", "LED"),
    ("SVO", "LED"),
    ("LGW", "JFK"),
}


def _get_items(resp: Any) -> List[Dict[str, Any]]:
    if isinstance(resp, dict):
        return resp.get("items") or []
    if isinstance(resp, list):
        return resp
    return []


def _check_year_coverage(types_items: List[Dict[str, Any]], year_start: int = 1950, year_end: int = 2026) -> Tuple[bool, List[int]]:
    covered = set()
    for item in types_items:
        try:
            start = int(item.get("production_start_year") or 0)
            end = int(item.get("production_end_year") or year_end)
            if end < start:
                start, end = end, start
            for y in range(max(year_start, start), min(year_end, end) + 1):
                covered.add(y)
        except Exception:
            continue
    missing = [y for y in range(year_start, year_end + 1) if y not in covered]
    return len(missing) == 0, missing


def _demand_key(item: Dict[str, Any]) -> Tuple[str, str]:
    o = str(item.get("origin") or "").upper().strip()
    d = str(item.get("destination") or "").upper().strip()
    return o, d


def _pair_key(item: Dict[str, Any]) -> str:
    pair = str(item.get("pair_key") or "").upper().strip()
    if pair:
        return pair
    o, d = _demand_key(item)
    return f"{o}-{d}" if o and d else ""


def run(force: bool = False) -> None:
    result = backend_main.api_seed_reference_data(force=force)

    aircraft_items = _get_items(pocketbase_client.get_records("aircraft_types", params={"perPage": 1000}))
    demand_items = _get_items(pocketbase_client.get_records("airport_demand", params={"perPage": 5000}))

    years_ok, missing_years = _check_year_coverage(aircraft_items, 1950, 2026)

    pair_keys = {_pair_key(d) for d in demand_items}
    missing_hot = []
    for pair in HOT_PAIRS:
        a, b = pair
        if f"{a}-{b}" not in pair_keys or f"{b}-{a}" not in pair_keys:
            missing_hot.append(f"{a}-{b}")

    print("=== Seed Result ===")
    print(result)
    print("=== Collections ===")
    print({
        "aircraft_types_count": len(aircraft_items),
        "airport_demand_count": len(demand_items),
    })
    print("=== Quality Checks ===")
    print({
        "year_coverage_1950_2026": years_ok,
        "missing_years": missing_years,
        "hot_pairs_bidirectional_present": len(missing_hot) == 0,
        "missing_hot_pairs": missing_hot,
    })


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Seed and validate reference data for FlightManagerPro")
    parser.add_argument("--force", action="store_true", help="Force insert missing reference rows even if collection is non-empty")
    args = parser.parse_args()
    run(force=args.force)
