// Os seis macacos. Na escalada: 6 poses pintadas e intermediários, 41 quadros (js/quadros.js):
// 0-9 pendurado, 10-11 piscando, 12-16 carga, 17-21 salto, 22-25 alcance, 26-27 e 28-33 queda, 34-40 pegada e volta.
// (0,0) é o ponto da pedra, entre as duas mãos. assets/m/<id>.webp é a folha; <id>-g.webp, o macaco em pé (6 quadros); -l é o lenço.
const CELG = 560, ESC_M = .28, RES_M = .7, ATLAS = {}, PERTO = {}, LENCO = {}, VIRADO = { marreta: 1 };
const atlasDe = (id, g) => (g ? PERTO : ATLAS)[id] ||= imagem(`m/${id}${g ? '-g' : ''}.webp`), mascara = (id, g) => imagem(`m/${id}${g ? '-g' : ''}-l.webp`);
const prontoMacaco = id => pronta(atlasDe(id)) && pronta(mascara(id));
function pintado(id, g, cor) { // troca só a cor do lenço
  const im = atlasDe(id, g); if (!pronta(im)) return null; if (!cor) return im; const k = id + (g ? 'g' : ''), v = LENCO[k]; if (v && v.cor === cor) return v.cv; const ms = mascara(id, g); if (!pronta(ms)) return im;
  const W = im.naturalWidth, H = im.naturalHeight, [l, x] = tela(W, H, 1), so = () => { x.globalCompositeOperation = 'destination-in'; x.drawImage(ms, 0, 0, W, H); }; x.drawImage(im, 0, 0); so();
  x.globalCompositeOperation = 'color'; x.fillStyle = cor; x.fillRect(0, 0, W, H); const c3 = rgb(cor), lum = (c3[0] * .3 + c3[1] * .59 + c3[2] * .11) / 255; x.globalCompositeOperation = lum > .36 ? 'overlay' : 'multiply'; x.globalAlpha = Math.min(.9, Math.abs(lum - .36) * 1.9); x.fillRect(0, 0, W, H); if (lum > .55) { x.globalCompositeOperation = 'screen'; x.globalAlpha = (lum - .5) * .9; x.fillRect(0, 0, W, H); } x.globalAlpha = 1; so();
  const [cv, c] = tela(W, H, 1); c.drawImage(im, 0, 0); c.drawImage(l, 0, 0); LENCO[k] = { cor, cv }; return cv;
}
function macaco(c, id, q, cor) { // pendurado: uns 134 da mão ao pé
  const im = pintado(id, 0, cor); if (!im) return; const Q = QUADROS[id], [x, y, w, h, dx, dy] = Q.q[q], e = ESC_M / RES_M; c.drawImage(im, x, y, w, h, dx * e + Q.m * ESC_M, dy * e, w * e, h * e);
}
const peitoDe = (id, q) => { const Q = QUADROS[id]; return [(Q.p[q][0] + Q.m) * ESC_M, Q.p[q][1] * ESC_M]; };
// Escolhe o quadro pelo tempo: lista de [até quando, quadro]
const naLista = (l, t) => { for (const [f, q] of l) if (t < f) return q; return -1; };
const PEGA = [[.03, 34], [.07, 35], [.27, 36], [.33, 37], [.38, 38], [.43, 39], [.49, 40]], SOBE = [[.03, 17], [.055, 18], [.13, 19], [.17, 20], [.21, 21]], CAINDO = [[.05, 26], [.1, 27]];
const parado = t => { const q = (t * 9 | 0) % 10, volta = t * .9 | 0; return volta % 3 === 1 && q === 2 ? 10 : volta % 5 === 3 && q === 7 ? 11 : q; };
const VULTO = {};
function macacoPerto(c, id, t, alt, cor, vulto) { // alt = altura do macaco na tela; mistura os quadros para respirar macio
  let im = pintado(id, 1, cor); if (!im) return false;
  if (vulto) { if (!VULTO[id]) { const [v, z] = tela(CELG, CELG, 1); z.drawImage(im, 0, 0, CELG, CELG, 0, 0, CELG, CELG); z.globalCompositeOperation = 'source-atop'; z.fillStyle = 'rgba(34,22,48,.94)'; z.fillRect(0, 0, CELG, CELG); VULTO[id] = v; } im = VULTO[id]; t = 0; }
  const e = alt / 480, L = CELG * e, u = (t * 1.6 % 6 + 6) % 6, q = u | 0; c.drawImage(im, q % 3 * CELG, (q / 3 | 0) * CELG, CELG, CELG, -L * APOIO[id][1], -L * .9, L, L); return true;
}
const sombraPe = (c, l, a = .34) => { c.save(); c.scale(1, .2); const g = c.createRadialGradient(0, 0, 2, 0, 0, l); g.addColorStop(0, `rgba(24,12,30,${a})`); g.addColorStop(.6, `rgba(24,12,30,${a * .6})`); g.addColorStop(1, 'rgba(24,12,30,0)'); c.fillStyle = g; c.fillRect(-l, -l, 2 * l, 2 * l); c.restore(); };
