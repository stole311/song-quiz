#!/usr/bin/env python3
"""Sucht fehlende YouTube-IDs im Katalog oder prüft vorhandene (--check).

Aufruf: .venv/bin/python scripts/videos.py [--limit N] [--check]

Sobald YouTube eine Bot-Prüfung verlangt, bricht das Skript ab (Exit-Code 2).
"""
import argparse
import json
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

from yt_dlp import YoutubeDL

QUESTIONS = Path(__file__).resolve().parent.parent / "src" / "data" / "questions"
UNWANTED = ["live", "cover", "karaoke", "remix", "instrumental", "reaction", "tutorial",
            "sped up", "slowed", "nightcore", "parody", "parodie", "teaser", "trailer"]


PAUSE = 8  # Sekunden zwischen zwei Songs


class Silent:
    """Fehler werden als Ausnahme behandelt und nicht zusätzlich ausgegeben."""
    def debug(self, message): pass
    def warning(self, message): pass
    def error(self, message): pass


# Songs ohne eindeutigen Treffer; werden nicht erneut gesucht.
UNCLEAR = Path(__file__).resolve().parent / "videos-unclear.json"
QUIET = {"quiet": True, "no_warnings": True, "skip_download": True, "logger": Silent()}


class Blocked(Exception):
    pass


def stop_if_blocked(error):
    signs = ("not a bot", "HTTP Error 429", "rate-limited", "content isn't available, try again later")
    if any(sign in str(error) for sign in signs):
        raise Blocked(str(error))


def norm(text):
    text = unicodedata.normalize("NFKD", text or "")
    text = "".join(c for c in text if not unicodedata.combining(c)).lower()
    text = text.replace("&", " and ").replace("’", "").replace("'", "")
    return f" {' '.join(re.sub(r'[^a-z0-9]+', ' ', text).split())} "


def embeddable(video_id):
    """Offizielle oEmbed-Abfrage: Fehler bei gelöschten oder gesperrten Videos."""
    url = "https://www.youtube.com/oembed?format=json&url=" + urllib.parse.quote(
        f"https://www.youtube.com/watch?v={video_id}", safe="")
    try:
        urllib.request.urlopen(url, timeout=20).close()
        return True
    except urllib.error.HTTPError:
        return False


def matches(entry, result):
    title = norm(result.get("title"))
    channel = norm(result.get("channel")).replace(" ", "")
    song = norm(re.sub(r"\(.*?\)", "", entry["title"]))
    song = re.sub(r"^ (the|a) ", " ", song)
    artist = norm(re.split(r" feat\. | & |, ", entry["artist"])[0])
    if song.replace(" ", "") not in title.replace(" ", ""):
        return False
    if artist not in title and artist.replace(" ", "") not in channel:
        return False
    return not any(f" {w} " in title and f" {w} " not in norm(entry["title"]) for w in UNWANTED)


def find(entry):
    query = f"ytsearch8:{entry['artist']} {entry['title']}"
    with YoutubeDL({**QUIET, "extract_flat": True}) as ydl:
        results = ydl.extract_info(query, download=False)["entries"]
    for result in filter(lambda r: matches(entry, r), results):
        try:
            with YoutubeDL(QUIET) as ydl:
                info = ydl.extract_info(f"https://www.youtube.com/watch?v={result['id']}", download=False)
        except Exception as error:
            stop_if_blocked(error)
            continue
        if info.get("playable_in_embed") is not False and not info.get("age_limit") and embeddable(info["id"]):
            return info["id"], f"{info.get('title')} [{info.get('channel')}]"
    return None, " / ".join(f"{r['id']} {r.get('title')}" for r in results[:4])


def save(path, entries):
    text = ",\n".join("  " + json.dumps(e, ensure_ascii=False) for e in entries)
    path.write_text(f"[\n{text}\n]\n", encoding="utf-8")


def catalogue():
    for path in sorted(QUESTIONS.glob("*.json")):
        yield path, json.loads(path.read_text(encoding="utf-8"))


def label(entry):
    return f"{entry['id']} {entry['artist']} - {entry['title']}"


def check():
    broken = missing = 0
    for _, entries in catalogue():
        for entry in entries:
            if not entry["videoId"]:
                missing += 1
            elif not embeddable(entry["videoId"]):
                broken += 1
                print(f"DEFEKT {label(entry)}")
    print(f"{broken} defekt, {missing} ohne Video")
    sys.exit(1 if broken else 0)


def search(limit):
    """Sucht nacheinander und speichert nach jedem Treffer."""
    tried = found = 0
    unclear = json.loads(UNCLEAR.read_text(encoding="utf-8")) if UNCLEAR.exists() else {}
    for path, entries in catalogue():
        for entry in entries:
            if entry["videoId"] or entry["id"] in unclear or tried == limit:
                continue
            tried += 1
            try:
                video_id, note = find(entry)
            except Exception as error:
                try:
                    stop_if_blocked(error)
                    if isinstance(error, Blocked):
                        raise error
                except Blocked:
                    print(f"ABBRUCH: YouTube blockiert die Suche. {found} Videos ergänzt.")
                    sys.exit(2)
                # Vorübergehende Fehler nicht als unklar merken.
                print(f"FEHLER {label(entry)} | {error}")
                time.sleep(PAUSE)
                continue
            if video_id:
                entry["videoId"] = video_id
                found += 1
                save(path, entries)
                print(f"OK     {label(entry)} => {note}")
            else:
                unclear[entry["id"]] = f"{entry['artist']} - {entry['title']} | {note}"
                UNCLEAR.write_text(json.dumps(unclear, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
                print(f"UNKLAR {label(entry)} | {note}")
            time.sleep(PAUSE)
    offen = sum(not e["videoId"] and e["id"] not in unclear for _, entries in catalogue() for e in entries)
    print(f"{found} von {tried} Videos ergänzt, {offen} noch offen, {len(unclear)} unklar")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--limit", type=int, default=100)
    args = parser.parse_args()
    if args.check:
        check()
    else:
        search(args.limit)


if __name__ == "__main__":
    main()
