#!/usr/bin/env python3
"""Sammelt täglich US-Medizin-Meldungen (nur Überschrift, Quelle, Datum, Link) und schreibt news.json. Nur Standardbibliothek."""
import json, os, re, sys, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, B + "/scripts")
from build import CITIES
TAGE, MAX = 6, 6
SUCHEN = [("ai", "en", '"AI" cancer research study university'), ("ai", "en", "AI protein design OR AlphaFold drug discovery"), ("ai", "en", '"artificial intelligence" "Mayo Clinic" OR "Stanford Medicine" OR "Johns Hopkins"'), ("ai", "en", "NIH AI medical research"), ("flu", "en", "flu season CDC hospitalizations"), ("hosp", "en", "hospital opens OR expands OR ranking medical center"), ("drug", "en", "FDA approves drug"), ("care", "en", "doctors primary care patients access"),
    ("ai", "es", "inteligencia artificial medicina investigación Estados Unidos"), ("flu", "es", "gripe CDC Estados Unidos"), ("care", "es", "salud hospital médicos Estados Unidos")]
PASST = re.compile(r"hospital|clinic|doctor|médic|medic|patient|pacient|cancer|cáncer|tumor|protein|therap|terapia|vaccin|vacuna|\bflu\b|influenza|gripe|virus|\bCDC\b|\bFDA\b|\bNIH\b|drug|fármaco|health|salud|diagnos|surg|cirug|heart|cell|célula", re.I)
# Straftaten, Unglücke, Börse, Werbung und Heilsversprechen bleiben draußen
NICHT = re.compile(r"shoot|shot (dead|at|in)|stab|murder|killed|homicide|assault|abuse|rape|arrest|charged|lawsuit|sued|police|crash|suicid|overdose|tiroteo|asesin|polic|stock|shares|nasdaq|price target|investor|market (size|report)|forecast to 20|horoscop|miracle|weight.loss|coupon|sponsored|veterinar|dies at|obituar|abortion|aborto|trump|biden|election", re.I)
def ort(t): return next((c for c in CITIES if c != "Washington, DC" and re.search(r"\b" + re.escape(c[:-4]) + r"\b(?! state)", t)), "")
def parse(xml, grenze):
    for i in ET.fromstring(xml).findall(".//item"):
        t, l, q = (i.findtext("title") or "").strip(), (i.findtext("link") or "").strip(), (i.findtext("source") or "").strip()
        try: d = parsedate_to_datetime(i.findtext("pubDate"))
        except (TypeError, ValueError): continue
        if d.tzinfo is None: d = d.replace(tzinfo=timezone.utc)
        if q and t.endswith(" - " + q): t = t[:-len(q) - 3]
        if t and l.startswith("http") and d >= grenze and PASST.search(t) and not NICHT.search(t): yield {"titel": re.sub(r"\s+", " ", t)[:200], "quelle": q[:80], "datum": d.isoformat(), "o": ort(t), "link": l}
def main():
    grenze = datetime.now(timezone.utc) - timedelta(days=TAGE); alle, da = [], set()
    for k, s, q in SUCHEN:
        u = "https://news.google.com/rss/search?" + urllib.parse.urlencode({"q": q + f" when:{TAGE}d", **({"hl": "es-419", "gl": "US", "ceid": "US:es-419"} if s == "es" else {"hl": "en-US", "gl": "US", "ceid": "US:en"})})
        try:
            with urllib.request.urlopen(u, timeout=25) as r: m = sorted(parse(r.read(), grenze), key=lambda x: x["datum"], reverse=True)
        except Exception as ex: print("  !", q, ex, file=sys.stderr); continue
        n = 0
        for x in m:
            key = re.sub(r"\W", "", x["titel"].lower())[:60]
            if key in da or n >= MAX: continue
            da.add(key); alle.append({**x, "k": k, "s": s}); n += 1
        print(f"  {n:2d}  {q}")
    if len(alle) < 5: print("Zu wenig Meldungen, news.json bleibt unverändert."); return
    alle.sort(key=lambda x: x["datum"], reverse=True)
    json.dump({"aktualisiert": datetime.now(timezone.utc).isoformat(), "meldungen": alle}, open(f"{B}/news.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
if __name__ == "__main__": main()
