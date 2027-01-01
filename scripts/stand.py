"""Letzter Schritt nach seo.py: Änderungsdatum je Seite (nur wenn sich der Text wirklich ändert), Betreiber und Quellen für Suchmaschinen, Sitemap mit lastmod und Bildern."""
import datetime, hashlib, html, json, os, re
e = html.escape
def text(s): s = re.search(r"<main.*?</main>", s, re.S)[0]; return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", re.sub(r"<(script|style).*?</\1>", "", s, flags=re.S))).strip()
def abschluss(B, D, name, seiten, quellen, zeile, ueber):
    """seiten: Adressen ohne Domain; zeile(sprache, datum) liefert die sichtbare Zeile; ueber(sprache) die Seite mit Angaben zur Arbeitsweise"""
    p = f"{B}/seo_stand.json"; alt = json.load(open(p)) if os.path.exists(p) else {}; neu, karte, heute = {}, [], datetime.date.today().isoformat()
    for u in seiten:
        f = f"{B}/{u or 'index.html'}"; s = open(f, encoding="utf-8").read(); s = re.sub(r"\n?<!--(WP|STAND)-->.*?<!--/\1-->", "", s, flags=re.S); h = hashlib.sha1(text(s).encode()).hexdigest()[:10]
        d = alt[u][1] if u in alt and alt[u][0] == h else heute; neu[u] = [h, d]; l = re.search(r'<html[^>]*lang="([^"]+)', s)[1]; k = l[:2]
        t = html.unescape(re.search(r"<title>(.*?)</title>", s, re.S)[1]); b = html.unescape(re.search(r'name="description" content="(.*?)"', s)[1]); bilder = list(dict.fromkeys(re.findall(r'<img[^>]*src="(photos/[^"]+)"', s)))
        wp = {"@context": "https://schema.org", "@type": "WebPage", "@id": D + u, "url": D + u, "name": t, "description": b, "inLanguage": l, "dateModified": d, "isAccessibleForFree": True, "isPartOf": {"@type": "WebSite", "name": name, "url": D},
              "publisher": {"@type": "Organization", "name": name, "url": D, "logo": D + "icon.svg", "founder": {"@type": "Person", "name": "Hans Fries"}, "publishingPrinciples": D + ueber(k)}, "citation": [{"@type": "CreativeWork", "name": a, "url": c} for a, c in quellen]}
        s = s.replace("</head>", '<!--WP--><meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1"><script type="application/ld+json">' + json.dumps(wp, ensure_ascii=False).replace("</", "<\\/") + "</script><!--/WP-->\n</head>", 1)
        i = s.rindex("</main>"); s = s[:i] + f'<!--STAND--><p class="stand" style="max-width:1040px;margin:0 auto;padding:18px 20px 24px;font-size:14px">{zeile(k, d, ueber(k))}</p><!--/STAND-->' + s[i:]
        open(f, "w", encoding="utf-8").write(s)
        karte.append(f"<url><loc>{D}{u}</loc><lastmod>{d}</lastmod>" + "".join(f"<image:image><image:loc>{D}{x}</image:loc></image:image>" for x in bilder) + "</url>\n")
    json.dump(neu, open(p, "w"), separators=(",", ":"), sort_keys=True)
    open(f"{B}/sitemap.xml", "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + "".join(karte) + "</urlset>\n")
