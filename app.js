/* us-aimed – lädt die JSON-Dateien und zeichnet Forschung, Kliniken, Karte, Arztsuche und Grippe. Texte kommen aus window.T (scripts/texts.py) */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], T = window.T;
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const url = v => /^https?:\/\//.test(v || "") ? esc(v) : "";
const f = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o[k]);
const lies = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const merk = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/^st\.? /, "saint ").trim();
const zahl = (n, d = 0) => n.toLocaleString(T.loc, { maximumFractionDigits: d, minimumFractionDigits: d });
const holen = async n => { try { const r = await fetch(n + ".json", { cache: "no-cache" }); if (!r.ok) throw 0; return await r.json(); } catch (e) { return null; } };
const datum = (s, o) => new Date(s.slice(0, 10) + "T12:00").toLocaleDateString(T.loc, o), tag = s => datum(s, { day: "numeric", month: "long" });
async function kopiere(text, knopf) { const alt = knopf.textContent; try { await navigator.clipboard.writeText(text); knopf.textContent = T.copied; } catch (e) { knopf.textContent = T.nocopy; } setTimeout(() => knopf.textContent = alt, 1800); }
const chip = (a, w, t, n, an) => `<button class="chip" type="button" data-${a}="${esc(w)}" aria-pressed="${!!an}">${esc(t)}${n == null ? "" : ` <small>${zahl(n)}</small>`}</button>`;
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const vgl = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const ST = Object.fromEntries("AL Alabama,AK Alaska,AZ Arizona,AR Arkansas,CA California,CO Colorado,CT Connecticut,DE Delaware,DC District of Columbia,FL Florida,GA Georgia,HI Hawaii,ID Idaho,IL Illinois,IN Indiana,IA Iowa,KS Kansas,KY Kentucky,LA Louisiana,ME Maine,MD Maryland,MA Massachusetts,MI Michigan,MN Minnesota,MS Mississippi,MO Missouri,MT Montana,NE Nebraska,NV Nevada,NH New Hampshire,NJ New Jersey,NM New Mexico,NY New York,NC North Carolina,ND North Dakota,OH Ohio,OK Oklahoma,OR Oregon,PA Pennsylvania,RI Rhode Island,SC South Carolina,SD South Dakota,TN Tennessee,TX Texas,UT Utah,VT Vermont,VA Virginia,WA Washington,WV West Virginia,WI Wisconsin,WY Wyoming".split(",").map(x => [x.slice(0, 2), x.slice(3)]));
let K = [], U = [], N = [], F = [], G = null, UMR = null, KARTE = null;
const S = { stadt: document.body.dataset.city || new URLSearchParams(location.search).get("city") || "", land: "", art: "", q: "", sort: "g", auf: {} };
let gemerkt = lies("ua_saved", []);

/* Krankenhäuser */
const GR = [[T.g1, 800, 1e9, T.u1], [T.g2, 500, 800, T.u2], [T.g3, 200, 500, T.u3], [T.g4, 1, 200, T.u4], [T.g5, 0, 1, ""]];
const ART = { "": () => true, u: k => k.u, t: k => k.t === 1, s: k => k.r === 5, k: k => k.y === "k", v: k => k.y === "v", p: k => k.y === "p", m: k => gemerkt.includes(k.i) };
const treffer = ohneArt => { const q = norm(S.q); return K.filter(k => (!S.stadt || k.c === S.stadt) && (!S.land || k.l === S.land) && (ohneArt || ART[S.art](k)) && (!q || norm(k.n + " " + k.c + " " + ST[k.l]).includes(q))); };
const sterne = r => r ? `<span class="sterne" role="img" aria-label="${f(T.starsT, { n: r })}">${"★".repeat(r)}${"☆".repeat(5 - r)}</span>` : "";
const zeile = k => `<li><button class="r${k.u ? " uni" : ""}" type="button" data-r="${k.x}"><span class="nr">${k.b ? zahl(k.b) : "–"}<small>${T.beds}</small></span><span><b>${esc(k.n)}</b><span>${esc(k.c)} · ${T.ty[k.y]}</span>${k.r ? `<span style="display:block">${sterne(k.r)}</span>` : ""}${k.u ? `<span class="hw">${T.ranked}</span>` : ""}</span><span class="go">${T.det}</span></button></li>`;
function zeigeStaedte() { $("#cityBar").innerHTML = chip("s", "", T.usa, K.length, !S.stadt) + T.cities.map(s => chip("s", s, s.slice(0, -4), K.filter(k => k.c === s).length, S.stadt === s)).join(""); }
function zeigeK() {
  $("#rH").textContent = S.stadt || S.land ? f(T.hIn, { o: S.stadt || ST[S.land] }) : T.hAll;
  const basis = treffer(true);
  $("#aBar").innerHTML = [["", T.all], ["u", T.ranked], ["t", T.tr1], ["s", T.st5], ["k", T.kids], ["v", T.va], ["p", T.psy], ["m", T.saved]].map(([a, t]) => chip("a", a, t, basis.filter(ART[a]).length, S.art === a)).join("");
  const l = treffer(), eng = S.stadt || S.land || S.q || S.art; let g = [];
  if (S.sort === "g") g = GR.map(([t, a, b, u]) => [t, u, l.filter(k => k.b >= a && k.b < b)]);
  else if (S.sort === "r") g = [5, 4, 3, 2, 1, 0].map(r => [r ? f(T.starsT, { n: r }) : T.norate, "", l.filter(k => k.r === r)]);
  else { const w = S.sort === "o" ? k => k.c : k => ST[k.l], m = new Map(); [...l].sort((a, b) => vgl(w(a), w(b)) || b.b - a.b).forEach(k => { const x = w(k); m.has(x) ? m.get(x).push(k) : m.set(x, [k]); }); g = [...m].map(([t, x]) => [t, "", x]); }
  g = g.filter(x => x[2].length); const alleG = S.auf.gruppen ? g : g.slice(0, 12), max = eng ? 24 : 6;
  $("#rOut").innerHTML = alleG.map(([t, u, x]) => { const z = S.auf[t] || max; return `<div class="grp"><div class="bhead"><h3>${esc(t)}</h3><span class="muted small">${x.length === 1 ? T.nh1 : f(T.nh, { n: zahl(x.length) })}${u ? ", " + u : ""}</span></div><ul class="rl">${x.slice(0, z).map(zeile).join("")}</ul>${x.length > z ? `<p class="more"><button class="btn" type="button" data-auf="${esc(t)}" data-z="${x.length > 300 ? z + 60 : 9999}">${x.length > 300 ? "+ 60" : f(T.more, { n: x.length })}</button></p>` : ""}</div>`; }).join("") + (g.length > alleG.length ? `<p class="more"><button class="btn" type="button" data-auf="gruppen" data-z="1">${f(T.more, { n: zahl(g.length) })}</button></p>` : "")
    || `<p class="empty">${S.art === "m" ? T.none2 : T.none}</p>`;
}
function auswahlen() {
  $("#rl").innerHTML = `<option value="">${T.allSt}</option>` + Object.entries(ST).map(([a, n]) => `<option value="${a}">${n}</option>`).join(""); orteListe();
  $("#orte").innerHTML = [...new Set(K.map(k => k.c))].sort(vgl).map(o => `<option value="${esc(o)}">`).join("");
}
function orteListe() { const os = S.land || S.stadt ? [...new Set(K.filter(k => k.l === (S.land || S.stadt.slice(-2))).map(k => k.c))].sort(vgl) : T.cities; $("#ro").innerHTML = `<option value="">${T.allC}</option>` + os.map(o => `<option>${esc(o)}</option>`).join(""); $("#ro").value = S.stadt; }
function waehleStadt(s, karte = true) {
  S.stadt = s; S.auf = {}; if (s && S.land && s.slice(-2) !== S.land) { S.land = ""; $("#rl").value = ""; } orteListe();
  zeigeStaedte(); zeigeK(); zeigeU(); zeigeNews(); if (s) $("#aOrt").value = s; if (karte && MAP) zurStadt();
  const bar = $("#cityBar"), c = bar.querySelector("[aria-pressed=true]"); if (c) bar.scrollLeft = c.offsetLeft - (bar.clientWidth - c.offsetWidth) / 2;
}

/* Fenster */
const dlg = $("#dlg"); let offen = null;
const auf = h => { $("#dIn").innerHTML = h; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; };
const rang = ([s, n]) => `<span class="bar"><span>${T.sp[s]}</span><b>${f(T.rank, { n })}</b><i style="--w:${108 - n * 11}%"></i></span>`;
const siegel = u => `<span class="tags">${u.t ? `<span class="tag">${T.honor}</span>` : ""}${u.c ? `<span class="tag">${T.nci}</span>` : ""}</span>`;
const staerken = u => `<h4>${T.known}</h4>${u.w.length ? `<div style="display:grid;gap:10px">${u.w.map(rang).join("")}</div>` : ""}${siegel(u)}`;
function zeigeKlinik(k) {
  offen = k; const u = U.find(u => u.ids.includes(k.i)), such = encodeURIComponent(`${k.n}, ${k.c}`);
  auf(`<div class="din"><h3 id="dT">${esc(k.n)}</h3><div class="tags">${k.u ? `<span class="tag" style="background:var(--accent);color:#2a0208">${T.ranked}</span>` : ""}<span class="tag">${T.ty[k.y]}</span></div>
  <dl><dt>${T.city}</dt><dd>${esc(k.o)}, ${ST[k.l]}</dd><dt>${T.size}</dt><dd>${k.b ? zahl(k.b) + " " + T.beds : T.g5}</dd><dt>${T.stars}</dt><dd>${k.r ? sterne(k.r) + " " + f(T.starsT, { n: k.r }) : T.norate}</dd><dt>${T.emer}</dt><dd>${k.e ? T.yes : T.noinfo}</dd>${k.t ? `<dt>${T.trauma}</dt><dd>${["", "I", "II", "III", "IV", "V"][k.t]}</dd>` : ""}${k.g ? `<dt>${T.birth}</dt><dd>${T.yes}</dd>` : ""}</dl>
  ${u ? staerken(u) : ""}${k.q ? `<p class="muted small">${T.approx}</p>` : ""}
  <div class="acts"><a class="btn rot" href="https://www.google.com/maps/dir/?api=1&destination=${such}" target="_blank" rel="noopener">${T.route}</a>${k.lat ? `<button class="btn" type="button" data-karte="1">${T.onmap}</button>` : ""}<a class="btn" href="${url(k.w) || "https://www.google.com/search?q=" + such}" target="_blank" rel="noopener">${T.web}</a><a class="btn" href="https://www.medicare.gov/care-compare/details/hospital/${k.i}" target="_blank" rel="noopener">${T.cmp}</a><button class="btn" type="button" data-merk="1">${gemerkt.includes(k.i) ? T.saved1 : T.save}</button></div></div>`);
}

/* Rangliste */
let uF = "", uAlle = false;
function zeigeCenter(u) {
  const st = K.filter(k => u.ids.includes(k.i)); if (st.length === 1) return zeigeKlinik(st[0]);
  auf(`<div class="din"><h3 id="dT">${esc(u.n)}</h3><div class="tags"><span class="tag">${esc(u.o)}</span></div>${staerken(u)}${st.length ? `<h4>${T.sites}</h4><ul class="rl" style="grid-template-columns:minmax(0,1fr)">${st.map(zeile).join("")}</ul>` : `<div class="acts"><a class="btn rot" href="https://www.google.com/search?q=${encodeURIComponent(u.n + ", " + u.o)}" target="_blank" rel="noopener">${T.web}</a></div>`}</div>`);
}
function zeigeU() {
  $("#uBar").innerHTML = chip("uf", "", T.allF, U.length, !uF) + Object.keys(T.sp).map(s => chip("uf", s, T.sp[s], null, uF === s)).join("");
  const r = u => uF ? u.w.find(w => w[0] === uF)[1] : (S.stadt && u.o === S.stadt ? -99 : 0) - u.w.length - u.t / 2, l = U.filter(u => !uF || u.w.some(w => w[0] === uF)).sort((a, b) => r(a) - r(b)), max = uAlle ? 99 : 9;
  $("#uGrid").innerHTML = l.slice(0, max).map(u => `<button class="card u" type="button" data-u="${U.indexOf(u)}"><span class="meta"><span class="tag">${esc(u.o)}</span></span><h3>${esc(u.n)}</h3>${(uF ? u.w.filter(x => x[0] === uF) : u.w.slice(0, 4)).map(rang).join("")}${siegel(u)}<span class="src">${T.info}</span></button>`).join("");
  $("#uMehr").innerHTML = l.length > max ? `<button class="btn" type="button" data-ualle="1">${f(T.more, { n: l.length })}</button>` : "";
}

/* Karte */
let MAP = null, EB = null, NAH = null, KB = null, basisOk = false;
const EBENEN = [["u", T.ranked, "#f0263f"], ["t", T.tr1, "#1f2f9e"], ["x", T.mOther, "#6d83e6"]], an = { u: true, t: true, x: true };
const ebene = k => k.u ? "u" : k.t === 1 ? "t" : "x", mst = t => $("#mSt").textContent = t;
function mBar() { $("#mBar").innerHTML = EBENEN.map(([k, t, c]) => `<button class="chip" type="button" style="background:var(--bg);color:var(--ink);border-color:var(--line)" data-e="${k}" aria-pressed="${an[k]}"><i class="dot" style="background:${c}"></i>${t} <small>${zahl(K.filter(x => ebene(x) === k).length)}</small></button>`).join(""); }
const popup = k => `<b>${esc(k.n)}</b><br>${esc(k.c)}${k.b ? ` · ${zahl(k.b)} ${T.beds}` : ""}<br><button type="button" data-r="${k.x}">${T.det}</button>`;
let zAlt = 0; const stufe = () => { const z = MAP.getZoom(); return z < 6 ? .5 : z < 9 ? .75 : 1; };
function mZeichne() {
  if (!MAP) return; EB.clearLayers(); const g = zAlt = stufe();
  for (const [e, , c] of [EBENEN[2], EBENEN[1]]) if (an[e]) for (const k of K) if (k.lat && ebene(k) === e) L.circleMarker([k.lat, k.lon], { renderer: KB, radius: (3 + Math.sqrt(k.b) / 4.5) * g, color: "#fff", weight: g, fillColor: c, fillOpacity: .9 }).bindPopup(() => popup(k)).addTo(EB);
  if (an.u) for (const k of K) if (k.u && k.lat) L.marker([k.lat, k.lon], { icon: L.divIcon({ className: "um", html: "<i></i>", iconSize: [26, 26] }), title: k.n, zIndexOffset: 500 }).bindPopup(() => popup(k)).addTo(EB);
}
const mitte = c => { const l = K.filter(k => k.c === c && k.lat).map(k => [k.lat, k.lon]), m = i => l.map(x => x[i]).sort((a, b) => a - b)[l.length >> 1]; return l.length ? [m(0), m(1)] : null; };
function zurStadt() { NAH.clearLayers(); mst(""); const l = K.filter(k => k.lat && (S.stadt ? k.c === S.stadt : S.land && k.l === S.land)); if (l.length) MAP.fitBounds(L.latLngBounds(l.map(k => [k.lat, k.lon])).pad(.2), { maxZoom: 13 }); else MAP.fitBounds([[25, -124.5], [49.2, -67]]); }
async function karteStart() {
  if (MAP || typeof L === "undefined") return;
  MAP = L.map("map", { scrollWheelZoom: false, minZoom: 2 }); KB = L.canvas({ padding: .4, tolerance: 6 });
  MAP.createPane("umriss").style.zIndex = 150;
  if (UMR) L.geoJSON(UMR, { pane: "umriss", interactive: false, style: { color: "#9aa7d8", weight: 1, fillColor: "#f4f6fd", fillOpacity: 1 } }).addTo(MAP);
  const k = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(MAP);
  k.on("tileload", () => { basisOk = true; }); k.once("tileerror", () => setTimeout(() => { if (!basisOk) mst(T.mPrev); }, 600));
  EB = L.layerGroup().addTo(MAP); NAH = L.layerGroup().addTo(MAP); zurStadt(); mZeichne(); MAP.on("zoomend", () => { if (stufe() !== zAlt) mZeichne(); });
}
async function aufKarte(p, z) { $("#map-section").scrollIntoView(); await karteStart(); if (!MAP) return; MAP.setView([p.lat, p.lon], z, { animate: false }); EB.eachLayer(l => { const c = l.getLatLng(); if (c.lat === p.lat && c.lng === p.lon) l.openPopup(); }); }
async function overpass(filter, bb) {
  const q = "?data=" + encodeURIComponent(`[out:json][timeout:25];(${filter.map(x => `nwr${x}(${bb});`).join("")});out center tags 900;`);
  for (const s of ["overpass-api.de", "overpass.private.coffee"]) { try { const r = await fetch(`https://${s}/api/interpreter${q}`); if (r.ok) return ((await r.json()).elements || []).map(e => ({ lat: e.lat ?? e.center?.lat, lon: e.lon ?? e.center?.lon, t: e.tags || {} })).filter(p => p.lat != null); } catch (e) {} }
  throw 0;
}
const adr = t => [[t["addr:housenumber"], t["addr:street"]].filter(Boolean).join(" "), [t["addr:city"], t["addr:postcode"]].filter(Boolean).join(" ")].filter(Boolean).join(", ");
const nadel = (p, n) => { const w = url(p.t.website || p.t["contact:website"]); L.circleMarker([p.lat, p.lon], { radius: 8, color: "#fff", weight: 2, fillColor: "#a0307a", fillOpacity: .95 }).bindPopup(`<b>${esc(p.t.name || n)}</b><br>${esc(adr(p.t))}${p.t.opening_hours ? "<br>" + esc(p.t.opening_hours) : ""}${w ? `<br><a href="${w}" target="_blank" rel="noopener">${T.web}</a>` : ""}`).addTo(NAH); };
const rahmen = () => { const g = MAP.getBounds(); return [g.getSouth(), g.getWest(), g.getNorth(), g.getEast()].map(x => x.toFixed(4)).join(","); };

/* Ärzte: Fachrichtung steht in den USA oft nur im Namen, deshalb zählt beides */
const NAME = { ...T.doc, ...T.spec }, fName = k => NAME[k][0]; let fach = "any";
const MUSTER = { general: /general|family|primary care|internal/, urgent: /urgent|walk.?in|express care|immediate care|minute ?clinic/, paediatrics: /p(a)?ediatric|children/, internal: /internal|internist/, cardiology: /cardi|heart/, gynaecology: /gyn(a)?ec|obstetric|ob.?gyn|women'?s health/, orthopaedics: /orthop|\bspine\b|sports medicine/, dermatology: /dermat|\bskin\b/, ophthalmology: /ophthalm|\beye|retina/, otolaryngology: /otolaryng|\bent\b|ear,? nose/, neurology: /neurolog/, urology: /\burolog/, gastroenterology: /gastro|digestive/, oncology: /oncolog|cancer/, psychiatry: /psychiat|mental|behavioral/ };
const hatFach = (p, x = fach) => { const a = p.t.amenity, n = (p.t.name || "").toLowerCase(); if (x === "dentist" || x === "veterinary") return a === x; if (x === "vetclinic") return a === "veterinary" && /hospital|emergency|24/.test(n); if (a !== "doctors" && a !== "clinic") return false; return x === "any" || MUSTER[x].test((p.t["healthcare:speciality"] || "").toLowerCase().replace(/_/g, " ") + " | " + n); };
const fachFilter = x => x === "dentist" ? ['["amenity"="dentist"]'] : /^vet/.test(x) ? ['["amenity"="veterinary"]'] : ['["amenity"~"^(doctors|clinic)$"]["name"]'];
function zeigeFach() { const h = ([k, [n, t]]) => `<button class="f1" type="button" data-f="${k}" aria-pressed="${fach === k}"><b>${n}</b><span>${t}</span></button>`, d = Object.entries(T.doc); $("#fH").innerHTML = d.slice(0, 5).map(h).join(""); $("#fT").innerHTML = d.slice(5).map(h).join(""); $("#fF").innerHTML = Object.entries(T.spec).map(h).join(""); }
let KACH = null; const kSp = {};
/* Gespeicherte Praxen im Rechteck "Süd,West,Nord,Ost"; null, wenn nichts gespeichert ist */
async function kacheln(bb) {
  KACH ??= await holen("practices/tiles") || []; if (!KACH.length) return null;
  const [s, w, n, o] = bb.split(",").map(Number), l = [];
  for (let y = Math.floor(s * 2); y <= Math.floor(n * 2); y++) for (let x = Math.floor(w * 2); x <= Math.floor(o * 2); x++) { const k = y + "_" + x; if (KACH.includes(k)) { const d = await (kSp[k] ??= holen("practices/k_" + k)); if (!d) { delete kSp[k]; return null; } l.push(...d.p); } }
  return l.filter(p => p.lat >= s && p.lat <= n && p.lon >= w && p.lon <= o);
}
const suche = async (x, bb) => ((await kacheln(bb)) || await overpass(fachFilter(x), bb)).filter(p => hatFach(p, x));
const NAHE = ["any", "urgent", "paediatrics", "dentist", "veterinary", ["pharm", '["amenity"="pharmacy"]'], ["aed", '["emergency"="defibrillator"]']];
async function suchNah(i, b) {
  if (!MAP) return; if (MAP.getZoom() < 10) return mst(T.mZoom); const x = NAHE[i], o = Array.isArray(x), n = o ? T[x[0]] : fName(x);
  $$("#nBar .chip").forEach(y => y.setAttribute("aria-pressed", y === b)); NAH.clearLayers(); mst(f(T.mBusy, { n }));
  try { const l = o ? await overpass([x[1]], rahmen()) : await suche(x, rahmen()); l.forEach(p => nadel(p, n)); mst(f(l.length ? T.mHit : T.mNone, { n, z: zahl(l.length) })); } catch (e) { mst(T.mErr); }
}
async function sucheArzt(karte) {
  const o = $("#aOrt").value.trim(), m = t => $("#aMsg").textContent = t, n = fName(fach); let bb, wo; $("#aOut").innerHTML = "";
  if (karte) { await karteStart(); if (!MAP || MAP.getZoom() < 10) return m(T.mZoom); bb = rahmen(); wo = T.dArea; }
  else {
    if (!o) return m(T.dEmpty); wo = (K.find(k => norm(k.c) === norm(o)) || K.find(k => norm(k.o) === norm(o)))?.c; const c = wo && mitte(wo); if (!c) return m(f(T.dNo, { o }));
    const w = T.cities.slice(0, 4).includes(wo) ? .14 : .09; bb = [c[0] - w, c[1] - w * 1.3, c[0] + w, c[1] + w * 1.3].map(x => x.toFixed(4)).join(","); $("#aOrt").value = wo;
  }
  m(f(T.mBusy, { n }));
  try {
    const l = (await suche(fach, bb)).filter(p => p.t.name).sort((a, b) => vgl(a.t["addr:postcode"] || "99999", b.t["addr:postcode"] || "99999") || vgl(a.t.name, b.t.name));
    m(f(l.length ? T.dHit : T.dZero, { z: zahl(l.length), n, o: wo, a: fName("any") }));
    const g = new Map(); l.slice(0, 240).forEach(p => { const z = (p.t["addr:postcode"] || "").slice(0, 5); g.set(z, [...(g.get(z) || []), p]); });
    $("#aOut").innerHTML = [...g].map(([z, x]) => `<div class="grp"><div class="bhead"><h3>${z ? f(T.zip, { z: esc(z) }) : T.noadr}</h3></div><ul class="rl">${x.map(p => { const w = url(p.t.website || p.t["contact:website"]), t = p.t.phone || p.t["contact:phone"]; return `<li class="az"><b>${esc(p.t.name)}</b><span>${esc(adr(p.t)) || T.adrX}</span>${p.t.opening_hours ? `<span class="muted small">${esc(p.t.opening_hours)}</span>` : ""}<span class="acts">${t ? `<a href="tel:${esc(t.split(";")[0].replace(/[^+\d]/g, ""))}">${esc(t)}</a>` : ""}${w ? `<a href="${w}" target="_blank" rel="noopener">${T.web}</a>` : ""}<a href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}" target="_blank" rel="noopener">${T.route}</a></span></li>`; }).join("")}</ul></div>`).join("");
    await karteStart(); if (MAP) { NAH.clearLayers(); l.forEach(p => nadel(p, n)); if (l.length && !karte) MAP.fitBounds(L.latLngBounds(l.map(p => [p.lat, p.lon])).pad(.1)); }
  } catch (e) { m(T.dErr); }
}

/* Grippe */
const FARBEN = ["#eceffd", "#ffd9d6", "#ffb0ad", "#ff7f82", "#ee4458", "#b91636", "#700a2a"], GRENZEN = [1, 3, 6, 9, 12, 16];
const farbe = v => v == null ? "#5a659f" : FARBEN[GRENZEN.filter(g => v >= g).length]; let gUhr = null;
const spitze = i => Object.entries(G.states).map(([n, a]) => [n, a[i]]).filter(x => x[1] != null).sort((a, b) => b[1] - a[1]);
function woche(i) {
  $("#gW").value = i; for (const [n, a] of Object.entries(G.states)) { const p = $(`#gKarte [data-l="${n}"]`); if (p) { p.style.fill = farbe(a[i]); p.firstChild.textContent = `${n}: ${a[i] == null ? "–" : zahl(a[i], 1)}`; } }
  const [s, v] = spitze(i)[0]; $("#gWt").textContent = f(T.wk, { d: datum(G.weeks[i], { day: "numeric", month: "long", year: "numeric" }), n: zahl(G.us[i]), s, v: zahl(v, 1) });
}
function gStop() { clearInterval(gUhr); gUhr = null; $("#gPlay").textContent = T.play; }
function gStart() { let i = +$("#gW").value; if (i >= G.weeks.length - 1) i = -1; $("#gPlay").textContent = T.pause; const s = () => { i++; woche(i); if (i >= G.weeks.length - 1) gStop(); }; gUhr = setInterval(s, 800); s(); }
function zeichneKurve() {
  const e = $("#kurve"), W = e.clientWidth, H = 320; if (!W || !G) return; e.setAttribute("viewBox", `0 0 ${W} ${H}`); const se = Object.keys(G.seasons);
  const max = Math.ceil(Math.max(...Object.values(G.seasons).flat().map(x => x[1])) / 4) * 4, x = i => 34 + (W - 48) * i / 30, y = v => H - 34 - (H - 54) * v / max; let h = "";
  for (let v = 0; v <= max; v += max / 4) h += `<path d="M34 ${y(v)}H${W - 14}" stroke="#ffffff22"/><text x="28" y="${y(v) + 4}" text-anchor="end">${v}</text>`;
  [[0, "2026-10-02"], [9, "2026-12-02"], [18, "2027-02-02"], [26, "2027-04-02"]].forEach(([i, d]) => h += `<text x="${x(i)}" y="${H - 10}">${datum(d, { month: "short" })}</text>`);
  se.forEach((s, n) => { const neu = n === 2; h += `<path class="l${neu ? " neu zieh" : ""}" ${neu ? 'pathLength="1"' : `stroke-dasharray="${n ? "none" : "3 5"}"`} d="M${G.seasons[s].map(p => x(p[0]).toFixed(1) + " " + y(p[1]).toFixed(1)).join("L")}"/>`; });
  const z = G.seasons[se[2]].at(-1); if (z) h += `<circle cx="${x(z[0])}" cy="${y(z[1])}" r="6" fill="#fff"/><text x="${Math.max(120, x(z[0]) - 12)}" y="${y(z[1]) - 10}" text-anchor="end" style="fill:#fff;font-weight:600">${se[2]}: ${zahl(z[1], 1)}</text>`;
  h += `<text x="42" y="26">${f(T.solid, { s: se[1] })}</text><text x="42" y="44">${f(T.dotted, { s: se[0] })}</text>`; e.innerHTML = h;
}
function zeigeGrippe() {
  if (!G) { $("#flu .gr").innerHTML = `<p class="empty">${T.fluErr}</p>`; return; }
  const i = G.weeks.length - 1, plus = Math.round((G.us[i] / G.us[i - 1] - 1) * 100), t = spitze(i).slice(0, 7);
  $("#gKpi").innerHTML = `<div><b>${zahl(G.us[i])}</b><span>${f(T.k1, { d: tag(G.weeks[i]) })}</span></div><div><b>${plus >= 0 ? "+" : "−"}${Math.abs(plus)}%</b><span>${T.k2}</span></div><div><b>${t[0][0]}</b><span>${f(T.k3, { v: zahl(t[0][1], 1) })}</span></div>`;
  $("#top").innerHTML = t.map(([n, v]) => `<div><span>${n}</span><i style="--w:${v / t[0][1] * 100}%"></i><span>${zahl(v, 1)}</span></div>`).join("");
  if (KARTE) { const sv = $("#gKarte"); sv.setAttribute("viewBox", "0 0 975 610"); sv.innerHTML = KARTE.states.map(([n, d]) => `<path class="leer2" data-l="${esc(n)}" d="${esc(d)}"><title></title></path>`).join(""); }
  $("#gLeg").innerHTML = FARBEN.map(c => `<i style="background:${c}"></i>`).join(""); $("#gLegT").innerHTML = `<span>${f(T.under, { v: 1 })}</span><span>6–9</span><span>${f(T.over, { v: 16 })}</span>`;
  $("#gW").max = i; woche(i); zeichneKurve(); new ResizeObserver(zeichneKurve).observe($("#kurve"));
  let war = false; new IntersectionObserver(x => { if (x[0].isIntersecting && !war && !Bewegung.aus) { war = true; gStart(); } }, { threshold: .6 }).observe($("#gKarte"));
}

/* Forschung */
let kA = "";
function zeigeF() {
  $("#kBar").innerHTML = chip("k", "", T.all, F.length, !kA) + Object.keys(T.tp).map(k => chip("k", k, T.tp[k], F.filter(x => x.k === k).length, kA === k)).join("");
  $("#kGrid").innerHTML = F.filter(x => !kA || x.k === kA).map(x => `<a class="card" id="b${F.indexOf(x)}" href="${url(x.l)}" target="_blank" rel="noopener"><div class="meta"><span class="tag">${T.tp[x.k]}</span>${datum(x.d, { month: "long", year: "numeric" })}</div><h3>${esc(x.t[T.lang])}</h3><p>${esc(x.x[T.lang])}</p><div class="meta">${esc([x.i, x.o].filter(Boolean).join(", "))}</div><div><span class="tag" style="background:none;border:1px solid var(--line)">${T.stand}: ${T.stt[x.s]}</span></div><span class="src">${T.src}</span></a>`).join("");
}
function zeigeUSA() {
  if (!KARTE) return $("#usa").remove();
  const LAGE = { "Boston, MA": ["Boston, Cambridge", 1, -26], "San Francisco, CA": ["San Francisco, Stanford", 0, 0], "Baltimore, MD": ["Baltimore", 0, -8], "Washington, DC": ["Washington", 0, 14], "Charlottesville, VA": ["Charlottesville", 1, 14] }, da = new Set();
  $("#usa").innerHTML = `<svg viewBox="0 0 1040 610" role="group">${KARTE.states.map(s => `<path d="${esc(s[1])}"/>`).join("")}${F.map((x, i) => {
    if (!x.o) return ""; const o = /Cambridge|Somerville/.test(x.o) ? "Boston, MA" : /Stanford|Palo/.test(x.o) ? "San Francisco, CA" : x.o; if (da.has(o)) return ""; da.add(o);
    const [X, Y] = KARTE.punkte[x.o], [t, l, dy] = LAGE[o] || [o.slice(0, -4), 0, 0];
    return `<g class="p" data-w="${i}" tabindex="0" role="button" aria-label="${esc(t + ": " + x.t[T.lang])}"><circle cx="${X}" cy="${Y}" r="24" style="fill:transparent"/><circle class="w" cx="${X}" cy="${Y}" r="8" style="animation-delay:${i * .3}s"/><circle cx="${X}" cy="${Y}" r="7"/><text${/Balt|Charl/.test(o) ? ' class="k"' : ""} x="${X + (l ? -14 : 14)}" y="${Y + 6 + dy}" text-anchor="${l ? "end" : "start"}">${esc(t)}</text></g>`;
  }).join("")}</svg>`;
}
function zeigeZahlen() {
  const b = (id, l) => { const m = Math.max(...l.map(x => x[1])); $(id).innerHTML = l.map(([n, v]) => `<div><span>${n}</span><i style="--w:${Math.max(1, v / m * 100)}%"></i><b>${zahl(v)}</b></div>`).join(""); };
  b("#fJahr", [["2024", 235], ["2025", 335], ["2026*", 276]]); b("#fFeld", [[T.fld.rad, 1230], [T.fld.car, 154], [T.fld.neu, 73], [T.fld.ane, 30], [T.fld.gas, 27], [T.fld.oth, 100]]);
}

/* Nachrichten */
let nK = "";
function zeigeNews() {
  const alle = T.lang === "es" ? [...N].sort((a, b) => (b.s === "es") - (a.s === "es")) : N.filter(n => n.s !== "es"), ks = [...new Set(alle.map(n => n.k))].filter(k => T.nk[k]);
  $("#nKat").innerHTML = chip("nk", "", T.all, alle.length, !nK) + ks.map(k => chip("nk", k, T.nk[k], alle.filter(n => n.k === k).length, nK === k)).join("");
  const l0 = alle.filter(n => !nK || n.k === nK), l = S.stadt ? l0.filter(n => n.o === S.stadt) : l0, z = l.length ? l : l0;
  $("#nGrid").innerHTML = z.slice(0, 12).map(n => `<a class="card" href="${url(n.link)}" target="_blank" rel="noopener"><div class="meta">${tag(n.datum)}${T.nk[n.k] ? `<span class="tag">${T.nk[n.k]}</span>` : ""}</div><h3 lang="${n.s || "en"}">${esc(n.titel)}</h3><span class="src">${esc(n.quelle)} ›</span></a>`).join("") || `<p class="empty">${T.nNone}</p>`;
  $("#nNote").textContent = S.stadt && !l.length ? f(T.nCity, { o: S.stadt }) : "";
}

/* Klicks */
document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-s],[data-a],[data-auf],[data-r],[data-e],[data-n],[data-uf],[data-u],[data-ualle],[data-f],[data-k],[data-w],[data-nk],[data-art],[data-karte],[data-merk]"); if (!b) return; const d = b.dataset;
  if ("s" in d) waehleStadt(d.s);
  else if ("a" in d) { S.art = d.a; S.auf = {}; zeigeK(); }
  else if (d.auf) { S.auf[d.auf] = +d.z; zeigeK(); }
  else if (d.r) zeigeKlinik(K[+d.r]);
  else if (d.e) { an[d.e] = !an[d.e]; mBar(); mZeichne(); }
  else if (d.n) suchNah(+d.n, b);
  else if ("uf" in d) { uF = d.uf; zeigeU(); }
  else if (d.ualle) { uAlle = true; zeigeU(); }
  else if (d.u) zeigeCenter(U[+d.u]);
  else if (d.f) { fach = d.f; zeigeFach(); $("#aMsg").textContent = f(T.dPick, { n: fName(fach) }); }
  else if ("k" in d) { kA = d.k; zeigeF(); }
  else if (d.w) { kA = ""; zeigeF(); const c = $("#b" + d.w); c.scrollIntoView({ block: "center" }); c.focus({ preventScroll: true }); }
  else if ("nk" in d) { nK = d.nk; zeigeNews(); }
  else if (d.art) $("#fArt").selectedIndex = +d.art;
  else if (d.karte) { dlg.close(); aufKarte(offen, 14); }
  else if (d.merk) { const m = offen.i; gemerkt = gemerkt.includes(m) ? gemerkt.filter(x => x !== m) : [...gemerkt, m]; merk("ua_saved", gemerkt); b.textContent = gemerkt.includes(m) ? T.saved1 : T.save; zeigeK(); }
});
document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.dataset?.w) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent("click", { bubbles: true })); } });
$("#lang").onchange = e => { location.href = e.target.value + location.hash; };
$("#dX").onclick = () => dlg.close(); dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
let tQ; $("#rq").oninput = e => { clearTimeout(tQ); tQ = setTimeout(() => { S.q = e.target.value; S.auf = {}; zeigeK(); }, 150); };
$("#rs").onchange = e => { S.sort = e.target.value; S.auf = {}; zeigeK(); }; $("#ro").onchange = e => waehleStadt(e.target.value);
$("#rl").onchange = e => { S.land = e.target.value; waehleStadt(S.land && S.stadt.slice(-2) !== S.land ? "" : S.stadt); };
$("#aForm").onsubmit = e => { e.preventDefault(); sucheArzt(false); }; $("#aKarte").onclick = () => sucheArzt(true);
$("#gPlay").onclick = () => gUhr ? gStop() : G && gStart(); $("#gW").oninput = e => { gStop(); woche(+e.target.value); };
$("#meBtn").onclick = async () => { await karteStart(); if (!navigator.geolocation) return mst(T.mNoGeo); navigator.geolocation.getCurrentPosition(p => MAP.setView([p.coords.latitude, p.coords.longitude], 12), () => mst(T.mNoGeo)); };
const ruhe = v => { $("#ruhe").setAttribute("aria-pressed", v); $("#ruhe").textContent = v ? T.start : T.stop; };
$("#ruhe").onclick = () => { const v = !Bewegung.aus; Bewegung.stopp(v); if (v) gStop(); ruhe(v); }; if (Bewegung.aus) ruhe(true);

/* Formular */
const FE = ["fTitel", "fOrt", "fLink", "fText", "fName"];
const entwurf = () => merk("ua_form", Object.fromEntries(FE.map(i => [i, $("#" + i).value])));
Object.entries(lies("ua_form", {})).forEach(([i, v]) => { if (FE.includes(i)) $("#" + i).value = v; });
$("#form").addEventListener("input", entwurf);
const fText = () => ["fArt", "fTitel", "fOrt", "fLink", "fName"].map(i => $("#" + i).value).join("\n") + "\n\n" + $("#fText").value;
const fGut = () => { const m = !$("#fTitel").value.trim() ? T.e1 : !$("#fText").value.trim() ? T.e2 : !$("#fOk").checked ? T.e3 : ""; $("#fMsg").textContent = m; return !m; };
let KONTAKT = "";
$("#form").addEventListener("submit", e => { e.preventDefault(); if (!fGut() || !KONTAKT) return; location.href = `mailto:${KONTAKT}?subject=${encodeURIComponent("us-aimed: " + $("#fArt").value + " – " + $("#fTitel").value)}&body=${encodeURIComponent(fText())}`; $("#fMsg").textContent = T.e4; });
$("#fC").onclick = e => { if (fGut()) kopiere(fText(), e.target); };

/* Start */
(async () => {
  $("#nBar").innerHTML = NAHE.map((x, i) => `<button class="chip" type="button" data-n="${i}" aria-pressed="false">${Array.isArray(x) ? T[x[0]] : fName(x)}</button>`).join("");
  $("#cityLinks").innerHTML = T.pages + T.cities.map(s => `<a href="${T.pre}${slug(s)}.html">${s}</a>`).join(" · "); zeigeZahlen(); zeigeFach();
  const [k, u, r, n, g, um, ka, ko] = await Promise.all(["hospitals", "centers", "research", "news", "flu", "outline", "states", "kontakt"].map(holen));
  K = (k?.hospitals || []).map((x, i) => ({ ...x, x: i, c: x.o + ", " + x.l })); U = u?.centers || []; F = r?.reports || []; N = n?.meldungen || []; G = g; UMR = um; KARTE = ka; KONTAKT = ko?.email || ""; $("#fS").hidden = !KONTAKT;
  zeigeF(); zeigeUSA(); zeigeGrippe();
  if (!K.length) { $("#rOut").innerHTML = `<p class="empty">${T.loadErr}</p>`; return; }
  auswahlen(); waehleStadt(S.stadt, false); mBar();
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { karteStart(); io.disconnect(); } }, { rootMargin: "400px" }); io.observe($("#map-section"));
  if (/^#[a-z-]+$/.test(location.hash)) $(location.hash)?.scrollIntoView({ behavior: "instant" });
})();
}
