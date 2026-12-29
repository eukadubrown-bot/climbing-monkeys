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
// Numa página isolada (origem 'null'), a placa de vídeo só aceita pintura pedida com crossOrigin; se o servidor recusar, pede do jeito comum
const imagem = src => PINT[src] ||= (() => { const i = new Image(); i.onload = () => aoCarregar(src);
  if (self.origin === 'null') { i.crossOrigin = 'anonymous'; i.onerror = () => { i.onerror = null; i.removeAttribute('crossorigin'); i.src = 'assets/' + src; }; }
  i.src = 'assets/' + src; return i; })();
const pronta = i => i.complete && i.naturalWidth > 0;
const FUNDOS = ['abcdefghij', 'babcaaccba', 'aacabbabcb', 'aababbabab', 'cababbabab', 'abbabbabaa', 'badbadbbdc'], fundo = (f, i) => imagem(i === 9 ? `f/c${f + 1}.webp` : `f/${f + 1}${FUNDOS[f][i]}.webp`); // o 10º estágio usa o panorama do cume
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
function cenario(i, H, s) { // a pintura fica à esquerda; a parede cobre o resto
  const W = 400, [cv, c] = tela(W, H, s), cume = i === 9, f = fundo(FASE, i), L = Math.max(190, H / 5);
  c.fillStyle = PAL[i].fora; c.fillRect(0, 0, W, H);
  if (cume) { if (pronta(f)) { const h = Math.max(870, H), w = 400 * h / 870; c.drawImage(f, (400 - w) / 2, (H - h) * .4, w, h); } else cv.falta = 1; } // panorama largo do cume
  else if (pronta(f)) { c.drawImage(f, 0, 0, L, H); c.save(); c.translate(2 * L, 0); c.scale(-1, 1); c.drawImage(f, 0, 0, L, H); c.restore(); c.save(); c.translate(2 * L, 0); c.drawImage(f, 0, 0, L, H); c.restore(); } else cv.falta = 1;
  if (LUZ[FASE]) { const [cor, a] = LUZ[FASE][i], g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, alfa(cor, a * .7)); g.addColorStop(.6, alfa(cor, a * .4)); g.addColorStop(1, alfa(cor, a * .8)); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  return cv;
}

// ---- Parede ----
const corParede = (m, k) => { m = grampo(m, 0, 999.9); const i = setorDe(m), j = Math.min(9, i + 1); return mistura(PAL[i][k], PAL[j][k], grampo((m % 100 - 64) / 36, 0, 1)); };
const ciclo = (v, n) => (v % n + n) % n;
function bordaX(y) { const u = ciclo(y, PAREDE_ALT) / 4, a = u | 0, n = BORDA.length; return lerp(BORDA[a % n], BORDA[(a + 1) % n], u - a); } // contorno esquerdo da parede pintada
const TOPO = -1000 * CFG.pxPorMetro, CHAO = 128;
const ALT_PEDACO = 280;
// Pinta com a luz do lugar sem apagar a pintura
function banho(c, w, h, rocha, luz, k = 1) { c.globalCompositeOperation = 'color'; c.globalAlpha = .5 * k; c.fillStyle = rocha; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = .55 * k; c.fillStyle = luz; c.fillRect(0, 0, w, h); c.globalAlpha = 1; }
// Engrenagens da oficina, encravadas na rocha: um lugar por trecho, longe das pedras
const COM_RODA = [[2, 5], [3, 8], [2, 5, 7], [0, 2, 4, 6, 8], [1, 4, 6, 8], [1, 3, 5, 6, 8], [0, 1, 3, 4, 6, 8]], LUGAR = [];
function rodas() {
  if (LUGAR[FASE]) return LUGAR[FASE]; const L = [];
  for (const e of COM_RODA[FASE]) { let bom = null; const k = (e + FASE) % 2, h = RODAS[k][3] * .47; for (let t = 0; t < 40; t++) { const y = -(e * 100 + 12 + t * 1.9) * CFG.pxPorMetro; let d = 200; for (const a of AGARRAS) if (a.x0 + a.w / 2 + a.amp > 300) d = Math.min(d, Math.max(y - h * .5 - a.y, a.y - y - h * .5)); if (!bom || d > bom.d) bom = { d, y, k, h }; } L.push(bom); }
  return LUGAR[FASE] = L;
}
function pedacoParede(n, s) { // pedaço n cobre y de n*ALT a (n+1)*ALT
  const W = 400, y0 = n * ALT_PEDACO, y1 = y0 + ALT_PEDACO, [cv, c] = tela(W, ALT_PEDACO, s), M = PAREDE_ALT / 2; if (y1 <= TOPO + 8) return null;
  const t = [imagem('parede1.webp'), imagem('parede2.webp')], r = imagem('rodas.webp'); if (!t.every(pronta) || !pronta(r)) { cv.falta = 1; c.fillStyle = corParede(-y0 / CFG.pxPorMetro, 'rocha'); c.fillRect(110, 0, 290, ALT_PEDACO); return cv; }
  const rocha = () => { for (let k = Math.floor(y0 / M); k * M < y1; k++) c.drawImage(t[ciclo(k, 2)], 60, k * M - y0, 340, M + .6); };
  rocha(); for (const q of rodas()) if (q.y + q.h > y0 && q.y - q.h < y1) { const [x, y, w, h] = RODAS[q.k]; c.drawImage(r, x, y, w, h, 400 - w * .47, q.y - q.h / 2 - y0, w * .47, q.h); }
  const deg = k => { const g = c.createLinearGradient(0, 0, 0, ALT_PEDACO); for (let i = 0; i <= 4; i++) g.addColorStop(i / 4, corParede(-(y0 + ALT_PEDACO * i / 4) / CFG.pxPorMetro, k)); return g; }; banho(c, W, ALT_PEDACO, deg('rocha'), deg('luz'));
  c.globalCompositeOperation = 'multiply'; const g = c.createLinearGradient(230, 0, 400, 0); g.addColorStop(0, 'rgba(60,40,70,0)'); g.addColorStop(1, 'rgba(60,40,70,.34)'); c.fillStyle = g; c.fillRect(0, 0, W, ALT_PEDACO);
  c.globalCompositeOperation = 'destination-in'; const [m, z] = tela(W, ALT_PEDACO, s); { const a = c; for (let k = Math.floor(y0 / M); k * M < y1; k++) z.drawImage(t[ciclo(k, 2)], 60, k * M - y0, 340, M + .6); if (y0 < TOPO + 8) z.clearRect(0, 0, W, TOPO + 8 - y0); a.drawImage(m, 0, 0, W, ALT_PEDACO); } c.globalCompositeOperation = 'source-over';
  return cv;
}

// ---- Agarras ---- (os pés pisam em y = 60; o centro fica em x = larg/2)
const SP = { topo: 60, alt: 170, lado: 34 }, VERDES = ['v1', 'v2', 'v4', 'v5', 'v6', 'v8'], AMARELAS = ['a0', 'a2', 'a3'];
function peca(c, nome, x, y, w, h) { const q = PEDRAS[nome]; c.drawImage(imagem('pedras.webp'), q[0], q[1], q[2], q[3], x, y, w, h ?? w * q[3] / q[2]); }
function agarraNova(h, s, ruim) { // apoios das fases novas: a borda de cima fica na linha da mão
  const nome = ruim ? 'trilho2' : h.arte; if (nome === 'suspensa') { const L = h.w + SP.lado * 2, [cv, c] = tela(L, SP.alt + 60, s), e = (h.w + 30) / 372; if (!pronta(imagem('p/mecanismos.webp'))) cv.falta = 1; desenhaPeca(c, nome, L / 2, SP.topo + 60 - 78 * e, e); return [cv, L, 60]; }
  const L = h.w + SP.lado * 2, [cv, c] = tela(L, SP.alt, s), linha = { molhada: -60, molhadinha: -68, seca: -52, forja: -88, trilho: -102, trilho2: -96 }[nome], kx = (h.w + 30) / (nome === 'molhadinha' ? 210 : 420), ky = Math.min(Math.sqrt(kx * .4), kx * 1.35);
  if (!pronta(imagem('p/apoios.webp'))) cv.falta = 1; c.save(); c.translate(L / 2, SP.topo); c.scale(kx, ky); desenhaPeca(c, nome, 0, -linha, 1); c.restore(); return [cv, L, 0];
}
function agarra(h, s, ruim) {
  if (h.arte) { const [cv, L, sobe] = agarraNova(h, s, ruim), [br, b] = tela(L, SP.alt + sobe, s); b.drawImage(cv, 0, 0, L, SP.alt + sobe); b.globalCompositeOperation = 'source-in'; b.fillStyle = '#fffbd0'; b.fillRect(0, 0, L, SP.alt + sobe); return { cv, br, L, sobe }; }
  const L = h.w + SP.lado * 2, [cv, c] = tela(L, SP.alt, s), r = semente(h.id * 97 + 11 + FASE * 31), i = setorDe(h.m), inv = r() < .5 ? -1 : 1;
  if (!pronta(imagem('pedras.webp'))) cv.falta = 1;
  else {
    const verm = h.tipo === 'vermelha', nome = verm ? (r() < .5 ? 'e0' : 'e1') : h.tipo === 'verde' ? VERDES[r() * 6 | 0] : AMARELAS[r() * 3 | 0], q = PEDRAS[nome], w = h.w + (verm ? 34 : 30), kx = w / q[2], ky = verm ? kx : Math.sqrt(kx * .4), [a, d] = tela(L, SP.alt, s); // largura pintada = largura que segura
    d.translate(L / 2, SP.topo); d.scale(inv, 1); peca(d, nome, -w / 2, verm ? -q[3] * ky / 2 : -q[4] * ky, w, q[3] * ky);
    if (!verm) { d.setTransform(s, 0, 0, s, 0, 0); d.globalCompositeOperation = 'source-atop'; if (h.tipo === 'verde') { d.globalAlpha = [.12, .1, .22, .2, .24, .28, .26][FASE]; d.fillStyle = PAL[i].folha; d.fillRect(0, 0, L, SP.alt); } d.globalAlpha = .1; d.fillStyle = PAL[i].fora; d.fillRect(0, 0, L, SP.alt); d.globalAlpha = 1; }
    const [so, z] = tela(L, SP.alt, s); z.drawImage(a, 0, 0, L, SP.alt); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#150a1c'; z.fillRect(0, 0, L, SP.alt); c.globalAlpha = .2; for (const [x, y] of [[4, 6], [6, 9], [8, 13]]) c.drawImage(so, x, y, L, SP.alt); c.globalAlpha = 1; c.drawImage(a, 0, 0, L, SP.alt);
  }
  // Silhueta clara para o realce da borda
  const [br, b] = tela(L, SP.alt, s); b.drawImage(cv, 0, 0, L, SP.alt); b.globalCompositeOperation = 'source-in'; b.fillStyle = h.tipo === 'vermelha' ? '#ffb0a0' : '#fffbd0'; b.fillRect(0, 0, L, SP.alt);
  return { cv, br, L, sobe: 0 };
}
