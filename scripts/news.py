#!/usr/bin/env python3
"""Sammelt täglich US-Medizin-Meldungen (nur Überschrift, Quelle, Datum, Link) und schreibt news.json. Nur Standardbibliothek."""
import json, os, re, sys, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, B + "/scripts")
from build import CITIES
TAGE, MAX = 10, 8
FACH = "(site:medicalxpress.com OR site:eurekalert.org OR site:news-medical.net OR site:statnews.com OR site:genengnews.com OR site:nature.com OR site:hms.harvard.edu OR site:news.mit.edu OR site:med.stanford.edu OR site:newsnetwork.mayoclinic.org OR site:hopkinsmedicine.org OR site:ucsf.edu)"
PRESSE = "(site:apnews.com OR site:npr.org OR site:nbcnews.com OR site:cbsnews.com OR site:cnn.com OR site:abcnews.go.com OR site:usatoday.com OR site:cidrap.umn.edu OR site:kffhealthnews.org OR site:cdc.gov OR site:axios.com)"
BRANCHE = "(site:fiercehealthcare.com OR site:healthcaredive.com OR site:beckershospitalreview.com OR site:statnews.com OR site:medcitynews.com OR site:fiercebiotech.com OR site:biopharmadive.com OR site:fda.gov)"
SPANISCH = "(site:telemundo.com OR site:univision.com OR site:laopinion.com OR site:cnnespanol.cnn.com OR site:infobae.com OR site:elnuevoherald.com OR site:voanoticias.com)"
SUCHEN = [("ai", "en", "AI cancer " + FACH), ("ai", "en", "AI protein OR drug discovery " + FACH), ("ai", "en", "artificial intelligence patients study " + FACH), ("flu", "en", "flu season " + PRESSE), ("care", "en", "health patients doctors study " + PRESSE), ("hosp", "en", "hospital OR health system " + BRANCHE), ("drug", "en", "FDA approves OR approval " + BRANCHE),
    ("ai", "es", "inteligencia artificial medicina " + SPANISCH), ("flu", "es", "gripe OR influenza CDC " + SPANISCH), ("care", "es", "salud hospital Estados Unidos " + SPANISCH)]
# Nur bekannte Fachportale, Hochschulen und große Medien
QUELLE = re.compile(r"medical ?xpress|eurekalert|news-medical|\bstat\b|genengnews|genetic engineering|nature|science|harvard|\bMIT\b|stanford|mayo clinic|hopkins|ucsf|\bAP\b|associated press|\bNPR\b|\bNBC|\bCBS|\bCNN|\bABC|usa today|cidrap|kff|\bCDC\b|\bcdc\.gov|centers for disease|axios|fierce|healthcare dive|becker|medcity|biopharma dive|\bFDA\b|\bfda\.gov|telemundo|univision|la opini|infobae|nuevo herald|voz de am", re.I)
# Spanische Meldungen nur mit US-Bezug oder zu KI
US = re.compile(r"EE\.? ?UU|Estados Unidos|\bCDC\b|\bFDA\b|\bNIH\b|inteligencia artificial|\bIA\b|California|Texas|Florida|Nueva York", re.I)
PASST = re.compile(r"hospital|clinic|doctor|médic|medic|patient|pacient|cancer|cáncer|tumor|protein|therap|terapia|vaccin|vacuna|\bflu\b|influenza|gripe|virus|\bCDC\b|\bFDA\b|\bNIH\b|drug|fármaco|health|salud|diagnos|\bsurg|cirug|heart|cell|célula", re.I)
# Straftaten, Unglücke, Börse, Werbung und Heilsversprechen bleiben draußen
NICHT = re.compile(r"\bICE\b|balead|ataque|pirat|criminal|taps CH|names new|sells off|shoot|shot (dead|at|in)|stab|murder|killed|homicide|assault|abuse|rape|arrest|charged|lawsuit|sued|police|crash|suicid|overdose|tiroteo|asesin|polic|stock|shares|nasdaq|price target|investor|market (size|report)|forecast to 20|horoscop|miracle|weight.loss|coupon|sponsored|veterinar|dies at|obituar|abortion|aborto|trump|biden|election|musk|gta|top gifts|obamacare subsid", re.I)
KI = re.compile(r"\bAI\b|\bIA\b|\bA\.I\.|artificial|machine learning|deep learning|algorithm|neural|chatbot|computational|ChatGPT", re.I)
def ort(t): return next((c for c in CITIES if c != "Washington, DC" and re.search(r"\b" + re.escape(c[:-4]) + r"\b(?! state)", t)), "")
def parse(xml, grenze):
    for i in ET.fromstring(xml).findall(".//item"):
        t, l, q = (i.findtext("title") or "").strip(), (i.findtext("link") or "").strip(), (i.findtext("source") or "").strip()
        try: d = parsedate_to_datetime(i.findtext("pubDate"))
        except (TypeError, ValueError): continue
        if d.tzinfo is None: d = d.replace(tzinfo=timezone.utc)
        if q and t.endswith(" - " + q): t = t[:-len(q) - 3]
        if t and l.startswith("http") and d >= grenze and PASST.search(t) and not NICHT.search(t) and QUELLE.search(q): yield {"titel": re.sub(r"\s+", " ", t)[:200], "quelle": q[:80], "datum": d.isoformat(), "o": ort(t), "link": l}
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
            if key in da or n >= MAX or (s == "es" and not US.search(x["titel"])) or (k == "ai" and not KI.search(x["titel"])) or (k == "flu" and not re.search(r"flu\b|influenza|gripe", x["titel"], re.I)): continue
            da.add(key); alle.append({**x, "k": k, "s": s}); n += 1
        print(f"  {n:2d}  {q}")
    if len(alle) < 5: print("Zu wenig Meldungen, news.json bleibt unverändert."); return
    alle.sort(key=lambda x: x["datum"], reverse=True)
    json.dump({"aktualisiert": datetime.now(timezone.utc).isoformat(), "meldungen": alle}, open(f"{B}/news.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
if __name__ == "__main__": main()
