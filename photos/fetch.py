#!/usr/bin/env python3
"""Lädt die Bilder aus photos/list.json von Wikimedia Commons, verkleinert sie und schreibt Urheber und Lizenz nach photos/credits.json."""
import html, io, json, os, re, time, urllib.parse, urllib.request
from PIL import Image
B = os.path.dirname(os.path.abspath(__file__)); UA = {"User-Agent": "us-aimed.com photo fetcher (https://us-aimed.com/legal.html)"}
hol = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=90).read()
rein = lambda s: re.sub(r"\s+", " ", html.unescape(re.sub(r"<span style=.display: none.*?</span>|<[^>]+>", "", s))).strip()
L = json.load(open(f"{B}/list.json", encoding="utf-8")); C = json.load(open(f"{B}/credits.json", encoding="utf-8")) if os.path.exists(f"{B}/credits.json") else {}
for k, t in L.items():
    if C.get(k, {}).get("file") == t and os.path.exists(f"{B}/{k}.jpg"): continue
    try:
        d = json.loads(hol("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({"action": "query", "format": "json", "titles": "File:" + t, "prop": "imageinfo", "iiprop": "url|extmetadata", "iiurlwidth": 1280})))
        i = next(iter(d["query"]["pages"].values()))["imageinfo"][0]; m = i["extmetadata"]; g = lambda x: rein(m.get(x, {}).get("value", ""))
        b = Image.open(io.BytesIO(hol(i.get("thumburl") or i["url"]))).convert("RGB"); b.thumbnail((1200, 1200)); b.save(f"{B}/{k}.jpg", quality=80, optimize=True, progressive=True)
        C[k] = {"file": t, "artist": g("Artist"), "license": g("LicenseShortName"), "license_url": g("LicenseUrl"), "page": i["descriptionurl"], "date": g("DateTimeOriginal"), "text": g("ImageDescription")[:400], "w": b.width, "h": b.height}; print(k, b.size, C[k]["license"])
    except Exception as e: print("FEHLER", k, e)
    time.sleep(3)
json.dump({k: C[k] for k in L if k in C}, open(f"{B}/credits.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
