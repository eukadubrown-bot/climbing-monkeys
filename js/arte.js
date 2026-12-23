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
const PAL1 = [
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
// Fases 2 a 7: cores no começo, no meio e no fim; os dez estágios saem da mistura
const TONS = [null,
  [['#9a8f74', '#d8c79a', '#564a38', '#5da03a', '#a9cba0'], ['#a5835f', '#e3bd84', '#5b3f2a', '#6fa838', '#bcd3a6'], ['#a87a58', '#eeb878', '#5f3a28', '#8f9f3a', '#d5b487']],
  [['#b3753f', '#f0b468', '#5f3218', '#a8a03a', '#dba055'], ['#ab6034', '#f0a458', '#57280f', '#9d9436', '#d98a48'], ['#8a4a40', '#d98560', '#43202a', '#7d8a40', '#b46448']],
  [['#3f5a54', '#7aa08c', '#152a2c', '#3f8a55', '#16403f'], ['#43586a', '#7f9fae', '#17263a', '#3d8a68', '#1d3a50'], ['#566a72', '#98b0b2', '#223038', '#5a8a62', '#3a5560']],
  [['#7a5f56', '#b8937c', '#3a2a2c', '#b0762c', '#7d706c'], ['#5f6a78', '#9fadb8', '#2b323e', '#a87032', '#8a96a0'], ['#6d5560', '#b48a8a', '#33222e', '#b06428', '#8a7078']],
  [['#5a3436', '#a85a42', '#240e16', '#7d7a30', '#6a1f1a'], ['#64302c', '#c8633a', '#280c10', '#867a2c', '#8a2c1c'], ['#4a2a38', '#a04c48', '#1c0a18', '#706a34', '#521a22']],
  [['#4c4278', '#8a7cc0', '#1c1440', '#4f7d6a', '#251a50'], ['#474a80', '#8f98cc', '#191a40', '#52806c', '#2a2858'], ['#9a7690', '#f0b8a0', '#4a3052', '#7f9f3d', '#e0a090']]];
const palDaFase = f => f ? Array.from({ length: 10 }, (_, i) => { const u = i / 4.5, a = TONS[f][Math.min(1, u | 0)], b = TONS[f][Math.min(1, u | 0) + 1], k = u - Math.min(1, u | 0), [rocha, luz, som, folha, fora] = a.map((c, q) => mistura(c, b[q], k)); return { rocha, luz, som, folha, fora }; }) : PAL1;
let PAL = PAL1;

// ---- Pinturas ----
const PINT = {}; let aoCarregar = () => {};
const imagem = src => PINT[src] ||= (() => { const i = new Image(); i.onload = () => aoCarregar(src); i.src = 'assets/' + src; return i; })();
const pronta = i => i.complete && i.naturalWidth > 0;
const FUNDOS = ['abcdefghij', 'aaaaabbbbb', 'aaaaaabbbb', 'aaaaabbbbb', 'abbbbbabba', 'abbabbbbaa', 'aaaabbbbbc'], fundo = (f, i) => imagem(`f/${f + 1}${FUNDOS[f][i]}.webp`);
// Luz de cada estágio por cima da pintura: [cor, força]
const LUZ = [null, [['#ffffff', .16], ['#fff6d8', .1], ['#eaffc8', .1], ['#fff0c0', .12], ['#ffe9a8', .16], ['#fff0b0', .1], ['#ffffff', .12], ['#ffe08a', .16], ['#ffc878', .2], ['#ff9f58', .3]],
  [['#fff0b0', .18], ['#ffe08a', .12], ['#ffd070', .1], ['#ffb050', .14], ['#ff9f48', .16], ['#ff8a3a', .18], ['#ff9050', .1], ['#ff7a48', .16], ['#b85a78', .26], ['#5f3f78', .4]],
  [['#04141c', .3], ['#1c5a3a', .14], ['#0a2a30', .16], ['#2f6a4a', .16], ['#4a8a4a', .16], ['#c8e0d8', .14], ['#1c3a6a', .18], ['#101a30', .3], ['#1a3a30', .16], ['#8fa8b0', .3]],
  [['#c87a3a', .22], ['#8fa0b0', .16], ['#6f8290', .18], ['#a89a88', .12], ['#dfe8ee', .16], ['#4a5866', .22], ['#c88a4a', .18], ['#9fb0bc', .14], ['#6f8aa0', .2], ['#d0402a', .3]],
  [['#ff7a30', .12], ['#ffb04a', .12], ['#c03018', .14], ['#7a1a1a', .16], ['#ff8a3a', .12], ['#ff4a20', .18], ['#5a1420', .2], ['#a83a20', .12], ['#e02a1a', .18], ['#1a0410', .36]],
  [['#0a0424', .2], ['#2a1a6a', .12], ['#5a3a8a', .1], ['#1a1a5a', .16], ['#8fa8e0', .12], ['#c0a8ff', .16], ['#2a2a6a', .14], ['#5a4a80', .14], ['#ffd8c0', .2], ['#ffe0b0', .1]]];

// ---- Cenários ----
function nuvem(c, x, y, e, cor, luz, s) { // cúmulos em duas camadas
  const r = semente(s), b = []; for (let i = 0; i < 9; i++) { const k = i / 8; b.push([x + (k - .5) * 120 * e, y - Math.sin(k * Math.PI) * 24 * e * (.5 + r() * .8), (11 + Math.sin(k * Math.PI) * 17 * (.6 + r() * .6)) * e]); }
  for (const [dx, dy, k, cr] of [[0, 4, 1, cor], [-2 * e, -1, .88, mistura(cor, luz, .55)], [-4 * e, -5 * e, .62, luz]]) { c.beginPath(); for (const [a, d, q] of b) { c.moveTo(a + dx + q * k, d + dy); c.arc(a + dx, d + dy, q * k, 0, TAU); } c.fillStyle = cr; c.fill(); }
}
function folhona(c, x, y, t, a, cor, traco = 1.6) { // uma folha tropical
  c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(t * .3, -t * .26, t * .75, -t * .2, t, 0); c.bezierCurveTo(t * .75, t * .18, t * .3, t * .2, 0, 0); pinta(c, cor, traco, mistura(cor, '#0d1a18', .72));
  c.beginPath(); c.moveTo(t * .05, 0); c.lineTo(t * .9, 0); for (const k of [.3, .5, .7]) { c.moveTo(t * k, 0); c.lineTo(t * (k + .12), -t * .1); c.moveTo(t * k, 0); c.lineTo(t * (k + .12), t * .09); } c.strokeStyle = alfa('#f4f7b0', .4); c.lineWidth = traco * .75; c.stroke(); c.restore();
}
function moita(c, x, y, t, cor, s, n = 7) { const r = semente(s); for (let i = 0; i < n; i++) { const k = (i % 2 ? n - i : i) / (n - 1); folhona(c, x + (r() - .5) * 6, y, t * (.7 + r() * .4), -Math.PI * (.08 + .84 * k), mistura(cor, r() < .5 ? '#d5dc62' : '#14302b', r() * .35)); } }
function casinha(c, x, y, e, cor, telha) { c.save(); c.translate(x, y); c.scale(e, e); poli(c, [[-16, 0], [-16, -18], [16, -18], [16, 0]]); pinta(c, cor, 2); poli(c, [[-21, -16], [-9, -32], [13, -32], [21, -16]]); pinta(c, telha, 2); c.fillStyle = '#5b3a2a'; c.fillRect(-4, -12, 8, 12); c.fillStyle = '#ffe9a0'; c.fillRect(7, -13, 6, 6); c.fillRect(-13, -13, 6, 6); c.strokeStyle = '#5b3a2a'; c.lineWidth = 1; c.strokeRect(7, -13, 6, 6); c.strokeRect(-13, -13, 6, 6); c.restore(); }
function cenario(i, H, s) { // a pintura fica à esquerda; a parede cobre o resto
  const W = 400, [cv, c] = tela(W, H, s), f = fundo(FASE, i), L = Math.max(190, H / 5);
  c.fillStyle = PAL[i].fora; c.fillRect(0, 0, W, H);
  if (pronta(f) && i === 9 && (FASE === 0 || FASE === 6)) c.drawImage(f, 0, H * .47 - 950, 400, 2000); // o sol nasce atrás da pedra e só aparece inteiro no topo
  else if (pronta(f)) { c.drawImage(f, 0, 0, L, H); c.save(); c.translate(2 * L, 0); c.scale(-1, 1); c.drawImage(f, 0, 0, L, H); c.restore(); c.save(); c.translate(2 * L, 0); c.drawImage(f, 0, 0, L, H); c.restore(); } else cv.falta = 1;
  if (FASE === 1 && i > 0 && i < 9) { const r = semente(i * 5 + 1), y = H * (i < 5 ? .44 : .56); for (let k = 0; k < 5; k++) casinha(c, 14 + k * 27 + r() * 12, y + (k % 2) * 22 + r() * 16, .5 + r() * .28 + (k % 2) * .16, ['#fff3da', '#f7dcb0', '#fbe8cc'][k % 3], ['#c8603c', '#b8502f', '#d87848'][(k + i) % 3]); }
  if (LUZ[FASE]) { const [cor, a] = LUZ[FASE][i], g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, alfa(cor, a)); g.addColorStop(.6, alfa(cor, a * .7)); g.addColorStop(1, alfa(cor, a * 1.1)); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  return cv;
}

// ---- Parede ----
const corParede = (m, k) => { m = grampo(m, 0, 999.9); const i = setorDe(m), j = Math.min(9, i + 1); return mistura(PAL[i][k], PAL[j][k], grampo((m % 100 - 64) / 36, 0, 1)); };
function bordaX(y) { // contorno esquerdo da parede, contínuo
  const f = t => { const a = Math.floor(t), k = t - a, q = k * k * (3 - 2 * k); return lerp(hash(a, 991), hash(a + 1, 991), q); };
  return 98 + 56 * f(y / 330) + 17 * (f(y / 71 + 500) - .5) + 9 * (f(y / 19 + 900) - .5);
}
const TOPO = -1000 * CFG.pxPorMetro, CHAO = 128;
const ALT_PEDACO = 280;
function pedacoParede(n, s) { // pedaço n cobre y de n*ALT a (n+1)*ALT
  const W = 400, y0 = n * ALT_PEDACO, [cv, c] = tela(W, ALT_PEDACO, s); c.translate(0, -y0);
  const y1 = y0 + ALT_PEDACO, borda = []; for (let y = Math.max(y0 - 20, TOPO + 8); y <= y1 + 20; y += 7) borda.push([bordaX(y), y]);
  if (!borda.length) return null;
  const forma = [...borda, [W + 30, y1 + 20], [W + 30, borda[0][1]]];
  c.save(); poli(c, forma); c.clip(); const degrade = k => { const g = c.createLinearGradient(0, y0, 0, y1); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, corParede(-(y0 + ALT_PEDACO * i / 8) / CFG.pxPorMetro, k)); return g; }; c.fillStyle = degrade('rocha'); c.fillRect(0, y0, W, ALT_PEDACO);
  // A pedra vem da pintura (rocha.webp, emenda em cima e embaixo); a cor é da fase
  const tex = imagem('rocha.webp'), TW = 520, TH = 728; if (pronta(tex)) { c.save(); c.globalCompositeOperation = 'hard-light'; c.globalAlpha = .92; for (let y = Math.floor(y0 / TH) * TH; y < y1; y += TH) c.drawImage(tex, -60, y, TW, TH); c.restore(); } else cv.falta = 1;
  const CX = 74, CY = 58, pt = (i, j) => [i * CX + (hash(i, j) - .5) * 54 + j % 2 * 30, j * CY + (hash(i + 77, j) - .5) * 44 - i * 34];
  for (let i = 0; i < 7; i++) for (let j = Math.floor((y0 + i * 34) / CY) - 3; j < (y1 + i * 34) / CY + 3; j++) { // manchas largas de cor
    const a = pt(i, j), b = pt(i + 1, j), d = pt(i + 1, j + 1), e = pt(i, j + 1), m = -(a[1] + d[1]) / 2 / CFG.pxPorMetro, q = hash(i + 31, j + 5), mx = [lerp(a[0], d[0], .5), lerp(a[1], d[1], .5)], luz = corParede(m, 'luz'), est = setorDe(grampo(m, 0, 999));
    if (q > .62 || q < .3) { poli(c, [a, b, d, e]); c.fillStyle = alfa(q > .62 ? luz : corParede(m, 'som'), .16); c.fill(); }
    if (hash(i + 5, j + 900) > .86 && i > 1) moita(c, mx[0], mx[1], 13, corParede(m, 'folha'), i * 7 + j, 5);
    if (FASE === 0 && est === 6 && q > .35) { poli(c, [a, b, [lerp(b[0], d[0], .1), b[1] + 9], [lerp(a[0], b[0], .6), lerp(a[1], b[1], .6) + 5], [lerp(a[0], b[0], .3), lerp(a[1], b[1], .3) + 13], [a[0], a[1] + 6]]); c.fillStyle = alfa('#f2fdff', .75); c.fill(); }
    if (FASE === 5 && q > .74) { c.beginPath(); c.moveTo(...a); c.lineTo(lerp(a[0], mx[0], .5) + 6, lerp(a[1], mx[1], .5)); c.lineTo(...mx); c.lineTo(lerp(mx[0], d[0], .6) - 5, lerp(mx[1], d[1], .6)); for (const [cor, l] of [['rgba(255,90,20,.28)', 9], ['#ff7a24', 3.4], ['#ffe08a', 1.2]]) { c.strokeStyle = cor; c.lineWidth = l; c.stroke(); } }
    if (FASE === 6 && q > .84) { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(mx[0] + 7, mx[1] - 9); c.lineTo(mx[0] - 4, mx[1] + 8); c.lineTo(...d); for (const [cor, l] of [['rgba(150,140,255,.22)', 9], ['#0d0826', 4], ['#a9a0ff', 1]]) { c.strokeStyle = cor; c.lineWidth = l; c.stroke(); } }
    if (FASE === 3 && q > .8) { c.beginPath(); c.ellipse(mx[0], mx[1], 15, 7, -.5, 0, TAU); c.fillStyle = alfa('#4f9a5a', .34); c.fill(); }
  }
  CENAS_NA_PAREDE(c, y0, y1);
  const som = degrade('som'), [lado, z] = tela(W, ALT_PEDACO, .5); { const g = z.createLinearGradient(80, 0, 400, 0); for (const [p, a] of [[0, .45], [.53, 0], [.69, 0], [1, .3]]) g.addColorStop(p, `rgba(0,0,0,${a})`); z.fillStyle = g; z.fillRect(0, 0, W, ALT_PEDACO); z.globalCompositeOperation = 'source-in'; z.translate(0, -y0); z.fillStyle = som; z.fillRect(0, y0, W, ALT_PEDACO); } c.drawImage(lado, 0, y0, W, ALT_PEDACO);
  c.restore();
  poli(c, borda, false); c.strokeStyle = som; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = 'rgba(27,15,28,.4)'; c.stroke();
  poli(c, borda.map(([x, y]) => [x + 4, y]), false); c.globalAlpha = .8; c.strokeStyle = degrade('luz'); c.lineWidth = 3; c.stroke(); c.globalAlpha = 1;
  for (let k = Math.floor(y0 / 90) - 1; k <= y1 / 90 + 1; k++) if (hash(k, 4242) > .5) { const y = k * 90 + 40; if (y > TOPO + 60) moita(c, bordaX(y) + 3, y, 17 + hash(k, 7) * 9, corParede(-y / 14, 'folha'), k, 6); }
  return cv;
}

// ---- Agarras ---- (sprite com a borda em y = 60 e o centro em x = larg/2)
const SP = { topo: 60, alt: 150, lado: 26 };
// Recortes de pedras.webp: [x, y, largura, altura, linha onde a mão pega, avanço à esquerda, à direita]
const PEDRAS = {v0: [0, 0, 394, 244, 84], v1: [398, 0, 398, 196, 88], v2: [0, 248, 344, 228, 92], a0: [348, 248, 269, 73, 8], a1: [0, 480, 328, 103, 14], e0: [332, 480, 267, 202, 112], e1: [0, 686, 266, 200, 92], f0: [270, 686, 187, 192, 190]};
function agarra(h, s) {
  const L = h.w + SP.lado * 2, [cv, c] = tela(L, SP.alt, s), r = semente(h.id * 97 + 11 + FASE * 31), i = setorDe(h.m), w = h.w, tex = imagem('pedras.webp'); c.translate(L / 2, SP.topo);
  if (!pronta(tex)) cv.falta = 1;
  else if (h.tipo === 'vermelha') { const q = PEDRAS.e0, inv = r() < .5 ? -1 : 1, k = (w + 22) / q[2]; c.save(); c.scale(inv, 1); c.drawImage(tex, q[0], q[1], q[2], q[3], -(w + 22) / 2, 4 - q[4] * k * .92, w + 22, q[3] * k * .92); c.restore(); }
  else { // duas metades da pintura, cortadas na largura da pedra
    const verde = h.tipo === 'verde', q = PEDRAS[verde ? 'v' + (r() * 3 | 0) : 'a' + (r() < .4 ? 0 : 1)], inv = r() < .5 ? -1 : 1, e = verde ? .37 : .42, W2 = w + (verde ? 10 : 6), px = Math.min(q[2], W2 / e), ee = W2 / px, m = px / 2, f = 9 / ee;
    const pinte = (d) => { d.scale(inv, 1); d.drawImage(tex, q[0], q[1], m, q[3], -W2 / 2, -q[4] * ee, m * ee, q[3] * ee); d.globalCompositeOperation = 'destination-out'; const g = d.createLinearGradient(-9, 0, 0, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); d.fillStyle = g; d.fillRect(-9, -SP.topo, 10, SP.alt); d.globalCompositeOperation = 'destination-over'; d.drawImage(tex, q[0] + q[2] - m - f, q[1], m + f, q[3], -9, -q[4] * ee, (m + f) * ee, q[3] * ee); d.globalCompositeOperation = 'source-over'; };
    const [cv2, d] = tela(L, SP.alt, s); d.translate(L / 2, SP.topo); pinte(d); // sombra na parede
    c.save(); c.globalAlpha = .38; c.filter = 'none'; const [so, z] = tela(L, SP.alt, s); z.drawImage(cv2, 0, 0, L, SP.alt); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#150a18'; z.fillRect(0, 0, L, SP.alt); c.drawImage(so, -L / 2 + 5, -SP.topo + 7, L, SP.alt); c.restore();
    if (verde && FASE) { d.save(); d.setTransform(s, 0, 0, s, 0, 0); d.globalCompositeOperation = 'source-atop'; d.fillStyle = alfa(PAL[i].folha, [0, .1, .24, .2, .22, .24, .22][FASE]); d.fillRect(0, 0, L, SP.alt); d.restore(); }
    c.drawImage(cv2, -L / 2, -SP.topo, L, SP.alt);
    const pingo = (cor, borda, n, y0, a, b) => { for (let k = 0; k < n; k++) { elipse(c, (r() - .5) * w * .8, y0 + r() * 14, a, b); pinta(c, cor, 1, borda); } };
    if (verde) {
      if (FASE === 0 && (i === 1 || i === 3) || FASE === 4 && i < 9) pingo('#dff6ff', '#4a86a0', 4, 14, 1.8, 2.8);
      if (FASE === 0 && i === 6) for (let k = 0; k < 3; k++) { elipse(c, -w * .32 + k * w * .32, -3, w * .19, 3.6); pinta(c, '#f7ffff', 1.3, '#8fc3d3'); }
      if (FASE === 1) for (let k = 0; k < 3; k++) { const x = (r() - .5) * w * .8, y = 12 + r() * 10; elipse(c, x, y, 4, 4.2); pinta(c, r() < .5 ? '#ff7a3a' : '#e8402f', 1.4); elipse(c, x - 1.2, y - 1.4, 1, 1); pinta(c, '#ffe0b0'); }
      if (FASE === 2) for (let k = 0; k < w / 8; k++) { const x = (r() - .5) * w * .9; c.beginPath(); c.moveTo(x, 1); c.quadraticCurveTo(x + 2, -8, x + 6 * (r() - .3), -13 - r() * 5); c.strokeStyle = '#e8c04a'; c.lineWidth = 1.7; c.stroke(); }
      if (FASE === 3) for (let k = 0; k < 2; k++) { const x = (r() - .5) * w * .7; c.fillStyle = '#e9dcc0'; c.fillRect(x - 1.5, -9, 3, 9); c.beginPath(); c.ellipse(x, -9, 6, 4.5, 0, Math.PI, TAU); c.closePath(); pinta(c, '#5ad0b0', 1.4); }
      if (FASE === 4) for (let k = 0; k < 4; k++) { c.save(); c.translate((r() - .5) * w * .85, -2 + r() * 16); c.rotate(r() * 6); elipse(c, 0, 0, 5, 2.6); pinta(c, ['#d8702a', '#e8a03a', '#b8482a'][k % 3], 1.1); c.restore(); }
      if (FASE === 6) for (let k = 0; k < 2; k++) { const x = (r() - .5) * w * .7, t = 7 + r() * 6; poli(c, [[x - 3, 0], [x - 1, -t], [x + 3, -t * .6], [x + 4, 0]]); pinta(c, '#b8b0ff', 1.3); }
    }
  }
  c.setTransform(s, 0, 0, s, 0, 0);
  // Silhueta clara para o realce da borda
  const [br, b] = tela(L, SP.alt, s); b.drawImage(cv, 0, 0, L, SP.alt); b.globalCompositeOperation = 'source-in'; b.fillStyle = h.tipo === 'vermelha' ? '#ffb0a0' : '#fffbd0'; b.fillRect(0, 0, L, SP.alt);
  return { cv, br, L };
}

function junta(ax, ay, bx, by, l1, l2, lado) { const dx = bx - ax, dy = by - ay, d = Math.min(Math.hypot(dx, dy), l1 + l2 - .01) || .01, a = Math.atan2(dy, dx), k = Math.acos(grampo((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)); return [ax + Math.cos(a + k * lado) * l1, ay + Math.sin(a + k * lado) * l1]; }
function pedraRedonda(c, x, y, r, cor, luz, som) { elipse(c, x, y, r, r * .93); pinta(c, vert(c, y - r, y + r, [luz, cor, som]), 3); c.save(); elipse(c, x, y, r, r * .93); c.clip(); c.strokeStyle = alfa(som, .75); c.lineWidth = 2; c.beginPath(); c.moveTo(x - r * .5, y - r); c.lineTo(x - r * .2, y - r * .2); c.lineTo(x - r * .6, y + r * .5); c.moveTo(x - r * .2, y - r * .2); c.lineTo(x + r * .45, y + r * .1); c.lineTo(x + r, y - r * .2); c.stroke(); elipse(c, x - r * .3, y - r * .55, r * .3, r * .16, -.4); c.fillStyle = alfa('#fff4d8', .4); c.fill(); c.restore(); }
