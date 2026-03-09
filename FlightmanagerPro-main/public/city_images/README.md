# city_images

Локальная база картинок городов для UI маршрутов.

- Формат файлов: `<city-slug>.jpg` (например `moscow.jpg`, `st-petersburg.jpg`, `new-york.jpg`).
- Целевая минимальная резолюция: 1920x1080.
- Источник заполнения: `scripts/cities/build_city_photo_manifest.py` + `scripts/cities/download_city_images.py`.

Быстрый запуск:

```powershell
C:/Users/grish/Documents/FlightManagerPro/.venv/Scripts/python.exe scripts/cities/build_city_photo_manifest.py
C:/Users/grish/Documents/FlightManagerPro/.venv/Scripts/python.exe scripts/cities/download_city_images.py --start 0 --limit 20 --sleep 1.2
```
