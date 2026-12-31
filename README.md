# us-aimed.com
US-Medizinportal mit Schwerpunkt KI-Forschung, Schwesterseite von de-med.de. Sprachen: Englisch, Spanisch, Französisch, Deutsch, Chinesisch.

| Datei | Inhalt |
|---|---|
| `scripts/texts.py` | alle Texte in fünf Sprachen |
| `scripts/template.html` | Aufbau der Seite |
| `research.json`, `centers.json` | von Hand gepflegt: Forschungsberichte, Ranglisten |
| `hospitals.json` | 5.370 Krankenhäuser (CMS Oktober 2026, HIFLD 2022) |
| `flu.json`, `news.json`, `practices/` | schreibt die Action „Update medical data“ |
| `*.html` außer `legal.html` | entstehen mit `python scripts/build.py`, nicht von Hand ändern |
