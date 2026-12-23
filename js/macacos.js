// Os seis macacos: a pintura inteira, em 18 quadros (0-7 parado, 8-10 agachando, 11-13 subindo, 14-17 caindo).
// (0,0) é o ponto onde o macaco pisa. assets/m/<id>.webp é o do jogo; <id>-g.webp, o de perto (6 quadros parado); -l é o lenço.
const CEL = 356, CELG = 560, ESC_M = .4, ATLAS = {}, PERTO = {}, LENCO = {}, VIRADO = { marreta: 1 };
const atlasDe = (id, g) => (g ? PERTO : ATLAS)[id] ||= imagem(`m/${id}${g ? '-g' : ''}.webp`), mascara = (id, g) => imagem(`m/${id}${g ? '-g' : ''}-l.webp`);
const prontoMacaco = id => pronta(atlasDe(id)) && pronta(mascara(id));
function pintado(id, g, cor) { // troca só a cor do lenço
  const im = atlasDe(id, g); if (!pronta(im)) return null; if (!cor) return im; const k = id + (g ? 'g' : ''), v = LENCO[k]; if (v && v.cor === cor) return v.cv; const ms = mascara(id, g); if (!pronta(ms)) return im;
  const W = im.naturalWidth, H = im.naturalHeight, [l, x] = tela(W, H, 1), so = () => { x.globalCompositeOperation = 'destination-in'; x.drawImage(ms, 0, 0, W, H); }; x.drawImage(im, 0, 0); so();
  x.globalCompositeOperation = 'color'; x.fillStyle = cor; x.fillRect(0, 0, W, H); const c3 = rgb(cor), lum = (c3[0] * .3 + c3[1] * .59 + c3[2] * .11) / 255; x.globalCompositeOperation = lum > .36 ? 'overlay' : 'multiply'; x.globalAlpha = Math.min(.9, Math.abs(lum - .36) * 1.9); x.fillRect(0, 0, W, H); if (lum > .55) { x.globalCompositeOperation = 'screen'; x.globalAlpha = (lum - .5) * .9; x.fillRect(0, 0, W, H); } x.globalAlpha = 1; so();
  const [cv, c] = tela(W, H, 1); c.drawImage(im, 0, 0); c.drawImage(l, 0, 0); LENCO[k] = { cor, cv }; return cv;
}
function macaco(c, id, q, cor, vulto) { // no tamanho do jogo: uns 104 de altura
  const im = pintado(id, 0, cor); if (!im) return; const t = CEL * ESC_M; c.drawImage(im, q % 6 * CEL, (q / 6 | 0) * CEL, CEL, CEL, -t * APOIO[id][0], -t * .86, t, t);
}
const VULTO = {};
function macacoPerto(c, id, t, alt, cor, vulto) { // alt = altura do macaco na tela; mistura os quadros para respirar macio
  let im = pintado(id, 1, cor); if (!im) return false;
  if (vulto) { if (!VULTO[id]) { const [v, z] = tela(CELG, CELG, 1); z.drawImage(im, 0, 0, CELG, CELG, 0, 0, CELG, CELG); z.globalCompositeOperation = 'source-atop'; z.fillStyle = 'rgba(34,22,48,.94)'; z.fillRect(0, 0, CELG, CELG); VULTO[id] = v; } im = VULTO[id]; t = 0; }
  const e = alt / 480, L = CELG * e, u = (t * 1.6 % 6 + 6) % 6, q = u | 0; c.drawImage(im, q % 3 * CELG, (q / 3 | 0) * CELG, CELG, CELG, -L * APOIO[id][1], -L * .9, L, L); return true;
}
const sombraPe = (c, l, a = .34) => { c.save(); c.scale(1, .2); const g = c.createRadialGradient(0, 0, 2, 0, 0, l); g.addColorStop(0, `rgba(24,12,30,${a})`); g.addColorStop(.6, `rgba(24,12,30,${a * .6})`); g.addColorStop(1, 'rgba(24,12,30,0)'); c.fillStyle = g; c.fillRect(-l, -l, 2 * l, 2 * l); c.restore(); };
