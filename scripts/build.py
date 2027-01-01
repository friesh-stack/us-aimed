#!/usr/bin/env python3
"""Baut aus template.html und texts.py die fünf Sprachseiten und je 16 Stadtseiten auf Englisch und Spanisch."""
import html, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from texts import CITY, ERBE, FILE, H, J, LANG, NAME, VIRUS, ZELLEN
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CITIES = ["New York, NY", "Los Angeles, CA", "Chicago, IL", "Houston, TX", "Boston, MA", "Philadelphia, PA", "San Francisco, CA", "Miami, FL", "Atlanta, GA", "Dallas, TX", "Baltimore, MD", "Cleveland, OH", "Rochester, MN", "Seattle, WA", "San Diego, CA", "Washington, DC"]
slug = lambda s: re.sub(r"[^a-z0-9]+", "-", s.lower())
VOR = {"en": "hospitals-", "es": "hospitales-"}
def num(n, l): return f"{n:,}".replace(",", {"es": ".", "de": ".", "fr": "\u202f"}.get(l, ","))
def foto(k, alt, l, CR=json.load(open(f"{B}/photos/credits.json", encoding="utf-8"))):
    """Bild und Nachweis getrennt: (img, kleine Zeile mit Urheber und Lizenz)"""
    c = CR[k]; w = {"en": "Photo", "es": "Foto", "fr": "Photo", "de": "Foto", "zh": "图片"}[l]; li = {"Public domain": {"en": "public domain", "es": "dominio público", "fr": "domaine public", "de": "gemeinfrei", "zh": "公有领域"}[l]}.get(c["license"], c["license"])
    wer = html.escape(c["artist"].split(" from ")[0] or "Wellcome Collection"); wer = "National Cancer Institute" if "Subramaniam" in wer else wer
    return f'<img src="photos/{k}.jpg" alt="{html.escape(alt)}" width="{c["w"]}" height="{c["h"]}" loading="lazy" decoding="async">', f'<small>{w}: <a href="{html.escape(c["page"])}" target="_blank" rel="noopener">{wer}</a>, ' + (f'<a href="{html.escape(c["license_url"])}" target="_blank" rel="noopener">{li}</a>' if c["license_url"] else li) + "</small>"
def seite(l, ks, ct=""):
    i = LANG.index(l); t = open(f"{B}/scripts/template.html", encoding="utf-8").read(); W = {k: v[i] for k, v in H.items()}
    datei = VOR[l] + slug(ct) + ".html" if ct else FILE[l]
    hier = [k for k in ks if f'{k["o"]}, {k["l"]}' == ct] if ct else ks[:40]
    if ct:
        d = {"c": ct, "n": len(hier), "b": num(sum(k["b"] for k in hier), l)}; W["title"], W["h1"], W["hp"] = (CITY[x][i].format(**d) for x in ("title", "h1", "hp")); W["desc"] = W["hp"]
    andere = {x: (VOR[x] + slug(ct) + ".html" if x in VOR else FILE[x]) if ct else FILE[x] for x in LANG}
    W.update(lang={"zh": "zh-CN"}.get(l, l), path="" if datei == "index.html" else datei, city=ct, home="./" if l == "en" else FILE[l],
        alt="\n".join(f'<link rel="alternate" hreflang="{x}" href="https://us-aimed.com/{"" if andere[x] == "index.html" else andere[x]}">' for x in (VOR if ct else LANG)) + f'\n<link rel="alternate" hreflang="x-default" href="https://us-aimed.com/{"" if andere["en"] == "index.html" else andere["en"]}">',
        langs="".join(f'<option value="{andere[x]}"{" selected" if x == l else ""}>{NAME[x]}</option>' for x in LANG),
        liste="<ul>" + "".join(f'<li><b>{html.escape(k["n"])}</b>, {html.escape(k["o"])}, {k["l"]}{": " + num(k["b"], l) + " " + J["beds"][i] if k["b"] else ""}</li>' for k in hier) + "</ul>",
        js=json.dumps({**{k: v[i] for k, v in J.items()}, "lang": l, "cities": CITIES, "pre": VOR.get(l, VOR["en"])}, ensure_ascii=False).replace("</", "<\\/"))
    W["=erbe"] = "".join("<figure>{}<figcaption><b>{}</b><h3>{}</h3><span>{}</span><p>{}</p>{}</figcaption></figure>".format((f := foto(k, f"{n}, {o}", l))[0], j, n, o, t[i], f[1]) for k, (n, o, j, t) in sorted(ERBE.items(), key=lambda x: x[1][2]))
    W["=zellen"] = "".join("<figure>{}<figcaption><p>{}</p>{}</figcaption></figure>".format((f := foto(k, t[i], l))[0], t[i], f[1]) for k, t in ZELLEN.items()); f = foto("flu", VIRUS[i], l); W["=virus"] = f"<figure>{f[0]}<figcaption>{VIRUS[i]} {f[1]}</figcaption></figure>"
    W["=1709"], W["=hosp"] = num(1709, l), num(len(ks), l)
    aus = re.sub(r"\{\{([^}]+)\}\}", lambda m: W[m[1]], t); open(f"{B}/{datei}", "w", encoding="utf-8").write(aus); return datei
def main():
    ks = json.load(open(f"{B}/hospitals.json", encoding="utf-8"))["hospitals"]
    d = [seite(l, ks) for l in LANG] + [seite(l, ks, c) for l in VOR for c in CITIES]
    open(f"{B}/sitemap.xml", "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f'<url><loc>https://us-aimed.com/{"" if x == "index.html" else x}</loc></url>\n' for x in d) + "</urlset>\n")
    open(f"{B}/robots.txt", "w").write("User-agent: *\nAllow: /\nSitemap: https://us-aimed.com/sitemap.xml\n"); print(len(d), "Seiten")
if __name__ == "__main__": main()
