// Os seis macacos. Na escalada: 6 poses pintadas e intermediários, 41 quadros (js/quadros.js):
// 0-9 pendurado, 10-11 piscando, 12-16 carga, 17-21 salto, 22-25 alcance, 26-27 e 28-33 queda, 34-40 pegada e volta.
// (0,0) é o ponto da pedra, entre as duas mãos. assets/m/<id>.webp é a folha; <id>-g.webp, o macaco em pé (6 quadros); -l é o lenço.
const CELG = 560, ESC_M = .28, RES_M = .7, SUFIXO = ['', '-g', '-n'], LENCO = {}, VIRADO = { marreta: 1 };
const ALTURA_G = { garagista: 457, faisca: 448, gambiarra: 444, marreta: 458, ferrugem: 458, monge: 471 }; // do pé ao topo do cabelo em <id>-g.webp
const atlasDe = (id, g = 0) => imagem(`m/${id}${SUFIXO[g]}.webp`), mascara = (id, g = 0) => imagem(`m/${id}${SUFIXO[g]}-l.webp`); // g: 0 escalada, 1 de perto, 2 poses novas
const prontoMacaco = id => pronta(atlasDe(id)) && pronta(mascara(id));
function pintado(id, g, pano) { // a folha com o lenço em uso já pintado nela
  const im = atlasDe(id, g); if (!pronta(im)) return null; const k = id + g, v = LENCO[k]; if (v && v.pano === pano) return v.cv; const ms = mascara(id, g); if (!pronta(ms)) return im;
  const l = Lencos.tingir(im, ms, id, g, pano), [cv, c] = tela(im.naturalWidth, im.naturalHeight, 1); c.drawImage(im, 0, 0); c.drawImage(l, 0, 0); l.width = l.height = 0; LENCO[k] = { pano, cv }; return cv;
}
function macaco(c, id, q, pano) { // pendurado: uns 134 da mão ao pé
  const im = pintado(id, 0, pano); if (!im) return; const Q = QUADROS[id], [x, y, w, h, dx, dy] = Q.q[q], e = ESC_M / RES_M, X = dx * e + Q.m * ESC_M; c.drawImage(im, x, y, w, h, X, dy * e, w * e, h * e); Lencos.vivo(c, id, 0, q, X, dy * e, w * e, h * e, w, h, x, y, pano);
}
const temPose = id => !!POSES[id] && pronta(atlasDe(id, 2)) && pronta(mascara(id, 2));
function pose(c, id, i, e, pano) { // desenha com o ponto de apoio em (0,0); e = unidades por pixel do desenho original
  const P = POSES[id], [x, y, w, h, dx, dy, r] = P.q[i], [ax, ay] = P.a[i], im = pintado(id, 2, pano), R = [(dx - ax) * e, (dy - ay) * e, w / r * e, h / r * e]; if (im) { c.drawImage(im, x, y, w, h, ...R); Lencos.vivo(c, id, 2, i, ...R, w, h, x, y, pano); }
}
// O que ele faz ao lado do fogo: [até quando, pose], em ciclo; quem volta de uma queda sacode a poeira antes
const DESCANSO = [[7, MEDITA], [9, OLHA], [12.5, CUTUCA], [14, OLHA], [21, MEDITA], [22.5, OLHA], [28, RISCA], [29.5, OLHA]], DESCANSO_DE = { ferrugem: [[6, MEDITA], [7.5, OLHA], [14.5, CUTUCA], [16, OLHA], [21, MEDITA], [22.5, OLHA], [28, RISCA], [29.5, OLHA]], monge: [[7, MEDITA], [9, OLHA], [16, CUTUCA], [21, MEDITA], [22.5, OLHA], [29.5, MEDITA]] };
const poseDescanso = (id, t, caiu) => caiu && t < 4 ? t < 2.5 ? SACODE : ENCARA : naLista(DESCANSO_DE[id] || DESCANSO, Math.max(0, t - (caiu ? 4 : 0)) % 29.5);
const alturaPose = id => Math.max(...POSES[id].q.slice(MEDITA, CANSADO).map((q, i) => POSES[id].a[MEDITA + i][1] - q[5])); // do chão ao ponto mais alto, entre as poses da fogueira
function macacoDescansa(c, id, t, tEst, caiu, e, pano, parado) {
  if (Corpo.ok(id)) { // corpo em movimento: as molas emendam uma pose na outra
    const b = Corpo.boneco('fogo', id), i = poseDescanso(id, tEst, caiu), voa = id === 'monge' && i === CUTUCA ? Math.sin(t * 1.3) * 9 - 14 : 0; Gestos.descanso(b, id, i, t, parado); b.ate(t); b.voa = b.voa === undefined ? voa : b.voa + (voa - b.voa) * .06;
    c.save(); c.scale(e, e); c.translate(0, b.voa); b.lugar('fogo', 0, 0, 1); b.desenha(c, pano); c.restore(); return;
  }
  const TR = .16, i = poseDescanso(id, tEst, caiu), a = tEst > TR ? poseDescanso(id, tEst - TR, caiu) : i, f = parado ? .4 : 1, um = q => { c.save(); if (q === SACODE) c.translate(Math.sin(t * 26) * 1.2 * f, 0); if (q === CUTUCA) id === 'monge' ? c.translate(0, (Math.sin(t * 1.3) * 9 - 6) * e) : c.rotate(Math.sin(t * (id === 'ferrugem' ? 1.2 : 3.2)) * .012 * f); const s = Math.sin(t * 1.7) * .011 * f; c.scale(1 - s * .5, 1 + s); pose(c, id, q, e, pano); c.restore(); };
  if (a !== i) { let k = 0; for (let q = TR; q > 0; q -= .01) if (poseDescanso(id, tEst - q, caiu) === i) { k = q / TR; break; } um(a); c.globalAlpha *= k; um(i); } else um(i);
}
const peitoDe = (id, q) => { const Q = QUADROS[id]; return [(Q.p[q][0] + Q.m) * ESC_M, Q.p[q][1] * ESC_M]; };
// Escolhe o quadro pelo tempo: lista de [até quando, quadro]
const naLista = (l, t) => { for (const [f, q] of l) if (t < f) return q; return -1; };
const PEGA = [[.03, 34], [.07, 35], [.27, 36], [.33, 37], [.38, 38], [.43, 39], [.49, 40]], SOBE = [[.03, 17], [.055, 18], [.13, 19], [.17, 20], [.21, 21]], CAINDO = [[.05, 26], [.1, 27]];
const parado = t => { const q = (t * 9 | 0) % 10, volta = t * .9 | 0; return volta % 3 === 1 && q === 2 ? 10 : volta % 5 === 3 && q === 7 ? 11 : q; };
const VULTO = {};
function macacoPerto(c, id, t, alt, pano, vulto) { // alt = altura do macaco na tela; mistura os quadros para respirar macio
  let im = pintado(id, 1, pano); if (!im) return false;
  if (vulto) { if (!VULTO[id]) { const [v, z] = tela(CELG, CELG, 1); z.drawImage(im, 0, 0, CELG, CELG, 0, 0, CELG, CELG); z.globalCompositeOperation = 'source-atop'; z.fillStyle = 'rgba(34,22,48,.94)'; z.fillRect(0, 0, CELG, CELG); VULTO[id] = v; } im = VULTO[id]; t = 0; }
  const e = alt / 480, L = CELG * e, u = (t * 1.6 % 6 + 6) % 6, q = u | 0; const X = -L * APOIO[id][1], sx = q % 3 * CELG, sy = (q / 3 | 0) * CELG; c.drawImage(im, sx, sy, CELG, CELG, X, -L * .9, L, L); if (!vulto) Lencos.vivo(c, id, 1, q, X, -L * .9, L, L, CELG, CELG, sx, sy, pano); return true;
}
const sombraPe = (c, l, a = .34) => { c.save(); c.scale(1, .2); const g = c.createRadialGradient(0, 0, 2, 0, 0, l); g.addColorStop(0, `rgba(24,12,30,${a})`); g.addColorStop(.6, `rgba(24,12,30,${a * .6})`); g.addColorStop(1, 'rgba(24,12,30,0)'); c.fillStyle = g; c.fillRect(-l, -l, 2 * l, 2 * l); c.restore(); };
