/* Animationen: neuronales Netz im Kopf, Proteinfaltung, Abwehrzellen, Gewebescan. Läuft nur, wenn sichtbar. */
window.Bewegung = (() => {
  let aus = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const T = [];
  const glatt = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const zufall = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  function kugel(c, x, y, r, f, h) { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, h); g.addColorStop(1, f); c.fillStyle = g; c.beginPath(); c.arc(x, y, Math.max(.1, r), 0, 7); c.fill(); }
  function blob(c, x, y, r, t, n, a) { c.beginPath(); for (let i = 0; i <= 60; i++) { const w = i / 60 * Math.PI * 2, q = r * (1 + a * Math.sin(w * n + t) + a * .6 * Math.sin(w * (n + 2) - t * 1.3)); c[i ? "lineTo" : "moveTo"](x + Math.cos(w) * q, y + Math.sin(w) * q); } c.closePath(); }

  /* Neuronales Netz in Gehirnform: Punkte auf zwei Hirnhälften, Signale laufen über die Verbindungen */
  const NN = (() => {
    const z = zufall(77), P = [], L = [], add = (cx, cy, cz, a, b, d, n, h) => { for (let i = 0; i < n; i++) { const u = z() * 2 - 1, w = z() * 6.283, q = Math.sqrt(1 - u * u), r = .82 + z() * .18; let x = q * Math.cos(w) * a * r, y = u * b * r, k = q * Math.sin(w) * d * r; if (h && k * h < 0) k = -k; if (y > .34 * b && h) y = .34 * b + (y - .34 * b) * .35; P.push([cx + x, cy + y, cz + k * .92 + h * .07]); } };
    add(0, -.08, 0, 1.12, .82, .8, 74, 1); add(0, -.08, 0, 1.12, .82, .8, 74, -1); add(-.62, .42, 0, .36, .26, .42, 26, 0); for (let i = 0; i < 9; i++) P.push([-.2 - i * .018, .36 + i * .075, (z() - .5) * .16]);
    P.forEach((p, i) => { P.map((q, j) => [Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), j]).filter(q => q[1] !== i).sort((a, b) => a[0] - b[0]).slice(0, 3).forEach(q => { if (!L.some(l => l[0] === q[1] && l[1] === i)) L.push([i, q[1]]); }); });
    return { P, L, S: Array.from({ length: 46 }, () => [Math.floor(z() * L.length), z(), .35 + z() * .6]) };
  })();
  function hirn(c, W, H, t) {
    const schmal = W < 700, X = schmal ? W * .5 : W * .74, Y = schmal ? 138 : H * .5, R = schmal ? Math.min(118, W * .3) : Math.min(H * .43, W * .2), a = t * .28 + .5, ca = Math.cos(a), sa = Math.sin(a), kp = .16;
    const Q = NN.P.map(([x, y, z]) => { const u = x * ca + z * sa, v = -x * sa + z * ca, yy = y * Math.cos(kp) - v * Math.sin(kp), f = 1 + v * .16; return [X + u * R * f, Y + yy * R * f, v]; });
    const g = c.createRadialGradient(X, Y, 0, X, Y, R * 1.7); g.addColorStop(0, "#4a63ff44"); g.addColorStop(1, "#4a63ff00"); c.fillStyle = g; c.fillRect(X - R * 2, Y - R * 2, R * 4, R * 4);
    c.lineCap = "round"; for (const [i, j] of NN.L) { const p = Q[i], q = Q[j], v = (p[2] + q[2]) / 2; c.globalAlpha = .16 + .4 * (v + 1.1) / 2.2; c.strokeStyle = "#8fa6ff"; c.lineWidth = schmal ? 1 : 1.4; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); }
    const hell = {}; NN.S.forEach(([l, o, s], n) => { const z = t * s + o, k = Math.floor(z), u = z - k, [i, j] = NN.L[(l + k * 37) % NN.L.length], p = Q[i], q = Q[j], w = n % 3 ? "#6fe0ff" : "#ff6a78"; hell[j] = Math.max(hell[j] || 0, u); c.globalAlpha = .35 + .65 * (p[2] + 1.1) / 2.2; c.strokeStyle = w; c.lineWidth = schmal ? 2.2 : 3; const v = Math.max(0, u - .35); c.beginPath(); c.moveTo(p[0] + (q[0] - p[0]) * v, p[1] + (q[1] - p[1]) * v); c.lineTo(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u); c.stroke(); });
    Q.map((q, i) => [q, i]).sort((x, y) => x[0][2] - y[0][2]).forEach(([q, i]) => { const h = hell[i] || 0, v = (q[2] + 1.1) / 2.2; c.globalAlpha = .35 + .65 * v; kugel(c, q[0], q[1], (schmal ? 2.6 : 4.6) * (.7 + v * .6) * (1 + h * .7), i % 11 ? "#5f7dff" : "#ff4d5e", h > .6 ? "#ffffff" : "#d9e6ff"); }); c.globalAlpha = 1;
  }

  const N = 34, ziel = [], start = [];
  { let i = 0; for (; i < 14; i++) ziel.push([-62 + i * 7, -34 + Math.sin(i * 1.75) * 17, Math.cos(i * 1.75)]); for (; i < 20; i++) { const w = (i - 14) / 5 * 3.1 - 1.55; ziel.push([36 + Math.cos(w) * 28, -4 + Math.sin(w) * 30, .2]); } for (; i < 34; i++) ziel.push([28 - (i - 20) * 7, 34 + Math.sin(i * 1.75) * 17, Math.cos(i * 1.75)]); for (let j = 0; j < N; j++) start.push([-140 + j * 280 / (N - 1), 0, 0]); }
  function falt(c, W, H, t) {
    const p = t % 9, g = p < 1 ? 0 : p < 5 ? glatt((p - 1) / 4) : p < 7.6 ? 1 : 1 - glatt((p - 7.6) / 1.4), m = W / 330, f = ["#ff6a5f", "#ffd166", "#3fc1c9", "#8fe3b5"], w = g * t * .5;
    const P = start.map((s, i) => { const q = ziel[i], u = glatt(g * 1.7 - Math.abs(i - N / 2) / N * 1.4), x = s[0] + (q[0] - s[0]) * u, y = s[1] + (q[1] - s[1]) * u + Math.sin(i * .6 + t * 2) * 20 * (1 - u), z = q[2] * 16 * u; return [W / 2 + (x * Math.cos(w) + z * Math.sin(w)) * m, H / 2 + y * m, (-x * Math.sin(w) + z * Math.cos(w)) / 90]; });
    c.lineWidth = 6 * m; c.lineJoin = c.lineCap = "round"; c.strokeStyle = "#8fa6ff66"; c.beginPath(); P.forEach((q, i) => c[i ? "lineTo" : "moveTo"](q[0], q[1])); c.stroke();
    P.map((q, i) => [q, i]).sort((a, b) => a[0][2] - b[0][2]).forEach(([q, i]) => kugel(c, q[0], q[1], 8.5 * m * (1 + q[2] * .22), f[i * 5 % 4], "#ffffff"));
  }
  function krebs(c, W, H, t) {
    const p = t % 11, m = W / 330, x = W / 2, y = H / 2, da = glatt((p - 2.2) / 2.6), tod = glatt((p - 6) / 3), neu = p > 10 ? glatt(p - 10) : 0;
    const r = 52 * m * (1 - tod * .72); c.globalAlpha = 1 - tod * .8 * (1 - neu);
    const g = c.createRadialGradient(x, y, r * .1, x, y, r * 1.2); g.addColorStop(0, "#d86bb0"); g.addColorStop(1, "#7a2a6b"); c.fillStyle = g; blob(c, x, y, r, t * 1.4, 7, .07 + tod * .16); c.fill(); c.fillStyle = "#3d1038"; blob(c, x + 4 * m, y - 3 * m, r * .42, -t, 5, .08); c.fill(); c.globalAlpha = 1;
    if (tod > .1) { const z = zufall(5); for (let i = 0; i < 18; i++) { const w = z() * 6.3, d = (40 + z() * 60) * m * tod; c.globalAlpha = (1 - tod) * .9; c.fillStyle = "#d86bb0"; c.beginPath(); c.arc(x + Math.cos(w) * d, y + Math.sin(w) * d, (2 + z() * 5) * m, 0, 7); c.fill(); } c.globalAlpha = 1; }
    for (let i = 0; i < 7; i++) { const w = i / 7 * 6.28 + .4, an = glatt((p - .3 - i * .12) / 1.6), d = (150 - an * 84 - tod * 30) * m; c.save(); c.globalAlpha = 1 - tod; c.translate(x + Math.cos(w) * d, y + Math.sin(w) * d); c.rotate(w + Math.PI / 2); c.strokeStyle = "#ffd166"; c.lineWidth = 3.4 * m; c.lineCap = "round"; c.beginPath(); c.moveTo(0, -10 * m); c.lineTo(0, 0); c.moveTo(0, 0); c.lineTo(-7 * m, 9 * m); c.moveTo(0, 0); c.lineTo(7 * m, 9 * m); c.stroke(); c.restore(); }
    for (let i = 0; i < 4; i++) { const w = i / 4 * 6.28 + .9 + Math.sin(t * .5 + i) * .1, d = (178 - da * 92 + tod * 22) * m; const a = x + Math.cos(w) * d, b = y + Math.sin(w) * d * .86; c.fillStyle = "#4a6bff"; blob(c, a, b, 23 * m, t * 2 + i, 6, .05); c.fill(); kugel(c, a, b, 13 * m, "#2336b0", "#cfe0ff"); }
  }
  const Z = (() => { const z = zufall(21), l = []; for (let r = 0; r < 9; r++) for (let s = 0; s < 12; s++) { const bad = Math.hypot(s - 8, r - 3) < 2.1 || (s === 2 && r === 6); l.push([(s + .5 + (r % 2) * .4 + (z() - .5) * .3) / 12.6, (r + .5 + (z() - .5) * .3) / 9, bad, z()]); } return l; })();
  function scan(c, W, H, t) {
    const p = t % 8, s = Math.min(1.1, p / 5), m = W / 330; c.fillStyle = "#f7dfe9"; c.fillRect(0, 0, W, H);
    for (const [x, y, bad, v] of Z) { const X = x * W, Y = y * H, r = (bad ? 14 : 10.5) * m * (.9 + v * .25); c.fillStyle = bad ? "#d992bd" : "#efc0d6"; blob(c, X, Y, r, v * 9, bad ? 5 : 3, bad ? .12 : .04); c.fill(); c.fillStyle = bad ? "#4a1557" : "#8a4a94"; blob(c, X, Y, r * (bad ? .62 : .4), v * 5, 4, bad ? .14 : .04); c.fill(); }
    for (const [x, y, bad, v] of Z) if (bad && x < s - .02) { const a = glatt((s - x) * 7), q = 12.5 * m * (2 - a); c.globalAlpha = a; c.strokeStyle = "#d8281c"; c.lineWidth = 2.6 * m; c.strokeRect(x * W - q, y * H - q, q * 2, q * 2); c.globalAlpha = 1; }
    if (s < 1.08) { const g = c.createLinearGradient((s - .14) * W, 0, s * W, 0); g.addColorStop(0, "#2f4be000"); g.addColorStop(1, "#2f4be077"); c.fillStyle = g; c.fillRect((s - .14) * W, 0, .14 * W, H); c.fillStyle = "#2336b0"; c.fillRect(s * W, 0, 3 * m, H); }
  }
  /* Abbau eines Proteins: Markierung, Einfädeln in das Proteasom, Zerlegung in Bausteine */
  const KN = Array.from({ length: 24 }, (_, i) => { const y = 1 - i / 23 * 2, r = Math.sqrt(1 - y * y), w = i * 2.4; return [Math.cos(w) * r * 33, y * 33, Math.sin(w) * r]; });
  function zerleg(c, W, H, t) {
    const p = t % 12, m = W / 330, X = x => x * m, Y = y => H / 2 + y * m, f = ["#ff6a5f", "#ffd166", "#3fc1c9", "#8fe3b5"], ein = p < .8 ? glatt(p / .8) : 1, weg = p > 11.2 ? 1 - glatt((p - 11.2) / .8) : 1, blitz = [];
    const B = KN.map(([x, y, z], i) => {
      const s = 2.3 + i * .24, u = p - s, w = t * .7, kx = 66 + (x * Math.cos(w) + z * 33 * Math.sin(w)) * (1 - glatt((p - 2) / 7) * .35), ky = y * (1 - glatt((p - 2) / 7) * .35), g = Math.floor(i / 3), q = i % 3;
      if (u < 0) return [kx, ky, 7.4, 1]; if (u < .9) { const a = glatt(u / .9); return [kx + (126 - kx) * a, ky * (1 - a) + Math.sin(u * 9) * 3 * (1 - a), 7, 1]; }
      if (u < 1.9) return [126 + (u - .9) * 84, 0, 5.6, 1]; const v = u - 1.9 + q * .24, e = glatt(v / 1.9), w2 = -1.05 + (g * 5 % 8) / 7 * 2.1, d = 24 + e * (54 + (g % 3) * 12), sp = glatt((v - 1.5) / 1.6) * 13 + 7; if (q === 0 && v < .25) blitz.push(1 - v * 4);
      return [204 + Math.cos(w2) * d + Math.cos(q * 2.1 + g) * sp, Math.sin(w2) * d * 1.05 + Math.sin(q * 2.1 + g) * sp, 6.2, 1];
    });
    c.globalAlpha = ein * weg; c.lineCap = c.lineJoin = "round"; c.strokeStyle = "#8fa6ff88"; c.lineWidth = 5 * m; c.beginPath();
    for (let i = 1; i < 24; i++) { const a = B[i - 1], b = B[i], da = p - 2.3 - (i - 1) * .24; if (da > 1.9 && i % 3 === 0) continue; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 75 || (da > 1.9 && glatt((da - 3.4) / 1.6) > .2)) continue; c.moveTo(X(a[0]), Y(a[1])); c.lineTo(X(b[0]), Y(b[1])); } c.stroke();
    B.forEach((b, i) => kugel(c, X(b[0]), Y(b[1]), b[2] * m, f[i * 5 % 4], "#ffffff"));
    const tag = glatt((p - .9) / .7) * (1 - glatt((p - 2.6) / .8)); if (tag > 0) for (let i = 0; i < 4; i++) { c.globalAlpha = tag * weg; kugel(c, X(66 + i * 11), Y(-44 - i * 8 - (1 - tag) * 40), 6 * m, "#c98bff", "#ffffff"); } c.globalAlpha = 1;
    for (let i = 0; i < 4; i++) { const x = 132 + i * 18, h = i % 3 ? 44 : 37, g = c.createLinearGradient(0, Y(-h), 0, Y(h)); g.addColorStop(0, "#8fa6ffee"); g.addColorStop(.36, "#3d55d8cc"); g.addColorStop(.5, "#1a256fa0"); g.addColorStop(.64, "#3d55d8cc"); g.addColorStop(1, "#2336b0ee"); c.fillStyle = g; c.beginPath(); c.roundRect(X(x), Y(-h), 16.5 * m, 2 * h * m, 7 * m); c.fill(); c.strokeStyle = "#cfe0ff55"; c.lineWidth = m; c.stroke(); }
    for (const b of blitz) { c.globalAlpha = b; c.strokeStyle = "#ffffff"; c.lineWidth = 2.4 * m; for (let i = 0; i < 6; i++) { const w = i / 6 * 6.28 + .3; c.beginPath(); c.moveTo(X(206) + Math.cos(w) * 6 * m, Y(0) + Math.sin(w) * 6 * m); c.lineTo(X(206) + Math.cos(w) * 15 * m, Y(0) + Math.sin(w) * 15 * m); c.stroke(); } } c.globalAlpha = 1;
  }
  /* Wirkstoffsuche: falsche Moleküle prallen ab, das passende rastet ein */
  function vieleck(c, x, y, r, n, w) { c.beginPath(); for (let i = 0; i < n; i++) { const a = w + i / n * 6.2832; c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); }
  function dock(c, W, H, t) {
    const p = t % 11, m = W / 330, x = 118 * m, y = H / 2, tx = 176 * m, r = 23 * m, fest = glatt((p - 7) / .7) * (1 - glatt((p - 10.3) / .7)), pu = 1 + fest * Math.sin(t * 5) * .012;
    const g = c.createRadialGradient(x - 26 * m, y - 30 * m, 8 * m, x, y, 86 * m); g.addColorStop(0, fest > .5 ? "#a8f5d2" : "#a9bbff"); g.addColorStop(1, fest > .5 ? "#1c8a63" : "#2f45c4"); c.fillStyle = g; blob(c, x, y, 74 * m * pu, t * .5, 5, .05); c.fill();
    c.globalCompositeOperation = "destination-out"; vieleck(c, tx, y, r * 1.14, 6, 0); c.fill(); c.fillRect(tx + r * .5, y - r * .62, 24 * m, r * 1.24); c.globalCompositeOperation = "destination-over";
    if (fest) { const g = c.createRadialGradient(x, y, 20 * m, x, y, 130 * m); g.addColorStop(0, "#3fe0a055"); g.addColorStop(1, "#3fe0a000"); c.globalAlpha = fest; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    c.globalCompositeOperation = "source-over";
    const mol = (n, a, b, w, f) => { c.lineJoin = "round"; c.lineWidth = 5 * m; c.strokeStyle = f; c.fillStyle = f + "44"; vieleck(c, a, b, r * .86, n, w); c.fill(); c.stroke(); for (let i = 0; i < n; i++) { const q = w + i / n * 6.2832; kugel(c, a + Math.cos(q) * r * .86, b + Math.sin(q) * r * .86, 5.6 * m, f, "#ffffff"); } };
    [[3, 0, "#ffd166", -70], [4, 2.3, "#c98bff", 74]].forEach(([n, s, f, v]) => { const u = (p - s) / 2.3; if (u < 0 || u > 1) return; const a = u < .5 ? glatt(u * 2) : 1 - glatt(u * 2 - 1), st = 300 - 82 * a + (u > .5 ? 0 : 0); mol(n, (st + (u > .5 ? (1 - a) * 60 : 0)) * m, y + v * m * (1 - a) * (u > .5 ? -1.1 : 1), t * 1.6 * (1 - a) + .4, f); });
    if (p > 4.5) { const a = glatt((p - 4.5) / 2.5), z = glatt((p - 10.3) / .7); c.globalAlpha = 1 - z; mol(6, (345 - (345 - 176) * a) * m, y - 60 * m * (1 - a) ** 2, (1 - a) * 4, "#ff5a6a"); c.globalAlpha = 1; }
  }
  /* Hirnströme: ruhige Wellen, Vorzeichen (vom Programm markiert), Anfall */
  function wellen(c, W, H, t) {
    const m = W / 330, v = 46, P = 14, s0 = t - 330 / v;
    c.strokeStyle = "#ffffff12"; c.lineWidth = 1; for (let i = 1; i < 9; i++) { const x = ((i * 42 - t * v) % 378 + 378) % 378 * m; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
    for (let k = Math.floor(s0 / P); k <= Math.floor(t / P); k++) { const a = (k * P + 5 - s0) * v, b = (k * P + 8.4 - s0) * v, e = Math.min(b, (t - s0) * v - 8); if (e > a + 6 && a < 330) { c.fillStyle = "#6fe0ff22"; c.strokeStyle = "#6fe0ff"; c.lineWidth = 2 * m; c.beginPath(); c.roundRect(a * m, 14 * m, (e - a) * m, H - 28 * m, 8 * m); c.fill(); c.stroke(); } }
    for (let n = 0; n < 6; n++) { const y0 = H * (n + 1) / 7; let alt = ""; c.lineWidth = 2 * m; c.lineJoin = "round"; c.beginPath(); for (let x = 0; x <= 330; x += 1.5) { const s = s0 + x / v, q = ((s % P) + P) % P, an = glatt((q - 8.6) / .5) * (1 - glatt((q - 12.4) / .8)), vz = glatt((q - 5) / 1) * (1 - glatt((q - 8.4) / .4)), h = Math.sin(s * 7 + n * 2) * 2.6 + Math.sin(s * 17 + n * 5) * 1.6 + vz * Math.sin(s * 11) * 4.2 + an * (Math.abs((s * 3.2 + n * .03) % 1 - .5) * 2 - .5) * 30, f = an > .3 ? "#ff5a6a" : "#aebcff"; if (f !== alt) { if (alt) { c.lineTo(x * m, y0 + h * m); c.stroke(); } c.beginPath(); c.strokeStyle = f; alt = f; c.moveTo(x * m, y0 + h * m); } else c.lineTo(x * m, y0 + h * m); } c.stroke(); }
  }
  function neu(id, male, stand) { const e = document.getElementById(id); if (!e) return; const o = { e, male, stand, an: false, t: stand, w: 0 }; T.push(o); new IntersectionObserver(x => { o.an = x[0].isIntersecting; zeichne(o); }).observe(e); new ResizeObserver(() => zeichne(o)).observe(e); }
  function zeichne(o) { const e = o.e, d = Math.min(2, devicePixelRatio || 1), W = e.clientWidth, H = e.clientHeight; if (!W) return; if (e.width !== Math.round(W * d) || e.height !== Math.round(H * d)) { e.width = Math.round(W * d); e.height = Math.round(H * d); } const c = e.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); o.male(c, W, H, o.t); }
  let vor = 0; const lauf = z => { const dt = Math.min(.05, (z - vor) / 1000); vor = z; if (!aus) for (const o of T) if (o.an) { o.t += dt; zeichne(o); } requestAnimationFrame(lauf); };
  neu("net", hirn, 3); neu("cFalt", falt, 5.6); neu("cKrebs", krebs, 4.9); neu("cScan", scan, 4.2); neu("cZerleg", zerleg, 6.6); neu("cDock", dock, 7.4); neu("cWelle", wellen, 12.5); requestAnimationFrame(lauf);
  return { get aus() { return aus; }, stopp(v) { aus = v; document.body.classList.toggle("ruhe", v); } };
})();
