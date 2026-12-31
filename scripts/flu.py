#!/usr/bin/env python3
"""Holt die wöchentlichen Krankenhauseinweisungen mit Grippe (CDC/NHSN über den FluSight Forecast Hub) und schreibt flu.json."""
import csv, io, json, os, sys, urllib.request
from datetime import date, timedelta
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
U = "https://raw.githubusercontent.com/cdcepi/FluSight-forecast-hub/main/target-data/target-hospital-admissions.csv"
def main():
    t = open(sys.argv[1], encoding="utf-8").read() if len(sys.argv) > 1 else urllib.request.urlopen(U, timeout=60).read().decode("utf-8")
    Z = [z for z in csv.DictReader(io.StringIO(t)) if z["weekly_rate"] not in ("", "NA") and z["location_name"] != "Puerto Rico"]
    us = {z["date"]: (int(float(z["value"])), round(float(z["weekly_rate"]), 2)) for z in Z if z["location"] == "US"}
    d = date.fromisoformat(max(us)); j = d.year if d.month >= 8 else d.year - 1; s = {}
    for a in (j - 2, j - 1, j):
        x = date(a, 10, 1)
        while x.weekday() != 5: x += timedelta(1)  # erster Samstag im Oktober
        s[f"{a}/{(a + 1) % 100:02d}"] = [[i, us[k][1]] for i in range(31) if (k := (x + timedelta(7 * i)).isoformat()) in us]
    w = [k for k in sorted(us) if k >= f"{j}-10-01"][-30:]
    if len(w) < 3: w = sorted(us)[-10:]
    st = {}
    for z in Z:
        if z["location"] != "US" and z["date"] in w: st.setdefault(z["location_name"], {})[z["date"]] = round(float(z["weekly_rate"]), 1)
    assert len(st) >= 50, len(st)
    json.dump({"seasons": s, "weeks": w, "us": [us[k][0] for k in w], "states": {n: [v.get(k) for k in w] for n, v in sorted(st.items())}}, open(f"{B}/flu.json", "w"), ensure_ascii=False)
    print("Woche bis", w[-1], us[w[-1]], len(st), "Staaten")
if __name__ == "__main__": main()
