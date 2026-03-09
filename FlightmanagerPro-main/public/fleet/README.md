# Fleet Backgrounds

This folder stores custom aircraft backgrounds used by UI cards.

## Naming
- One file per aircraft model.
- Filename: model slug in lowercase with hyphens.
- Example: `Boeing 737-800` -> `boeing-737-800.jpg`

## Build manifest
Run:

`C:/Users/grish/Documents/FlightManagerPro/.venv/Scripts/python.exe scripts/fleet/build_fleet_photo_manifest.py`

## Auto-download candidates
Run:

`C:/Users/grish/Documents/FlightManagerPro/.venv/Scripts/python.exe scripts/fleet/download_fleet_images.py`

This downloader:
- Uses open-license sources from Wikimedia Commons.
- Tries to prefer full-aircraft side/profile candidates.
- Writes `download_report.json` with source/license metadata.

After download, manually review each image against `QUALITY_RULES.md`.

## Open manual search tabs (JetPhotos-first)
Run:

`C:/Users/grish/Documents/FlightManagerPro/.venv/Scripts/python.exe scripts/fleet/open_photo_search_links.py --start 0 --limit 10 --sources jetphotos_search planespotters_search`

This opens search tabs for a small batch so you can quickly choose the correct full-aircraft angle and save files into this folder.

The script creates:
- `photo_manifest.json`
- `photo_manifest.csv`
- `QUALITY_RULES.md`

## Source strategy
- Primary: JetPhotos.
- Additional: Planespotters, Airliners.net, Flickr (or similar spotting libraries).

Always verify usage rights for each selected image.
