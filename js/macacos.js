// Os sete macacos: bonecos articulados feitos com as peças das pinturas (assets/m).
// Coordenadas do corpo: (0,0) é o centro do tronco, y para baixo, olhando para a direita.
// cab: escala e encaixe da cabeça
const JEITO = {
  tico: { cab: 1, cx: -5, cy: -19, braco: 26, mao: 24, perna: 19, cauda: 13, caudaL: 92, atras: 1 },
  dourado: { cab: .9, cx: -12, cy: -17, braco: 24, mao: 24, perna: 31, atras: 1, cauda: 20, caudaL: 80 },
  no: { cab: 1, cx: -9, cy: -19, braco: 17, mao: 17, perna: 29, atras: 1, cauda: 9, caudaL: 118 },
  soba: { cab: .88, cx: -13, cy: -19, braco: 32, mao: 32, perna: 37, atras: 1, cauda: 13, caudaL: 32 },
  prego: { cab: .95, cx: -10, cy: -18, braco: 21, mao: 21, perna: 31, atras: 1, cauda: 11, caudaL: 108 },
  cinza: { cab: .9, cx: -13, cy: -17, braco: 18, mao: 18, perna: 31, atras: 1, cauda: 11, caudaL: 108 },
  mandu: { cab: .86, cx: -11, cy: -14, braco: 26, mao: 26, perna: 35, atras: 1, cauda: 12, caudaL: 28 },
};
const ATLAS = {}, PXU = 3;
for (const n of [...MACACOS.map(m => m.id), 'comum']) { ATLAS[n] = imagem(`m/${n}.webp`); }
const naPeca = (id, k) => PECAS[id].p[k];
function peca(c, id, k, x, y, w, h) { const r = naPeca(id, k); c.drawImage(ATLAS[id], r[0], r[1], r[2], r[3], x, y, w ?? r[2] / PXU, h ?? r[3] / PXU); }
function tira(c, id, k, pts, larg, inv = 1) { // dobra uma tira pintada ao longo de uma curva
  const r = naPeca(id, k), n = pts.length - 1; let tot = 0; const d = [0]; for (let i = 0; i < n; i++) d.push(tot += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]));
  for (let i = 0; i < n; i++) { const [x, y] = pts[i], q = pts[i + 1], a = Math.atan2(q[1] - y, q[0] - x), l = d[i + 1] - d[i], s0 = d[i] / tot * r[2], sl = l / tot * r[2], da = i < n - 1 ? Math.abs(Math.atan2(Math.sin(Math.atan2(pts[i + 2][1] - q[1], pts[i + 2][0] - q[0]) - a), Math.cos(Math.atan2(pts[i + 2][1] - q[1], pts[i + 2][0] - q[0]) - a))) : 0, ex = i < n - 1 ? .8 + larg * .5 * da : 0, sx = Math.min(ex * sl / l, r[2] - s0 - sl); c.save(); c.translate(x, y); c.rotate(a); c.scale(1, inv); c.drawImage(ATLAS[id], r[0] + s0, r[1], sl + sx, r[3], 0, -larg / 2, l + sx * l / sl, larg); c.restore(); }
}
const curva = (a, j, b, n) => { const m = [lerp((a[0] + b[0]) / 2, j[0], 1.05), lerp((a[1] + b[1]) / 2, j[1], 1.05)], p = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; p.push([v * v * a[0] + 2 * u * v * m[0] + u * u * b[0], v * v * a[1] + 2 * u * v * m[1] + u * u * b[1]]); } return p; };
function macaco(c, p) {
  // p: braco {x,y}, braco2, pe1, pe2 {x,y,a}, olhar{x,y}, boca, pisca, t, vento, caudaAng, lenco, quem, roupa[]
  const id = p.quem || 'tico', J = JEITO[id], P = PECAS[id], t = p.t || 0, ol = p.olhar || { x: .4, y: -.3 }, R = p.roupa || [], tem = k => R.includes(k), tico = id === 'tico'; c.save(); c.lineJoin = c.lineCap = 'round';
  // cauda: enrola na ponta
  { let h = (p.caudaAng ?? 2.7) + Math.sin(t * 1.9) * .09, x = -8, y = 15; const n = 20, L = J.caudaL / n, cd = [[x, y]]; for (let k = 0; k < n; k++) { const u = k / n; h += (J.caudaL > 60 ? .05 - u ** 1.6 * .62 * (p.caudaSolta ? .4 : 1) : 0) + Math.sin(t * 1.9 - u * 3) * .012; x += Math.cos(h) * L; y += Math.sin(h) * L; cd.push([x, y]); } tira(c, id, 'cauda', cd, J.cauda); }
  if (tem('capa')) ROUPA_ATRAS.capa(c, p, t);
  if (p.lenco !== false) { const v = p.vento ?? 2.9, L = tico ? 46 : 54, n = 9, pt = []; let x = -8, y = -20, h = v + .1; for (let k = 0; k <= n; k++) { pt.push([x, y]); h = v + .1 + Math.sin(t * 6 - k * .75) * .1 * (1 + k * .22); x += Math.cos(h) * L / n; y += Math.sin(h) * L / n; } tico ? tira(c, 'tico', 'lenco', pt, 16, -1) : tira(c, 'comum', 'ponta', pt, 27, -1); }
  const o2 = [-11, -9], o1 = [12, -11], q2 = [-7, 14], q1 = [8, 14];
  const prende = (o, b, m) => { const d = Math.hypot(b.x - o[0], b.y - o[1]); return d > m ? [o[0] + (b.x - o[0]) * m / d, o[1] + (b.y - o[1]) * m / d] : [b.x, b.y]; };
  const b2 = prende(o2, p.braco2 || { x: -30, y: 18 }, 54), j2 = junta(...o2, ...b2, 27, 28, p.cot2 || 1);
  c.save(); tira(c, id, 'braco', curva(o2, j2, b2, 7), J.mao * .92, -1); if (tem('munhequeira')) munheca(c, j2, b2); c.restore();
  const perna = (q, f, lado) => { const F = prende(q, f, 49), j = junta(...q, ...F, 25, 25, lado); tira(c, id, 'perna', curva(q, j, F, 8), J.perna * .92, tico ? -1 : 1); if (tem('caneleiras')) caneleira(c, j, F); };
  perna(q2, p.pe2 || { x: -10, y: 60 }, p.jo2 || -1);
  perna(q1, p.pe1 || { x: 12, y: 62 }, p.jo1 || -1);
  { const r = naPeca(id, 'tronco'); let w = r[2] / PXU, h = r[3] / PXU; if (tico) { w *= 1.02; h *= 1.02; } peca(c, id, 'tronco', -w / 2 + (tico ? 2 : 0), 29 - h, w, h); }
  vestirTronco(c, R, p, t);
  const braco = () => { const b1 = [(p.braco || { x: 30, y: 16 }).x, (p.braco || { x: 30, y: 16 }).y], j1 = junta(...o1, ...b1, 34, 35, p.cot1 || 1), cv = curva(o1, j1, b1, 9); const [u, v] = cv.at(-2), a = Math.atan2(b1[1] - v, b1[0] - u), s = 5; cv.push([b1[0] + Math.cos(a) * s, b1[1] + Math.sin(a) * s]); tira(c, id, 'braco', cv, J.braco, 1); if (tem('munhequeira')) munheca(c, j1, b1); };
  if (J.atras) braco();
  if (p.lenco !== false && !tico) { c.save(); tira(c, 'comum', 'faixa', [[-19, -25], [-13, -17], [-4, -13], [6, -13], [14, -17], [19, -24]], 12, -1); c.restore(); }
  // cabeça
  const cara = tico ? p.boca === 'susto' ? 'susto' : p.boca === 'aberta' ? 'feliz' : 'cab' : 'cab', r = naPeca(id, cara), k = J.cab * (cara === 'cab' ? 1 : 1.02), w = r[2] / PXU * k, h = r[3] / PXU * k, pes = cara === 'susto' ? [.5, .97] : cara === 'feliz' ? [.62, .97] : P.pes;
  c.save(); c.translate(J.cx + ol.x * 1.5 + 2, J.cy + (p.encolhe || 0)); c.rotate((p.cabeca || 0) + (ol.y + .5) * .11);
  peca(c, id, cara, -w * pes[0], -h * pes[1], w, h);
  if (p.pisca && cara === 'cab') for (const [x, y, q] of P.olhos) { const X = (x - pes[0]) * w, Y = (y - pes[1]) * h, z = q * w * 1.25; elipse(c, X, Y, z, z * (tico ? 1.25 : .8)); c.fillStyle = `rgb(${P.palp})`; c.fill(); c.beginPath(); c.moveTo(X - z, Y + z * .2); c.quadraticCurveTo(X, Y + z * .8, X + z, Y + z * .15); c.strokeStyle = OUT; c.lineWidth = 1.5; c.stroke(); }
  vestirCabeca(c, R, J, P, w, h, pes, id, cara); c.restore();
  if (!J.atras) braco();
  if (p.pano) { const { x, y } = p.braco; c.beginPath(); c.moveTo(x - 9, y - 7); c.quadraticCurveTo(x + 6, y - 11, x + 11, y - 2); c.quadraticCurveTo(x + 13, y + 14, x + 6 + Math.sin(t * 2) * 2, y + 21); c.quadraticCurveTo(x - 2, y + 11, x - 8, y + 18); c.quadraticCurveTo(x - 13, y + 4, x - 9, y - 7); pinta(c, '#c9252a', 2); }
  c.restore();
}
