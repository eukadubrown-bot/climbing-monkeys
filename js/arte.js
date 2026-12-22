// Toda a arte desenhada em código. Unidades: a tela tem 400 de largura lógica.
const TAU = Math.PI * 2, OUT = '#2c1712';
const semente = n => () => { n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hash = (i, j) => semente(i * 7919 + j * 104729 + 17)();
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mistura = (a, b, k) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const alfa = (h, a) => `rgba(${rgb(h).join()},${a})`;
const lerp = (a, b, k) => a + (b - a) * k, grampo = (v, a, b) => Math.max(a, Math.min(b, v));
function tela(w, h, s) { const c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); const x = c.getContext('2d'); x.scale(s, s); x.lineJoin = x.lineCap = 'round'; return [c, x]; }
function poli(c, pts, fechar = true) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (fechar) c.closePath(); }
function suave(c, pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) c.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); c.lineTo(pts.at(-1)[0], pts.at(-1)[1]); }
function pinta(c, cor, traco = 0, corT = OUT) { if (cor) { c.fillStyle = cor; c.fill(); } if (traco) { c.strokeStyle = corT; c.lineWidth = traco; c.stroke(); } }
const elipse = (c, x, y, a, b, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, TAU); };
function vert(c, y0, y1, cores) { const g = c.createLinearGradient(0, y0, 0, y1); cores.forEach((k, i) => g.addColorStop(i / (cores.length - 1), k)); return g; }

// Textura de guache: pinceladas curtas claras e escuras sobre o que já foi pintado
let texGuache;
function guache(c, w, h, forca = .5) {
  if (!texGuache) { const [t, x] = tela(256, 256, 1), r = semente(5); for (let i = 0; i < 2600; i++) { x.strokeStyle = r() < .5 ? `rgba(255,245,225,${r() * .16})` : `rgba(20,8,30,${r() * .14})`; x.lineWidth = 1 + r() * 3.5; const a = r() * 256, b = r() * 256, d = 3 + r() * 10, an = r() < .5 ? -.5 + r() * .5 : r() * 3; for (const ox of [0, -256]) for (const oy of [0, -256]) { x.beginPath(); x.moveTo(a + ox, b + oy); x.lineTo(a + ox + Math.cos(an) * d, b + oy + Math.sin(an) * d); x.stroke(); } } texGuache = t; }
  c.save(); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = forca; c.fillStyle = c.createPattern(texGuache, 'repeat'); c.fillRect(0, 0, w, h); c.restore();
}

// ---- Paleta por setor ----
const PAL = [
  { rocha: '#8f6c80', luz: '#c79a9c', som: '#4c3448', folha: '#5f9a35', fora: '#d98a80' },
  { rocha: '#6c7f73', luz: '#a3b594', som: '#2f4440', folha: '#4f9440', fora: '#5f8f7c' },
  { rocha: '#94694f', luz: '#cf9a6c', som: '#4e3029', folha: '#85903d', fora: '#c98a55' },
  { rocha: '#4a6873', luz: '#7c9fa5', som: '#1f343f', folha: '#3f8468', fora: '#2f5563' },
  { rocha: '#7f6796', luz: '#c39ab8', som: '#3f2f58', folha: '#6d8f45', fora: '#a06fa5' },
  { rocha: '#4d5380', luz: '#7f8bbd', som: '#20233f', folha: '#4d7d62', fora: '#2a3060' },
  { rocha: '#6f98ad', luz: '#c4e6ea', som: '#2f5169', folha: '#5f9a6b', fora: '#6fb9c6' },
  { rocha: '#584882', luz: '#8f78bd', som: '#271d45', folha: '#4f7d5a', fora: '#2f2158' },
  { rocha: '#83889b', luz: '#c0c5d2', som: '#424656', folha: '#739055', fora: '#a9b0c0' },
  { rocha: '#ab7c86', luz: '#f3bd98', som: '#5d3e54', folha: '#7f9f3d', fora: '#eeb08c' },
];

// ---- Cenários ----
const CEU = [
  ['#a58cc0', '#e79aa0', '#fbb27c', '#ffd696', '#f3b79a'], ['#9fc3a5', '#bcd8b0', '#d5e6bd', '#a9cbab', '#7fae9b'],
  ['#d08a5a', '#e8a868', '#f4c583', '#f0cc98', '#d9a271'], ['#1f3d4c', '#30596a', '#4d7c88', '#6b97a0', '#47707c'],
  ['#5f4a90', '#9a62a6', '#de7f9f', '#fba77f', '#f6bd93'], ['#12163a', '#1f2658', '#333c7c', '#4b5597', '#39417a'],
  ['#4fb0c4', '#7ecbd6', '#b2e4e6', '#d9f3f0', '#a5d8de'], ['#160d3a', '#2c1a62', '#4c2f8b', '#6e479f', '#4b3380'],
  ['#8e9ab2', '#aeb8c9', '#d3d9e2', '#eef0f2', '#c3cad6'], ['#8d86c4', '#d98fb0', '#ffa86e', '#ffd87e', '#ffc49a'],
];
function serra(c, y, amp, cor, cor2, s, W, H, o = {}) { // cadeia de montanhas com neblina na base
  const r = semente(s), n = o.n || 9, p = [[-20, H]];
  for (let i = 0; i <= n; i++) { p.push([-10 + (W + 20) * i / n, y - amp * (i % 2 ? .45 + r() * .55 : r() * .35)]); if (o.mesa && i % 2) p.push([-10 + (W + 20) * (i + .55) / n, p.at(-1)[1] + 3]); }
  p.push([W + 20, H]);
  poli(c, p); c.fillStyle = vert(c, y - amp, y + (o.fundo || 130), [cor, cor2]); c.fill();
  c.strokeStyle = alfa(mistura(cor, '#1c1030', .45), .5); c.lineWidth = 1.6; c.stroke();
  c.save(); poli(c, p); c.clip(); // faces iluminadas
  for (let i = 1; i < p.length - 1; i++) { const [a, b] = p[i]; if (b > y - amp * .4) continue; poli(c, [[a, b], [a - 20 - r() * 22, y + 45], [a - 4, y + 25], [a - 9 + r() * 8, b + amp * .45]]); c.fillStyle = alfa(o.luz || '#ffffff', .2); c.fill(); poli(c, [[a, b], [a + 6 + r() * 9, b + amp * .5], [a + 3, y + 38], [a + 30 + r() * 14, y + 48]]); c.fillStyle = alfa('#1c1030', .11); c.fill(); }
  c.restore();
}
function nuvem(c, x, y, e, cor, luz, s) { // cúmulos em duas camadas
  const r = semente(s), b = []; for (let i = 0; i < 9; i++) { const k = i / 8; b.push([x + (k - .5) * 120 * e, y - Math.sin(k * Math.PI) * 24 * e * (.5 + r() * .8), (11 + Math.sin(k * Math.PI) * 17 * (.6 + r() * .6)) * e]); }
  for (const [dx, dy, k, cr] of [[0, 4, 1, cor], [-2 * e, -1, .88, mistura(cor, luz, .55)], [-4 * e, -5 * e, .62, luz]]) { c.beginPath(); for (const [a, d, q] of b) { c.moveTo(a + dx + q * k, d + dy); c.arc(a + dx, d + dy, q * k, 0, TAU); } c.fillStyle = cr; c.fill(); }
}
function nevoa(c, y, h, cor, a, W) { const g = c.createLinearGradient(0, y - h, 0, y + h); g.addColorStop(0, alfa(cor, 0)); g.addColorStop(.5, alfa(cor, a)); g.addColorStop(1, alfa(cor, 0)); c.fillStyle = g; c.fillRect(0, y - h, W, 2 * h); }
function sol(c, x, y, r, cor, halo, forca = 1) { const g = c.createRadialGradient(x, y, r * .5, x, y, r * 6); g.addColorStop(0, alfa(halo, .75 * forca)); g.addColorStop(1, alfa(halo, 0)); c.fillStyle = g; c.fillRect(x - r * 6, y - r * 6, r * 12, r * 12); elipse(c, x, y, r, r); pinta(c, cor); }
function copa(c, x, y, e, cor, s, tronco) { // árvore da mata
  const r = semente(s); if (tronco) { c.strokeStyle = mistura(cor, '#24120f', .7); c.lineWidth = 4 * e; c.beginPath(); c.moveTo(x, y + 48 * e); c.quadraticCurveTo(x - 3 * e, y + 20 * e, x, y); c.moveTo(x, y + 18 * e); c.lineTo(x + 13 * e, y + 2 * e); c.moveTo(x, y + 22 * e); c.lineTo(x - 13 * e, y + 5 * e); c.stroke(); }
  const b = []; for (let i = 0; i < 9; i++) b.push([x + (r() - .5) * 54 * e, y + (r() - .5) * 17 * e, (8 + r() * 8) * e]);
  for (const [d, k, cr] of [[2.5, 1.12, mistura(cor, '#10161c', .5)], [0, 1, cor], [-4, .62, mistura(cor, '#f3ef9a', .33)]]) { c.beginPath(); for (const [a, q, z] of b) { c.moveTo(a + z * k, q + d * e); c.arc(a, q + d * e, z * k, 0, TAU); } c.fillStyle = cr; c.fill(); }
}
function folhona(c, x, y, t, a, cor, traco = 1.6) { // uma folha tropical
  c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(t * .3, -t * .26, t * .75, -t * .2, t, 0); c.bezierCurveTo(t * .75, t * .18, t * .3, t * .2, 0, 0); pinta(c, cor, traco, mistura(cor, '#0d1a18', .72));
  c.beginPath(); c.moveTo(t * .05, 0); c.lineTo(t * .9, 0); for (const k of [.3, .5, .7]) { c.moveTo(t * k, 0); c.lineTo(t * (k + .12), -t * .1); c.moveTo(t * k, 0); c.lineTo(t * (k + .12), t * .09); } c.strokeStyle = alfa('#f4f7b0', .4); c.lineWidth = traco * .75; c.stroke(); c.restore();
}
function moita(c, x, y, t, cor, s, n = 7) { const r = semente(s); for (let i = 0; i < n; i++) { const k = (i % 2 ? n - i : i) / (n - 1); folhona(c, x + (r() - .5) * 6, y, t * (.7 + r() * .4), -Math.PI * (.08 + .84 * k), mistura(cor, r() < .5 ? '#d5dc62' : '#14302b', r() * .35)); } }
function palmeira(c, x, y, h, cor, s) { const r = semente(s); c.strokeStyle = mistura(cor, '#24120f', .75); c.lineWidth = 7; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 14, y - h * .5, x + 6, y - h); c.stroke(); c.strokeStyle = '#8a5a3f'; c.lineWidth = 4; c.stroke();
  for (let i = 0; i < 9; i++) { const a = -Math.PI * (i / 8) * 1.24 + .38, t = 42 + r() * 14, p = []; for (let k = 0; k <= 8; k++) p.push([x + 6 + Math.cos(a) * t * k / 8, y - h + Math.sin(a) * t * k / 8 + (k / 8) ** 2 * 22]); suave(c, p); c.lineWidth = 9; c.strokeStyle = mistura(cor, '#10201c', .6); c.stroke(); c.lineWidth = 5.5; c.strokeStyle = mistura(cor, '#d5dc62', r() * .3); c.stroke(); } }
function cachoeira(c, x, y, w, h, cor) { c.fillStyle = vert(c, y, y + h, [alfa(cor, 1), alfa(cor, .85), alfa(cor, 0)]); c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.lineTo(x + w * .72, y + h); c.lineTo(x - w * .72, y + h); c.fill(); c.strokeStyle = alfa('#6fa3b8', .4); c.lineWidth = 1.3; for (let i = -1; i < 2; i++) { c.beginPath(); c.moveTo(x + i * w * .24, y + 3); c.lineTo(x + i * w * .32, y + h * .75); c.stroke(); } }
function penhasco(c, x, y, w, h, cor, verde, s) { const r = semente(s); poli(c, [[x - w / 2, y], [x + w / 2, y + 4], [x + w * .44, y + h * .4], [x + w * .54, y + h], [x - w * .6, y + h], [x - w * .46, y + h * .5]]); c.fillStyle = vert(c, y, y + h, [cor, alfa(cor, 0)]); c.fill(); c.strokeStyle = alfa(mistura(cor, '#120a20', .6), .4); c.lineWidth = 1.3; for (let i = 0; i < 5; i++) { const a = x + (r() - .5) * w * .8; c.beginPath(); c.moveTo(a, y + 8); c.lineTo(a + (r() - .5) * 9, y + h * .6); c.stroke(); } for (let i = 0; i < w / 13; i++) copa(c, x - w / 2 + i * 14 + 4, y - 1, .38 + r() * .16, verde, s + i); }
function arco(c, x, y, w, h, cor, vazio) { // ponte ou ruína em arco: o vão é recortado
  const l = w * .3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h); c.lineTo(x + w - l, y + h); c.lineTo(x + w - l, y + h * .5); c.arc(x + w / 2, y + h * .5, w / 2 - l, 0, Math.PI, true); c.lineTo(x + l, y + h); c.lineTo(x, y + h); c.closePath(); c.fillStyle = vert(c, y, y + h, [cor, vazio || cor]); c.fill(); c.strokeStyle = alfa(mistura(cor, '#120a20', .6), .55); c.lineWidth = 1.5; c.stroke(); }

function cenario(i, H, s) {
  const W = 400, [cv, c] = tela(W, H, s), y = H * .5; let r = semente(i * 31 + 3);
  c.fillStyle = vert(c, 0, H * .78, CEU[i]); c.fillRect(0, 0, W, H);
  const riscos = (cor, n, y0, y1) => { for (let k = 0; k < n; k++) { const a = r() * W - 60, b = lerp(y0, y1, r()), t = 40 + r() * 120; c.beginPath(); c.ellipse(a + t / 2, b, t, 3 + r() * 7, -.04, 0, TAU); c.fillStyle = alfa(cor, .16 + r() * .22); c.fill(); } };
  if (i === 0) { riscos('#c27fae', 15, 0, y * .75); riscos('#ffdca8', 9, y * .4, y * .95); sol(c, 40, y * .78, 17, '#fff0b8', '#ffd27a');
    serra(c, y, 70, '#a98bb0', '#e5b0a5', 8, W, H, { luz: '#ffd9b0' }); nevoa(c, y + 55, 46, '#ffe0c0', .6, W); penhasco(c, 74, y + 40, 70, 190, '#94728a', '#6c8f5a', 4); cachoeira(c, 66, y + 48, 9, 110, '#fff6ea'); serra(c, y + 160, 38, '#7f8f7a', '#c9b59b', 14, W, H, { n: 7 }); nevoa(c, y + 190, 40, '#f8dcc0', .55, W);
    for (let k = 0; k < 13; k++) copa(c, r() * 150 - 10, y + 215 + k * 17, .6 + k * .05, mistura('#8fa97a', '#3f7a40', k / 13), 50 + k, 1); palmeira(c, 26, H - 60, 120, '#4c8f3f', 3); }
  if (i === 1) { riscos('#f0f5d0', 12, 0, y); serra(c, y - 30, 100, '#8fb79f', '#c5dcb8', 5, W, H); nevoa(c, y + 20, 60, '#e9f3d8', .6, W); penhasco(c, 60, y - 95, 130, 420, '#6f9484', '#5f9a55', 9); cachoeira(c, 46, y - 90, 30, 330, '#f6fffa'); cachoeira(c, 92, y - 78, 12, 210, '#eefaf5'); nevoa(c, y + 235, 70, '#f1fbef', .9, W); penhasco(c, 10, y + 215, 90, 200, '#54796c', '#467f46', 19); cachoeira(c, 22, y + 224, 16, 150, '#f6fffa');
    for (let k = 0; k < 12; k++) copa(c, r() * 165 - 10, y + 300 + k * 15, .7 + k * .06, mistura('#7fae78', '#2f6b45', k / 12), 80 + k, 1); c.strokeStyle = '#3d6a3f'; c.lineWidth = 3; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(k * 24, 0); c.quadraticCurveTo(k * 24 + 14, 60 + r() * 60, k * 24 + 4, 110 + r() * 110); c.stroke(); } for (let k = 0; k < 10; k++) copa(c, k * 18, 6 + r() * 26, 1, '#3f7a48', 200 + k); }
  if (i === 2) { riscos('#fbe0ad', 16, 0, y * .9); sol(c, 95, y * .35, 13, '#fff3cf', '#ffe0a0', .6); serra(c, y - 20, 70, '#c9906a', '#ecc08c', 6, W, H, { mesa: 1, luz: '#ffe6b5' }); nevoa(c, y + 25, 40, '#f7d7a2', .6, W);
    const g = (x, b, e, cor) => { c.strokeStyle = cor; c.lineWidth = 4 * e; c.beginPath(); c.moveTo(x, b); c.lineTo(x, b - 120 * e); c.moveTo(x - 30 * e, b - 104 * e); c.lineTo(x + 78 * e, b - 116 * e); c.stroke(); c.lineWidth = 1.5 * e; c.beginPath(); for (let k = 0; k < 8; k++) { c.moveTo(x - 5 * e, b - k * 14 * e); c.lineTo(x + 6 * e, b - (k + 1) * 14 * e); } c.moveTo(x, b - 134 * e); c.lineTo(x + 76 * e, b - 116 * e); c.moveTo(x, b - 134 * e); c.lineTo(x - 28 * e, b - 104 * e); c.moveTo(x, b - 134 * e); c.lineTo(x, b - 110 * e); c.moveTo(x + 62 * e, b - 114 * e); c.lineTo(x + 62 * e, b - 56 * e); c.stroke(); c.fillStyle = cor; c.fillRect(x - 30 * e, b - 104 * e, 14 * e, 13 * e); c.fillRect(x + 55 * e, b - 56 * e, 14 * e, 9 * e); };
    g(34, y + 70, .8, '#9c6547'); for (let k = 0; k < 5; k++) { const b = y + 60 + k * 58, cor = mistura('#d09a68', '#8a5238', k / 5); poli(c, [[-10, b], [60 + (k % 2) * 60, b - 5], [74 + (k % 2) * 62, b + 28], [190, b + 32], [190, H], [-10, H]]); pinta(c, vert(c, b, b + 120, [cor, mistura(cor, '#f0c890', .4)]), 1.5, alfa('#5a2f1c', .6)); c.strokeStyle = alfa('#5a2f1c', .25); for (let q = 0; q < 9; q++) { const a = r() * 170; c.beginPath(); c.moveTo(a, b + 8); c.lineTo(a - 5, b + 24 + r() * 20); c.stroke(); } } g(26, y + 275, 1.25, '#5f3623'); c.strokeStyle = '#5f3623'; c.lineWidth = 3; for (let k = 0; k < 4; k++) { c.strokeRect(78 + k * 14, y + 262 - k * 12, 14, 70); } nevoa(c, y + 150, 50, '#f7d7a2', .35, W); }
  if (i === 3) { riscos('#16303d', 20, 0, y * .8); serra(c, y - 10, 100, '#3d6976', '#75a0a7', 12, W, H); nevoa(c, y + 30, 60, '#9cbfc3', .45, W); arco(c, -30, y - 60, 180, 250, '#33596a', '#5f8b95'); for (let k = 0; k < 8; k++) copa(c, -10 + k * 22, y - 62, .5, '#3a6f66', 40 + k); cachoeira(c, 62, y + 40, 10, 130, '#c5dfe2'); nevoa(c, y + 150, 60, '#86adb3', .7, W); arco(c, 30, y + 150, 130, 230, '#254653', '#3f6977'); for (let k = 0; k < 6; k++) copa(c, 40 + k * 22, y + 148, .55, '#2c5c56', 60 + k); for (let k = 0; k < 11; k++) copa(c, r() * 160 - 8, y + 290 + k * 16, .8, mistura('#3f7468', '#1c3f42', k / 11), 90 + k, 1); }
  if (i === 4) { riscos('#ffc09a', 14, y * .3, y); riscos('#7a4f9b', 14, 0, y * .5); sol(c, 62, y * .82, 20, '#ffe7ad', '#ff9f7a'); serra(c, y, 60, '#9a6fa8', '#eda69c', 22, W, H, { luz: '#ffc9a0' }); nevoa(c, y + 40, 50, '#ffc3a2', .5, W);
    const ruina = (x, b, e, cor) => { for (let k = 0; k < 3; k++) arco(c, x + k * 42 * e, b + (k === 2 ? 34 * e : 0), 44 * e, 90 * e, cor); for (let k = 0; k < 4; k++) arco(c, x - 10 * e + k * 42 * e, b + 88 * e, 44 * e, 130 * e, mistura(cor, '#3a2552', .15), mistura(cor, '#f0a0a0', .3)); c.fillStyle = cor; for (const [a, h] of [[2, 40], [32, 24], [62, 52]]) { c.fillRect(x + a * e, b - h * e, 9 * e, h * e); c.fillRect(x + a * e - 2 * e, b - h * e, 13 * e, 5 * e); } for (let k = 0; k < 5; k++) copa(c, x + k * 30 * e, b + 88 * e, .3 * e, '#6f7f5a', 7 + k); };
    ruina(10, y - 40, .75, '#8a64a0'); nevoa(c, y + 120, 50, '#f7b3a5', .6, W); ruina(-30, y + 130, 1.35, '#5d4483'); for (let k = 0; k < 9; k++) copa(c, r() * 160, H - 130 + k * 16, .8, mistura('#6d7a5c', '#3a4a4a', k / 9), 30 + k, 1); }
  if (i === 5) { for (let k = 0; k < 11; k++) nuvem(c, r() * 230 - 20, 20 + k * y * .085, 1.2 + r() * .5, k % 2 ? '#1a1f48' : '#232a5a', '#4d579a', 70 + k); serra(c, y + 30, 100, '#2b3368', '#5a65a5', 31, W, H, { luz: '#a9b8ff' }); nevoa(c, y + 80, 50, '#6f7cc0', .35, W); serra(c, y + 170, 90, '#1e2450', '#414b86', 37, W, H, { n: 7, luz: '#8b9bff' }); nevoa(c, y + 220, 50, '#5c68a8', .4, W); for (let k = 0; k < 10; k++) copa(c, r() * 170 - 10, y + 280 + k * 18, .8, mistura('#2c4560', '#141a34', k / 10), 20 + k, 1); }
  if (i === 6) { riscos('#ffffff', 12, 0, y * .8); serra(c, y - 60, 190, '#5fa9c0', '#cdeef0', 44, W, H, { n: 5, luz: '#ffffff' });
    c.save(); for (const [x, t, e] of [[86, y - 243, 1.1], [18, y - 200, .8]]) { poli(c, [[x, t], [x + 34 * e, t + 66 * e], [x + 17 * e, t + 54 * e], [x + 7 * e, t + 84 * e], [x - 7 * e, t + 56 * e], [x - 25 * e, t + 76 * e]]); c.fillStyle = '#f8ffff'; c.fill(); } c.restore();
    nevoa(c, y + 10, 60, '#effcfb', .8, W); for (let k = 0; k < 4; k++) { const b = y + 40 + k * 82, x = k % 2 ? 96 : 24, cor = mistura('#9bdbe0', '#4b9db8', k / 4); poli(c, [[x - 72, b], [x + 66, b + 6], [x + 58, b + 40], [x + 46, b + 26], [x + 38, b + 76], [x + 24, b + 32], [x + 10, b + 104], [x - 6, b + 36], [x - 20, b + 74], [x - 34, b + 32], [x - 50, b + 90], [x - 74, b + 40]]); pinta(c, vert(c, b, b + 104, ['#f4ffff', cor, mistura(cor, '#1f5f86', .35)]), 1.6, alfa('#1f5773', .55)); } nevoa(c, H - 110, 90, '#e8fafa', .8, W); }
  if (i === 7) { const g = c.createLinearGradient(0, y * .9, 190, 0); g.addColorStop(0, alfa('#b06ad0', 0)); g.addColorStop(.5, alfa('#e09ae0', .5)); g.addColorStop(1, alfa('#7f6af0', .1)); c.save(); c.translate(75, y * .45); c.rotate(-1.05); for (let k = 0; k < 16; k++) { elipse(c, (r() - .5) * 330, (r() - .5) * 34, 50 + r() * 50, 12 + r() * 18); c.fillStyle = alfa(['#d58ae0', '#8f7af5', '#ffb5d0'][k % 3], .09); c.fill(); } c.restore(); for (let k = 0; k < 240; k++) { const a = r() < .5 ? 1 : 0, u = r(), x = a ? 10 + u * 160 + (r() - .5) * 60 : r() * W, b = a ? y * .85 - u * y * .8 + (r() - .5) * 60 : r() * y * 1.1, t = r() ** 4 * 1.8 + .4; elipse(c, x, b, t, t); c.fillStyle = alfa(k % 5 ? '#fff6ff' : '#ffd9a8', .45 + r() * .55); c.fill(); } sol(c, 108, y * .2, 0.1, '#ffffff', '#ffffff', 0);
    serra(c, y + 40, 90, '#3c2878', '#7d57ad', 51, W, H, { luz: '#c99cff' }); nevoa(c, y + 90, 50, '#9a72c5', .4, W); serra(c, y + 180, 80, '#2a1b58', '#553a8c', 57, W, H, { n: 7, luz: '#a67ae8' }); nevoa(c, y + 230, 45, '#7d5ab0', .45, W); for (let k = 0; k < 11; k++) copa(c, r() * 170 - 10, y + 285 + k * 17, .8, mistura('#372a66', '#170f33', k / 11), 20 + k, 1); }
  if (i === 8) { for (let k = 0; k < 5; k++) { poli(c, [[60 + k * 12, 0], [76 + k * 14, 0], [40 + k * 48, y * 1.1], [-20 + k * 40, y * 1.1]]); c.fillStyle = alfa('#ffffff', .13); c.fill(); } for (let k = 0; k < 7; k++) nuvem(c, r() * 260 - 20, 40 + k * y * .1, 1 + r() * .6, '#aab3c5', '#f7f9fb', 7 + k); serra(c, y + 20, 45, '#8492ab', '#dfe4ea', 63, W, H, { n: 11 }); for (let k = 0; k < 26; k++) nuvem(c, r() * 420 - 20, y + 50 + k * (H - y) / 24, 1.1 + k * .04, mistura('#c3cad8', '#8f9ab0', k / 26), mistura('#ffffff', '#dfe4ec', k / 26), 90 + k); }
  if (i === 9) { const x = 92, b = y * .86; for (let k = 0; k < 22; k++) { const a = k / 22 * TAU + .07; poli(c, [[x, b], [x + Math.cos(a) * 700, b + Math.sin(a) * 700], [x + Math.cos(a + .13) * 700, b + Math.sin(a + .13) * 700]]); c.fillStyle = alfa('#fff2b0', .17); c.fill(); } riscos('#ff9fa8', 14, 0, y * .7); sol(c, x, b, 27, '#fffbe0', '#ffe07a'); serra(c, y + 25, 40, '#c17fa0', '#ffc79a', 71, W, H, { n: 11, luz: '#ffe9a8' }); for (let k = 0; k < 26; k++) nuvem(c, r() * 420 - 20, y + 55 + k * (H - y) / 24, 1.1 + k * .04, mistura('#f0a094', '#a977a8', k / 26), mistura('#fff0c4', '#f7b8ac', k / 26), 190 + k); }
  guache(c, W, H, .26); return cv;
}

// ---- Parede ----
const corParede = (m, k) => { m = grampo(m, 0, 999.9); const i = setorDe(m), j = Math.min(9, i + 1); return mistura(PAL[i][k], PAL[j][k], grampo((m % 100 - 90) / 10, 0, 1)); };
function bordaX(y) { // contorno esquerdo da parede, contínuo
  const f = t => { const a = Math.floor(t), k = t - a, q = k * k * (3 - 2 * k); return lerp(hash(a, 991), hash(a + 1, 991), q); };
  return 98 + 56 * f(y / 330) + 17 * (f(y / 71 + 500) - .5) + 9 * (f(y / 19 + 900) - .5);
}
const TOPO = AGARRAS.filter(h => h.tipo === 'verde').at(-1).y, CHAO = 128;
const ALT_PEDACO = 280;
function pedacoParede(n, s) { // pedaço n cobre y de n*ALT a (n+1)*ALT
  const W = 400, y0 = n * ALT_PEDACO, [cv, c] = tela(W, ALT_PEDACO, s); c.translate(0, -y0);
  const y1 = y0 + ALT_PEDACO, borda = []; for (let y = Math.max(y0 - 20, TOPO + 8); y <= y1 + 20; y += 7) borda.push([bordaX(y), y]);
  if (!borda.length) return null;
  const forma = [...borda, [W + 30, y1 + 20], [W + 30, borda[0][1]]];
  c.save(); poli(c, forma); c.clip(); c.fillStyle = corParede(-(y0 + 140) / CFG.pxPorMetro, 'rocha'); c.fillRect(0, y0, W, ALT_PEDACO);
  // Blocos: grade torta e inclinada, igual em qualquer pedaço
  const CX = 74, CY = 58, pt = (i, j) => [i * CX + (hash(i, j) - .5) * 54 + j % 2 * 30 - j * 0, j * CY + (hash(i + 77, j) - .5) * 44 - i * 34];
  for (let i = 0; i < 7; i++) for (let j = Math.floor((y0 + i * 34) / CY) - 3; j < (y1 + i * 34) / CY + 3; j++) {
    const a = pt(i, j), b = pt(i + 1, j), d = pt(i + 1, j + 1), e = pt(i, j + 1), my = (a[1] + d[1]) / 2, m = -my / CFG.pxPorMetro, q = hash(i + 31, j + 5);
    const base = corParede(m, 'rocha'), luz = corParede(m, 'luz'), som = corParede(m, 'som');
    const mx = [lerp(a[0], d[0], .35 + q * .3), lerp(a[1], d[1], .35 + q * .3)];
    poli(c, [a, b, d, e]); c.fillStyle = mistura(base, q > .5 ? luz : som, Math.abs(q - .5) * .42); c.fill();
    poli(c, [a, b, mx, e]); c.fillStyle = alfa(luz, .13 + q * .1); c.fill();
    poli(c, [b, d, mx]); c.fillStyle = alfa(som, .13 + (1 - q) * .1); c.fill();
    const r = semente(i * 919 + j * 37); // pinceladas na diagonal da pedra
    for (let k = 0; k < 7; k++) { const u = r(), v = r(), x = lerp(lerp(a[0], b[0], u), lerp(e[0], d[0], u), v), y = lerp(lerp(a[1], b[1], u), lerp(e[1], d[1], u), v); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 9 + r() * 15, y - 7 - r() * 8); c.strokeStyle = alfa(r() < .5 ? luz : som, .13); c.lineWidth = 2 + r() * 4; c.stroke(); }
    poli(c, [e, a, b], false); c.strokeStyle = alfa(som, .8); c.lineWidth = 1.4 + q * 1.8; c.stroke();
    poli(c, [[e[0] + 3, e[1] - 3], [a[0] + 3, a[1] + 3], [lerp(a[0], b[0], .8), lerp(a[1], b[1], .8) + 3]], false); c.strokeStyle = alfa(luz, .4); c.lineWidth = 1.3; c.stroke();
    if (q > .8) { c.beginPath(); c.moveTo(mx[0], mx[1]); c.lineTo(mx[0] + 8, mx[1] + 13); c.lineTo(mx[0] + 4, mx[1] + 24); c.strokeStyle = alfa(som, .55); c.lineWidth = 1.3; c.stroke(); }
    if (hash(i + 5, j + 900) > .86 && i > 1) moita(c, mx[0], mx[1], 13, corParede(m, 'folha'), i * 7 + j, 5);
    if (setorDe(grampo(m, 0, 999)) === 6 && q > .35) { poli(c, [a, b, [lerp(b[0], d[0], .1), b[1] + 9], [lerp(a[0], b[0], .6), lerp(a[1], b[1], .6) + 5], [lerp(a[0], b[0], .3), lerp(a[1], b[1], .3) + 13], [a[0], a[1] + 6]]); c.fillStyle = alfa('#f2fdff', .75); c.fill(); }
  }
  const g = c.createLinearGradient(80, 0, 250, 0), ss = corParede(-(y0 + 140) / 14, 'som'); g.addColorStop(0, alfa(ss, .45)); g.addColorStop(1, alfa(ss, 0)); c.fillStyle = g; c.fillRect(0, y0, W, ALT_PEDACO);
  const g2 = c.createLinearGradient(300, 0, 400, 0); g2.addColorStop(0, alfa(ss, 0)); g2.addColorStop(1, alfa(ss, .3)); c.fillStyle = g2; c.fillRect(0, y0, W, ALT_PEDACO);
  c.restore();
  poli(c, borda, false); c.strokeStyle = mistura(ss, '#1b0f1c', .4); c.lineWidth = 3.4; c.stroke();
  poli(c, borda.map(([x, y]) => [x + 4, y]), false); c.strokeStyle = alfa(corParede(-(y0 + 140) / 14, 'luz'), .8); c.lineWidth = 3; c.stroke();
  c.save(); c.translate(0, y0); guache(c, W, ALT_PEDACO, .6); c.restore();
  for (let k = Math.floor(y0 / 90) - 1; k <= y1 / 90 + 1; k++) if (hash(k, 4242) > .5) { const y = k * 90 + 40; if (y > TOPO + 60) moita(c, bordaX(y) + 3, y, 17 + hash(k, 7) * 9, corParede(-y / 14, 'folha'), k, 6); }
  return cv;
}

// ---- Agarras ---- (sprite com a borda em y = 60 e o centro em x = larg/2)
const SP = { topo: 60, alt: 150, lado: 26 };
function agarra(h, s) {
  const L = h.w + SP.lado * 2, [cv, c] = tela(L, SP.alt, s), r = semente(h.id * 97 + 11), i = setorDe(h.m), w = h.w; c.translate(L / 2, SP.topo);
  const n = Math.max(5, Math.round(w / 14)), verde = h.tipo === 'verde';
  if (h.tipo !== 'vermelha') {
    const cor = verde ? mistura(PAL[i].rocha, '#8a6238', .45) : '#eba62c', luz = verde ? mistura(cor, '#f4d9a0', .4) : '#ffd766', som = verde ? mistura(cor, '#26120f', .5) : '#a5611a';
    const baixo = []; for (let k = 0; k <= n; k++) { const u = k / n; baixo.push([w / 2 - u * w + (r() - .5) * 6, 7 + Math.sin(u * Math.PI) ** .6 * (verde ? 32 : 27) * (.65 + r() * .5)]); }
    const forma = [[-w / 2, -3], [-w * .3, -6], [w * .1, -4], [w * .38, -7], [w / 2, -2], ...baixo];
    poli(c, forma); pinta(c, vert(c, -6, 30, [luz, cor, som]), 0); c.save(); poli(c, forma); c.clip();
    for (let k = 1; k < n; k++) { const x = -w / 2 + k * w / n + (r() - .5) * 8; poli(c, [[x, -8], [x + 9, 9], [x + 2, 36], [x + 16, 36], [x + 14, 6]]); c.fillStyle = alfa(k % 2 ? som : luz, .32); c.fill(); }
    if (!verde) { poli(c, [[-w / 2, -9], [w / 2, -9], [w / 2, 3], [w * .2, 6], [-w * .1, 4], [-w * .3, 7], [-w / 2, 4]]); c.fillStyle = alfa('#ffe794', .75); c.fill(); }
    c.restore(); poli(c, forma); pinta(c, null, 3.2);
    if (!verde) { c.strokeStyle = '#5a2c10'; c.lineWidth = 2.2; for (const x of [-w * .26, w * .06, w * .32]) { c.beginPath(); c.moveTo(x, -6); c.lineTo(x + 5, 3); c.lineTo(x - 3, 10); c.lineTo(x + 3, 20); c.moveTo(x - 3, 10); c.lineTo(x - 13, 14); c.stroke(); } for (let k = 0; k < 4; k++) { const x = (r() - .5) * w * .7, y = 36 + r() * 16, t = 2.5 + r() * 3; poli(c, [[x - t, y], [x, y - t], [x + t * 1.2, y], [x + t * .3, y + t]]); pinta(c, '#eba62c', 1.8); } }
  }
  if (verde) {
    const mus = '#7fc02f', cl = '#c6e94f', es = '#33651f';
    for (let k = 0; k < w / 13; k++) { const x = -w / 2 + 8 + r() * (w - 16), t = 14 + r() * 26; for (let q = 0; q < t / 6; q++) folhona(c, x + (q % 2 ? 2 : -2), 6 + q * 6, 8, Math.PI / 2 + (q % 2 ? .55 : -.55), q % 3 ? '#5a9a2a' : '#8cc63a', 1); }
    const f = [[-w / 2 - 6, 4]]; const m = Math.round(w / 8); for (let k = 0; k <= m; k++) f.push([-w / 2 - 3 + (w + 6) * k / m, -8 - r() * 4]); f.push([w / 2 + 6, 4]);
    const q = Math.round(w / 9); for (let k = 0; k <= q; k++) f.push([w / 2 + 4 - (w + 8) * k / q, k % 2 ? 7 + r() * 5 : 13 + r() * 13]);
    const p = f.slice(); c.beginPath(); c.moveTo((p[0][0] + p.at(-1)[0]) / 2, (p[0][1] + p.at(-1)[1]) / 2); p.forEach((a, k) => { const b = p[(k + 1) % p.length]; c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }); c.closePath();
    pinta(c, vert(c, -10, 20, [cl, mus, es]), 0); c.save(); c.clip(); for (let k = 0; k < w / 2.2; k++) { const x = (r() - .5) * w * 1.08, y = -9 + r() * 25; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - .5) * 4, y + 4 + r() * 5); c.strokeStyle = y < 1 ? alfa('#ecff8c', .7) : alfa('#28521a', .5); c.lineWidth = 1.8; c.stroke(); } c.restore(); pinta(c, null, 2.8, '#1d3312');
    moita(c, w * (.18 + r() * .2) * (r() < .5 ? -1 : 1), -7, 16 + r() * 7, '#5fa630', h.id, 6);
    if (i === 1 || i === 3) for (let k = 0; k < 4; k++) { const x = (r() - .5) * w * .8, y = 14 + r() * 14; elipse(c, x, y, 2, 3); pinta(c, '#dff6ff', 1, '#4a86a0'); }
    if (i === 6) for (let k = 0; k < 3; k++) { const x = -w * .32 + k * w * .32; elipse(c, x, -11, w * .11, 3.6); pinta(c, '#f7ffff', 1.3, '#8fc3d3'); }
  }
  if (h.tipo === 'vermelha') {
    // Um galho em arco com espinhos curvos e um ramo menor por trás
    const galho = (x0, y0, x1, y1, alt, gr, n, inv) => {
      const at = u => { const x = lerp(x0, x1, u), y = lerp(y0, y1, u) - Math.sin(u * Math.PI) * alt + Math.sin(u * 8) * 2.4; return [x, y]; }, p = []; for (let k = 0; k <= 22; k++) p.push(at(k / 22));
      for (let k = 0; k < n; k++) { const u = (k + .6) / n, [x, y] = at(u), [x2, y2] = at(u + .02), dir = Math.atan2(y2 - y, x2 - x), fora = k % 3 === 2 ? 1 : -1, a = dir + fora * 1.5, t = gr * (fora < 0 ? 2.5 : 1.7) + r() * 4, nx = Math.cos(dir) * gr * .62, ny = Math.sin(dir) * gr * .62, cx = x + Math.cos(a) * t * .55, cy = y + Math.sin(a) * t * .55, px = x + Math.cos(a + .38 * inv) * t, py = y + Math.sin(a + .38 * inv) * t; c.beginPath(); c.moveTo(x - nx, y - ny); c.quadraticCurveTo(cx - nx * .5, cy - ny * .5, px, py); c.quadraticCurveTo(cx + nx * .7, cy + ny * .7, x + nx, y + ny); c.closePath(); pinta(c, '#e2473c', 2.6, '#33070d'); }
      suave(c, p); c.strokeStyle = '#33070d'; c.lineWidth = gr + 5; c.stroke(); c.strokeStyle = '#a81d29'; c.lineWidth = gr; c.stroke(); c.save(); c.translate(-.4, -gr * .22); suave(c, p); c.strokeStyle = '#f26a55'; c.lineWidth = gr * .28; c.stroke(); c.restore(); };
    const z = r() < .5 ? -1 : 1; for (let k = 0; k < 5; k++) folhona(c, z * w * (.1 + k * .09), 20, 11, Math.PI * (.15 + .7 * r()), '#5f8a35', 1.2);
    galho(z * -w * .12, 24, z * (w / 2 + 6), 12, 6, 5, 5, z); galho(-w / 2 - 6, z > 0 ? 24 : 8, w / 2 + 6, z > 0 ? 4 : 24, 26, 8, 9, z);
  }
  c.setTransform(s, 0, 0, s, 0, 0); guache(c, L, SP.alt, .4);
  // Silhueta clara para o realce da borda
  const [br, b] = tela(L, SP.alt, s); b.drawImage(cv, 0, 0, L, SP.alt); b.globalCompositeOperation = 'source-in'; b.fillStyle = h.tipo === 'vermelha' ? '#ffb0a0' : '#fffbd0'; b.fillRect(0, 0, L, SP.alt);
  return { cv, br, L };
}

// ---- O macaco ----
// Coordenadas do corpo: (0,0) é o centro do tronco, y para baixo, olhando para a direita.
const PELO = '#bd7432', PELO2 = '#8c4d20', CREME = '#f7cf98', LENCO = '#d8282b', JEANS = '#3f6fa8';
function junta(ax, ay, bx, by, l1, l2, lado) { const dx = bx - ax, dy = by - ay, d = Math.min(Math.hypot(dx, dy), l1 + l2 - .01) || .01, a = Math.atan2(dy, dx), k = Math.acos(grampo((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)); return [ax + Math.cos(a + k * lado) * l1, ay + Math.sin(a + k * lado) * l1]; }
function membro(c, a, j, b, w, cor) { c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(j[0], j[1], b[0], b[1]); const m = [(a[0] + 2 * j[0] + b[0]) / 4, (a[1] + 2 * j[1] + b[1]) / 4]; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(lerp(m[0], j[0], .85), lerp(m[1], j[1], .85), b[0], b[1]); c.strokeStyle = OUT; c.lineWidth = w + 5; c.stroke(); c.strokeStyle = cor; c.lineWidth = w; c.stroke(); }
function mao(c, x, y, modo) {
  if (modo === 'aberta') { c.strokeStyle = OUT; c.lineWidth = 7.4; const d = [-1.1, -.45, .2, .95]; const f = () => { c.beginPath(); for (const a of d) { c.moveTo(x, y); c.lineTo(x + Math.sin(a) * 9.5, y - Math.cos(a) * 9.5); } c.stroke(); }; f(); elipse(c, x, y, 6.4, 6.4); pinta(c, CREME, 2.4); c.strokeStyle = CREME; c.lineWidth = 3.7; f(); return; }
  c.beginPath(); c.roundRect(x - 7.5, y - 6.5, 15, 13, 5.5); pinta(c, CREME, 2.5); c.beginPath(); for (const k of [-2.6, 1.8]) { c.moveTo(x + k, y - 5); c.lineTo(x + k, y + 1.5); } c.strokeStyle = OUT; c.lineWidth = 1.5; c.stroke();
}
function pe(c, x, y, a) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(-6, -6); c.quadraticCurveTo(6, -7, 13, -1); c.quadraticCurveTo(16, 5, 9, 5.5); c.lineTo(-4, 5.5); c.quadraticCurveTo(-9, 1, -6, -6); pinta(c, CREME, 2.5); c.restore(); }
function fita(c, x, y, ang, comp, t, larg) { // ponta do lenço ondulando
  const p = [], q = []; for (let k = 0; k <= 6; k++) { const u = k / 6, on = Math.sin(t * 7 - u * 4.5) * 5 * u, px = x + Math.cos(ang) * comp * u - Math.sin(ang) * on, py = y + Math.sin(ang) * comp * u + Math.cos(ang) * on, w = larg * (.45 + u * .65); p.push([px + Math.sin(ang) * w, py - Math.cos(ang) * w]); q.unshift([px - Math.sin(ang) * w, py + Math.cos(ang) * w]); }
  poli(c, [...p, ...q]); pinta(c, LENCO, 2.5); }
function macaco(c, p) {
  // p: braço {x,y}, mao, braco2, mao2, pe1, pe2, olhar{x,y}, boca, sobr, pisca, t, vento, caudaAng, lenco, encolhe
  const t = p.t || 0, ol = p.olhar || { x: .4, y: -.3 }; c.save(); c.lineJoin = c.lineCap = 'round';
  // cauda
  let h = (p.caudaAng ?? 2.7) + Math.sin(t * 1.9) * .09, x = -9, y = 15; const cd = [[x, y]]; for (let k = 0; k < 27; k++) { h += -.03 - (k / 27) ** 2 * .46 * (p.caudaSolta ? .45 : 1); if (k < 6) h += .06; x += Math.cos(h) * 4.4; y += Math.sin(h) * 4.4; cd.push([x, y]); }
  suave(c, cd); c.strokeStyle = OUT; c.lineWidth = 11.5; c.stroke(); c.strokeStyle = PELO2; c.lineWidth = 6.6; c.stroke();
  // pontas do lenço atrás
  if (p.lenco !== false) { const v = p.vento ?? 2.9; fita(c, -8, -19, v + .32, 25, t + .7, 5); fita(c, -8, -21, v, 34, t, 5.5); }
  const o2 = [-12, -10], o1 = [12, -11], q2 = [-7, 17], q1 = [8, 17];
  const b2 = p.braco2 || { x: -30, y: 18 }, d2 = Math.hypot(b2.x - o2[0], b2.y - o2[1]), B2 = d2 > 50 ? { x: o2[0] + (b2.x - o2[0]) * 50 / d2, y: o2[1] + (b2.y - o2[1]) * 50 / d2 } : b2;
  membro(c, o2, junta(...o2, B2.x, B2.y, 26, 26, p.cot2 || 1), [B2.x, B2.y], 9.5, PELO2); mao(c, B2.x, B2.y, p.mao2 || 'fechada');
  const perna = (q, f, cor, lado) => { const d = Math.hypot(f.x - q[0], f.y - q[1]), k = Math.min(1, 47 / d), F = [q[0] + (f.x - q[0]) * k, q[1] + (f.y - q[1]) * k], j = junta(...q, ...F, 24, 25, lado); membro(c, q, j, F, 10.5, cor); const u = .4, z = [lerp(q[0], j[0], .72), lerp(q[1], j[1], .72)]; pe(c, F[0], F[1], f.a || 0); c.beginPath(); c.moveTo(...q); c.lineTo(...z); c.strokeStyle = OUT; c.lineWidth = 20; c.lineCap = 'butt'; c.stroke(); c.lineCap = 'round'; c.beginPath(); c.moveTo(...q); c.lineTo(lerp(q[0], z[0], .9), lerp(q[1], z[1], .9)); c.lineCap = 'butt'; c.strokeStyle = cor === PELO ? JEANS : '#2f5684'; c.lineWidth = 15; c.stroke(); c.lineCap = 'round'; };
  perna(q2, p.pe2 || { x: -10, y: 60 }, PELO2, p.jo2 || -1);
  // tronco
  c.beginPath(); c.moveTo(-12, -21); c.bezierCurveTo(-21, -8, -20, 14, -15, 23); c.lineTo(15, 23); c.bezierCurveTo(21, 12, 20, -9, 12, -21); c.closePath(); pinta(c, PELO, 2.8);
  elipse(c, 4, -1, 10.5, 15); pinta(c, CREME);
  perna(q1, p.pe1 || { x: 12, y: 62 }, PELO, p.jo1 || -1);
  c.beginPath(); c.moveTo(-17, 9); c.quadraticCurveTo(0, 14, 17, 9); c.lineTo(17.5, 24); c.quadraticCurveTo(0, 30, -17, 24); c.closePath(); pinta(c, JEANS, 2.6); c.beginPath(); c.moveTo(-15, 13); c.quadraticCurveTo(0, 17.5, 15.5, 13); c.moveTo(3, 16); c.lineTo(3, 25); c.strokeStyle = '#a7c9ea'; c.lineWidth = 1.2; c.stroke();
  // cabeça
  c.save(); c.translate(-2 + ol.x * 2, -41 + (p.encolhe || 0)); c.rotate((p.cabeca || 0));
  for (const s of [-1, 1]) { const ex = s * 25 - ol.x * 3; elipse(c, ex, 1, 12, 13); pinta(c, PELO, 2.8); elipse(c, ex + s * .8, 2, 7.4, 8.4); pinta(c, '#f2a283'); }
  c.beginPath(); c.moveTo(-9, -21); c.quadraticCurveTo(-13, -30, -17, -30); c.quadraticCurveTo(-7, -35, -3, -26); c.quadraticCurveTo(-3, -36, 5, -39); c.quadraticCurveTo(4, -31, 7, -27); c.quadraticCurveTo(12, -32, 17, -31); c.quadraticCurveTo(12, -26, 12, -19); c.closePath(); pinta(c, PELO, 2.6);
  elipse(c, 0, 0, 24.5, 23); pinta(c, PELO, 2.8); c.beginPath(); c.moveTo(-9, -20.5); c.quadraticCurveTo(2, -26, 11, -19); c.lineTo(8, -15); c.lineTo(-7, -15); c.fillStyle = PELO; c.fill();
  c.save(); c.translate(ol.x * 3.4, ol.y * 2.4);
  c.beginPath(); c.ellipse(-8, -2, 10.5, 11.5, 0, 0, TAU); c.ellipse(9, -2, 10.5, 11.5, 0, 0, TAU); c.fillStyle = CREME; c.fill(); elipse(c, .5, 10, 16.5, 10.5); c.fill();
  for (const X of [-7.5, 8.5]) { if (p.pisca) { c.beginPath(); c.arc(X, -5, 5.4, .25, Math.PI - .25); c.strokeStyle = OUT; c.lineWidth = 2.4; c.stroke(); continue; } const g = p.boca === 'susto' ? 1.18 : 1; elipse(c, X, -3, 6 * g, 7.4 * g); pinta(c, '#fff', 1.7); const ix = X + ol.x * 2.3, iy = -3 + ol.y * 2.9; elipse(c, ix, iy, p.boca === 'susto' ? 2.4 : 3.7, p.boca === 'susto' ? 2.6 : 4.2); pinta(c, '#4a2412'); elipse(c, ix + 1.3, iy - 1.6, 1.2, 1.2); pinta(c, '#fff'); }
  const sb = p.sobr || 0; c.beginPath(); c.moveTo(-14, -14 - sb * 3); c.quadraticCurveTo(-8, -17 + (sb < 0 ? 2 : 0), -3, -13.5 - sb * 0 + (sb < 0 ? 3 : -1)); c.moveTo(4, -13.5 + (sb < 0 ? 3 : -1)); c.quadraticCurveTo(9, -17 + (sb < 0 ? 2 : 0), 15, -14 - sb * 3); c.strokeStyle = OUT; c.lineWidth = 2.8; c.stroke();
  elipse(c, -1.4, 6, 1.3, 1); pinta(c, OUT); elipse(c, 3, 6, 1.3, 1); pinta(c, OUT);
  if (p.boca === 'susto') { elipse(c, 1, 14.5, 5.8, 6.2); pinta(c, '#6d1a1c', 2); elipse(c, 1, 17.6, 3.4, 2.2); pinta(c, '#e8736b'); }
  else if (p.boca === 'aberta') { c.beginPath(); c.moveTo(-8, 10); c.quadraticCurveTo(1, 12, 10, 9.5); c.quadraticCurveTo(7, 20, 0, 19.5); c.quadraticCurveTo(-6, 18, -8, 10); pinta(c, '#6d1a1c', 1.9); elipse(c, 1.5, 17, 4, 2); pinta(c, '#e8736b'); }
  else { c.beginPath(); p.boca === 'reta' ? (c.moveTo(-5, 13), c.lineTo(7, 12.5)) : (c.moveTo(-8, 11), c.quadraticCurveTo(1, 17.5, 10, 10.5)); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke(); }
  c.restore(); c.restore();
  if (p.lenco !== false) { c.beginPath(); c.moveTo(-15, -23); c.quadraticCurveTo(0, -13, 15, -23); c.quadraticCurveTo(19, -16, 13, -11.5); c.quadraticCurveTo(0, -4, -14, -12); c.quadraticCurveTo(-19, -17, -15, -23); pinta(c, LENCO, 2.6); c.beginPath(); c.moveTo(-10, -15.5); c.quadraticCurveTo(0, -10.5, 10, -15.5); c.strokeStyle = '#ff7a67'; c.lineWidth = 1.7; c.stroke(); }
  // braço da frente por cima
  const b1 = p.braco || { x: 30, y: 16 }; membro(c, o1, junta(...o1, b1.x, b1.y, 32, 34, p.cot1 || 1), [b1.x, b1.y], 9.8, PELO); mao(c, b1.x, b1.y, p.mao || 'fechada');
  if (p.pano) { const { x, y } = b1; c.beginPath(); c.moveTo(x - 9, y - 7); c.quadraticCurveTo(x + 6, y - 11, x + 11, y - 2); c.quadraticCurveTo(x + 13, y + 14, x + 6 + Math.sin(t * 2) * 2, y + 21); c.quadraticCurveTo(x - 2, y + 11, x - 8, y + 18); c.quadraticCurveTo(x - 13, y + 4, x - 9, y - 7); pinta(c, LENCO, 2.5); }
  c.restore();
}
function pedraRedonda(c, x, y, r, cor, luz, som) { elipse(c, x, y, r, r * .93); pinta(c, vert(c, y - r, y + r, [luz, cor, som]), 3); c.save(); elipse(c, x, y, r, r * .93); c.clip(); c.strokeStyle = alfa(som, .75); c.lineWidth = 2; c.beginPath(); c.moveTo(x - r * .5, y - r); c.lineTo(x - r * .2, y - r * .2); c.lineTo(x - r * .6, y + r * .5); c.moveTo(x - r * .2, y - r * .2); c.lineTo(x + r * .45, y + r * .1); c.lineTo(x + r, y - r * .2); c.stroke(); elipse(c, x - r * .3, y - r * .55, r * .3, r * .16, -.4); c.fillStyle = alfa('#fff4d8', .4); c.fill(); c.restore(); }
