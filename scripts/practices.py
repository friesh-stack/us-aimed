#!/usr/bin/env python3
"""Speichert Arzt-, Zahnarzt- und Tierarztpraxen der USA aus OpenStreetMap (ODbL) in Kacheln von 0,5 Grad:
practices/k_<floor(Breite*2)>_<floor(Länge*2)>.json, Verzeichnis in practices/tiles.json. Dauert je nach Server 20 bis 60 Minuten."""
import glob, json, math, os, sys, time, urllib.parse, urllib.request
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SERVER = ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter"]
FELDER = ["name", "amenity", "healthcare:speciality", "addr:street", "addr:housenumber", "addr:postcode", "addr:city", "phone", "contact:phone", "website", "contact:website", "opening_hours"]
STAATEN = "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split()
def frage(q):
    for n, s in enumerate(SERVER * 3):
        try:
            r = urllib.request.Request(s, urllib.parse.urlencode({"data": q}).encode(), {"User-Agent": "medical-map-updater/1.0"})
            with urllib.request.urlopen(r, timeout=320) as a: d = json.load(a)
            if d["elements"]: return d["elements"]
            print("  ! leer", s, d.get("remark", ""), file=sys.stderr)
        except Exception as ex: print("  !", s, ex, file=sys.stderr)
        time.sleep(15 + n * 10)
    return []
def main():
    os.makedirs(f"{B}/practices", exist_ok=True); k, fehlt, summe, da = {}, [], 0, set()
    for st in STAATEN:
        l = frage(f'[out:json][timeout:300];area["ISO3166-2"="US-{st}"]["admin_level"="4"]->.a;nwr["amenity"~"^(doctors|clinic|dentist|veterinary)$"]["name"](area.a);out center tags;')
        if len(l) < 20: fehlt.append(st); print(st, "fehlt"); continue
        for e in l:
            c = e if "lat" in e else e.get("center")
            if not c or (e["type"], e["id"]) in da: continue
            da.add((e["type"], e["id"])); x = {"lat": round(c["lat"], 5), "lon": round(c["lon"], 5), "t": {f: e["tags"][f][:160] for f in FELDER if e["tags"].get(f)}}
            k.setdefault(f'{math.floor(c["lat"] * 2)}_{math.floor(c["lon"] * 2)}', []).append(x); summe += 1
        print(st, len(l), flush=True); time.sleep(5)
    if fehlt and os.path.exists(f"{B}/practices/tiles.json"): print("Es fehlen Staaten, alte Kacheln bleiben:", fehlt); return
    if summe < 5000: print("Zu wenig Treffer"); return
    for p in glob.glob(f"{B}/practices/k_*.json"): os.remove(p)
    for n, p in k.items():
        p.sort(key=lambda x: (x["lat"], x["lon"]))
        with open(f"{B}/practices/k_{n}.json", "w", encoding="utf-8") as f: f.write('{"p":[\n' + ",\n".join(json.dumps(x, ensure_ascii=False, separators=(",", ":")) for x in p) + "\n]}\n")
    json.dump(sorted(k), open(f"{B}/practices/tiles.json", "w")); print("USA", summe, "Praxen in", len(k), "Kacheln, es fehlen:", fehlt)
if __name__ == "__main__": main()
