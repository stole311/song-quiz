# Song-Quiz

## Starten
    npm install
    npm run dev

Dann die angezeigte Adresse (meist http://localhost:5173) im Browser öffnen.
`npm run build` erzeugt statische Dateien in `dist/`.

## Fragen ergänzen
Neue Blöcke als `src/data/questions/002.json` usw. anlegen, `videoId` leer lassen.
Die IDs der Fragen müssen eindeutig bleiben.

Einmalig `yt-dlp` in `.venv` installieren (unter Debian/Ubuntu vorher `python3-venv`):

    python3 -m venv .venv && .venv/bin/pip install yt-dlp

Dann:

    .venv/bin/python scripts/videos.py          # bis zu 100 fehlende Videos suchen
    .venv/bin/python scripts/videos.py --check  # vorhandene prüfen
    npm test
