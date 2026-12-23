// Obstáculos das fases 2 a 7. Nenhum derruba até a fogueira: eles soltam a mão, com um pulinho que dá tempo de tocar e segurar de novo.
// Onde fica cada um: js/obstaculos.js. Tempos e forças: js/config.js.
const DICAS = { roldana: 'A roldana desce com o peso', seca: 'Pedra quente: não segure muito', molhada: 'Pedra molhada: a mão escorrega', jato: 'Olha o vapor: espere ele passar', martelo: 'Pule antes da martelada', caranguejo: 'Agarre longe do caranguejo', vento: 'Vento: a corda já mostra o desvio', gaviao: 'Gavião! Pule antes do mergulho', trilho: 'Trilho velho: quebra igual à amarela', maquina: 'A máquina do Encarregado acordou', solta: 'Toque para segurar de novo' };
function desenhaPeca(c, nome, x, y, e, a = 0) { // centro do quadro original em (x, y); e = unidades por pixel do original
  const [f, px, py, w, h, dx, dy, r] = PECAS[nome], im = imagem(`p/${f}.webp`); if (!pronta(im)) return;
  if (a) { c.save(); c.translate(x, y); c.rotate(a); c.drawImage(im, px, py, w, h, dx * e, dy * e, w / r * e, h / r * e); c.restore(); } else c.drawImage(im, px, py, w, h, x + dx * e, y + dy * e, w / r * e, h / r * e);
}
const FOLHAS_DA_FASE = [[], ['apoios', 'mecanismos'], ['apoios', 'mecanismos', 'bichos'], ['apoios', 'mecanismos', 'efeitos', 'bichos'], ['apoios', 'mecanismos', 'efeitos', 'bichos'], ['apoios', 'mecanismos', 'efeitos', 'bichos'], ['apoios', 'mecanismos', 'efeitos', 'bichos', 'encarregado']];
const cicloDe = (h, t, partes) => { const T = partes.reduce((a, b) => a + b), u = ((t + h.m * 1.7) % T + T) % T; let s = 0; for (let i = 0; i < partes.length; i++) { if (u < s + partes[i]) return [i, (u - s) / partes[i], u - s]; s += partes[i]; } return [0, 0, 0]; }; // [parte, 0 a 1, segundos]
// Vento da fase 5: aceleração para o lado, igual para o salto e para a corda da mira
const ventoEm = t => { const [a, b, d] = CFG.vento, T = a + b + d, n = Math.floor(t / T), u = t - n * T - a - b; return u < 0 ? 0 : (n % 2 ? -1 : 1) * CFG.ventoForca * Math.min(1, u / .5, (d - u) / .5); };
const Perigos = (() => {
  let J, bat = [], car = [], gav = null, gavVisto = [], ventoAntes = 0, ventava = false;
  const y0 = h => -h.m * CFG.pxPorMetro, nome = { molhada: h => h.w < 72 ? 'molhadinha' : 'molhada', seca: () => 'seca', martelo: () => FASE === 5 ? 'forja' : '', caranguejo: () => FASE === 5 ? 'forja' : '', roldana: () => 'suspensa' };
  function preparar() { // marca as pedras da fase
    const O = OBSTACULOS[FASE]; for (const h of AGARRAS) { h.ob = h.arte = ''; h.lado = 0; }
    for (const tipo of ['roldana', 'seca', 'molhada', 'jato', 'martelo', 'caranguejo']) for (const v of O[tipo] || []) { const h = AGARRAS.find(h => h.rota && h.m === (v[0] ?? v)); h.ob = tipo; h.lado = v[1] || 0; h.arte = nome[tipo]?.(h) || ''; }
    if (FASE === 6) for (const h of AGARRAS) if (h.tipo === 'amarela') h.arte = 'trilho';
    for (const f of FOLHAS_DA_FASE[FASE]) imagem(`p/${f}.webp`); zerar();
  }
  function zerar() {
    const O = OBSTACULOS[FASE]; gav = null; gavVisto = []; ventoAntes = 0;
    for (const h of AGARRAS) { h.y = y0(h); h.livre = 0; }
    bat = (O.morcego || []).map(m => { const h = AGARRAS.find(h => h.rota && h.m === m); return { x: h.x + (m % 2 ? 14 : -14), y: h.y + 24, vx: 0, est: 'dorme', t: 0, f: m % 2 ? -1 : 1 }; });
    car = (O.caranguejo || []).map(m => { const h = AGARRAS.find(h => h.rota && h.m === m); return { h, x: 0, f: 1, est: 'anda', t: 0 }; });
  }
  const ventando = () => FASE === 4 && -J.m.y / CFG.pxPorMetro > 88, vento = t => ventando() ? ventoEm(t) : 0, perto = y => y > J.camY - 60 && y < J.camY + J.H + 40;
  function solta(tipo, dir) { if (J.est !== 'preso') return false; J.derrubar(tipo, dir); return true; }
  function agarrou(h) { // a mão acabou de pegar esta pedra
    if (h.ob && h.ob !== 'jato') J.dica(h.ob); if (h.arte === 'trilho') J.dica('trilho');
    if (h.ob === 'molhada') J.efeito('respingo'); if (h.ob === 'seca') h.calor = 0;
    for (const k of car) if (k.h === h && k.est === 'anda') { if (Math.abs(h.x + k.x - J.m.x) < 25) { k.est = 'bravo'; k.t = 0; J.efeito('belisca'); solta('caranguejo', Math.sign(J.m.x - h.x - k.x) || 1); } else { k.est = 'virado'; k.t = 0; J.efeito('mola'); } }
  }
  function atualizar(dt) {
    const t = J.mundo, preso = J.est === 'preso', h = J.presa, m = J.m;
    for (const r of AGARRAS) if (r.ob === 'roldana') { const alvo = y0(r) + (r === h && preso ? CFG.roldanaDesce : 0); if (r.y === alvo) continue; const a = r.y; r.y += grampo(alvo - r.y, -45 * dt, CFG.roldanaVel * dt); if (r === h && preso) m.y = r.y; if (r === h && Math.floor(a / 8) !== Math.floor(r.y / 8)) J.efeito('polia'); }
    if (preso && h) {
      if (h.ob === 'molhada' && !J.lenco('chuva')) { const k = J.tEst / CFG.tempoMolhada, lado = Math.sign(m.x - h.x) || 1; if (k > .3) m.x = pontoDaMao(h, m.x + lado * 11 * dt); if (k >= 1) { J.efeito('respingo'); solta('molhada', lado); } }
      if (h.ob === 'seca' && !J.lenco('cachoeira')) { h.calor = Math.min(1, J.tEst / CFG.tempoSeca); if (h.calor >= 1) { J.efeito('chia'); solta('seca', Math.sign(m.x - h.x) || 1); } }
    }
    for (const r of AGARRAS) { if (r.ob !== 'jato' && r.ob !== 'martelo' || !perto(r.y)) continue;
      const jato = r.ob === 'jato', [p, , s] = cicloDe(r, t, jato ? CFG.vapor : CFG.martelo), mudou = p !== r.parte; r.parte = p; const aqui = r === h && preso;
      // o mesmo sopro não derruba duas vezes (livre)
      if (jato) { if (mudou && p === 1) J.efeito('chia'); if (mudou && p === 2) J.efeito('vapor'); if (p === 1 && -r.y - -m.y < 260 && r.y < m.y) J.dica('jato'); if (p === 2 && aqui && s > .08 && t > r.livre && !J.lenco('cachoeira')) { r.livre = t + 1.4; solta('jato', -r.lado); } } 
      else if (mudou && p === 2) { J.efeito('martelada'); J.faisca(r.x + r.w * .26, r.y); if (aqui) solta('martelo', -1); } }
    for (const k of car) { k.t += dt; const lim = k.h.w / 2 - 16; k.lim = lim;
      if (k.est === 'anda') { const caca = preso && h === k.h; if (caca) k.f = Math.sign(m.x - h.x - k.x) || 1; k.x += k.f * (caca ? 30 : 20) * dt; if (Math.abs(k.x) > lim) { k.x = Math.sign(k.x) * lim; if (!caca) k.f = -k.f; } if (caca && Math.abs(h.x + k.x - m.x) < 20) { k.est = 'bravo'; k.t = 0; J.efeito('belisca'); solta('caranguejo', k.f); } }
      else if (k.est === 'virado' && k.t > 3.4 || k.est === 'bravo' && k.t > 2.6) { k.est = 'anda'; k.t = 0; } }
    for (const b of bat) { b.t += dt; const d = b.y - m.y;
      if (b.est === 'dorme') { if ((preso || J.est === 'ar') && d > -190 && d < 60) { b.est = 'acorda'; b.t = 0; } }
      else if (b.est === 'acorda') { if (b.t > .7) { b.est = 'voa'; b.t = 0; b.vx = (b.x > 235 ? -1 : 1) * 95; J.efeito('morcego'); } }
      else if (b.est !== 'foi') { b.x += b.vx * dt; b.y += (Math.cos(b.t * 5) * 60 - 26) * dt; if (b.x < -60 || b.x > 460) b.est = 'foi';
        if (b.est === 'voa' && Math.hypot(b.x - m.x, b.y - m.y - 34) < 34) { b.est = 'susto'; b.vx = (Math.sign(b.x - m.x) || 1) * 150; J.efeito('morcego'); J.esbarrao(J.est === 'ar' ? -Math.sign(b.vx) : 0); } } }
    // Gavião: plana, mira, mergulha onde o macaco estava e vai embora
    if (!gav) { const q = (OBSTACULOS[FASE].gaviao || []).find(q => !gavVisto.includes(q) && h && preso && h.m >= q && h.m < q + 90); if (q) { gavVisto.push(q); gav = { fase: 'plana', t: 0, f: q / 10 % 2 ? 1 : -1, x: 0, y: 0 }; J.efeito('gaviao'); J.dica('gaviao'); } }
    else { const g = gav; g.t += dt; const lado = x => g.f > 0 ? x : 400 - x;
      if (g.fase === 'plana') { const k = g.t / 1.9; g.x = lado(-90 + 580 * k); g.y = J.camY + 105 + Math.sin(k * 3) * 34; if (k >= 1) { g.fase = 'mira'; g.t = 0; g.f = -g.f; } }
      else if (g.fase === 'mira') { const k = Math.min(1, g.t / .7), s = k * (2 - k); g.x = lado(lerp(-80, 58, s)); g.y = lerp(J.camY + 100, m.y - 175, s) + Math.sin(g.t * 9) * 4; if (g.t > 1.5) { g.fase = 'mergulha'; g.t = 0; const X = m.x, Y = m.y + 36, T = .72; g.vx = (X - g.x) / T; g.vy = (Y - g.y) / T; J.efeito('gaviao'); } }
      else if (g.fase === 'mergulha') { g.x += g.vx * dt; g.y += g.vy * dt; if (g.t > .72) g.vy -= 900 * dt; if (Math.hypot(g.x - m.x, g.y - m.y - 36) < 34 && solta('gaviao', g.f)) { g.fase = 'tonto'; g.t = 0; g.vx = -g.f * 60; g.vy = -120; J.penas(g.x, g.y); } else if (g.x < -110 || g.x > 510 || g.t > 3) gav = null; }
      else { g.x += g.vx * dt; g.vy += 330 * dt; g.y += g.vy * dt; if (g.t > 2.6) gav = null; } }
    if (ventando()) { const [a, b, d] = CFG.vento, u = t % (a + b + d), sopra = u > a; if (sopra && !ventava) { J.efeito('vento'); J.dica('vento'); } ventava = sopra; ventoAntes += ((sopra ? 1 : 0) - ventoAntes) * Math.min(1, dt * 3); if (preso) J.empurra(-vento(t) * .06 * dt); } else { ventava = false; ventoAntes = 0; }
  }
  // ---- Desenho ----
  function atras(c, y1, y2) { // antes das pedras: roldanas, cabos e canos
    for (const h of AGARRAS) { if (h.y < y1 - 200 || h.y > y2 + 200) continue;
      if (h.ob === 'roldana') { const e = (h.w + 30) / 372, topo = h.y - (78 + 205) * e, Y = y0(h) - (78 + 205) * e - 34; c.lineCap = 'round'; for (const [cor, l] of [['#2a1626', 5.6], ['#c98a2c', 3.4]]) { c.beginPath(); c.moveTo(h.x, Y + 6); c.lineTo(h.x, topo + 4); c.strokeStyle = cor; c.lineWidth = l; c.stroke(); } c.setLineDash([2.5, 3.5]); c.strokeStyle = '#7c4a14'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(h.x, Y + 6); c.lineTo(h.x, topo); c.stroke(); c.setLineDash([]); desenhaPeca(c, 'roldana', h.x - 9, Y, .17); }
      if (h.ob === 'jato') { const x = h.lado > 0 ? 366 : 128, y = h.y + 36, treme = h.parte === 1 ? Math.sin(J.agora * 70) * 1.1 : 0; c.save(); c.translate(x + treme, y); c.scale(-h.lado, 1); desenhaPeca(c, 'cano', 0, -4, .2); c.restore(); } }
  }
  function sobre(c, h) { // em cima da pedra, atrás do macaco
    if (h.ob === 'martelo') { const [p, k, s] = cicloDe(h, J.mundo, CFG.martelo), e = Math.min(.2, h.w / 420), y = h.y - 198 * e + 2, treme = p === 1 ? Math.sin(J.agora * 60) * 1.4 : 0; if (p === 2) { desenhaPeca(c, 'martelo1', h.x + 48 * e, y, e); } else desenhaPeca(c, 'martelo0', h.x - 4 * e + treme, y, e, p === 1 ? -.05 * k : 0); if (p === 2 && s < .3) { c.globalAlpha = 1 - s / .3; desenhaPeca(c, 'batida', h.x + h.w * .28, y + 60 * e, .2); c.globalAlpha = 1; } }
    if (h.ob === 'molhada') for (let k = 0; k < 2; k++) { const q = (J.agora * .8 + k * .5 + h.m * .3) % 1, x = h.x + (k ? .24 : -.3) * h.w; elipse(c, x, h.y + 22 + q * q * 70, 1.7, 2.8); c.fillStyle = `rgba(190,225,245,${.85 * (1 - q)})`; c.fill(); }
    for (const k of car) if (k.h === h) { const i = k.est === 'virado' ? 5 : k.est === 'bravo' && k.t < 1.6 ? 4 : (J.agora * 7 | 0) % 4, e = .122; desenhaPeca(c, 'caranguejo' + i, h.x + k.x + (k.est === 'virado' ? Math.sin(J.agora * 30) * .8 : 0), h.y - (i === 5 ? 145 : i === 4 ? 132 : 128) * e + 2, e); }
    if (OBSTACULOS[FASE].placa === h.m && h.rota) desenhaPeca(c, 'aviso', h.x + h.w * .3, h.y - 196 * .13 + 1, .13);
  }
  function mao(c) { // calor na mão, por cima do macaco
    const h = J.presa; if (J.est !== 'preso' || !h || h.ob !== 'seca' || !(h.calor > .25) || J.lenco('cachoeira')) return; const k = h.calor, g = c.createRadialGradient(J.m.x, J.m.y, 2, J.m.x, J.m.y, 34); g.addColorStop(0, `rgba(255,90,20,${k * .6 * (.8 + .2 * Math.sin(J.agora * (8 + k * 20)))})`); g.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = g; c.fillRect(J.m.x - 34, J.m.y - 34, 68, 68);
    c.strokeStyle = `rgba(255,236,190,${k * .7})`; c.lineWidth = 2; for (let i = -1; i < 2; i++) { c.beginPath(); for (let q = 0; q < 6; q++) c.lineTo(J.m.x + i * 13 + Math.sin(J.agora * 6 + q + i) * 2.6, J.m.y - 12 - q * 5); c.stroke(); }
  }
  function frente(c, y1, y2) { // vapor e bichos, na frente do macaco
    for (const h of AGARRAS) if (h.ob === 'jato' && h.y > y1 - 100 && h.y < y2 + 60) { const [p, k] = cicloDe(h, J.mundo, CFG.vapor); if (!p) continue; const x = h.lado > 0 ? 366 - 36 : 128 + 36, longe = Math.max(90, h.lado > 0 ? x - h.x + h.w / 2 + 14 : h.x + h.w / 2 - x + 14), y = h.y + 36; c.save(); c.translate(x, y); c.scale(-h.lado, 1);
      if (p === 1) { const e = .1 + k * .1; c.globalAlpha = .85; desenhaPeca(c, 'vapor0', 17 * e, 0, e); } else { const e = longe / 402 * (p === 2 ? Math.min(1, .35 + k * 4) : 1); c.globalAlpha = p === 2 ? .94 : .9 * (1 - k); desenhaPeca(c, p === 2 ? 'vapor1' : 'vapor2', 208 * e, -8 * e + (p === 2 ? Math.sin(J.agora * 34) * 1.3 : -k * 14), e); } c.restore(); }
    for (const b of bat) { if (b.est === 'foi' || b.y < y1 - 60 || b.y > y2 + 60) continue; c.save(); c.translate(b.x, b.y); if (b.est === 'dorme' || b.est === 'acorda') { c.rotate(b.est === 'acorda' ? Math.sin(b.t * 34) * .07 : Math.sin(J.agora * 1.4 + b.x) * .03); desenhaPeca(c, b.est === 'dorme' ? 'morcego0' : 'morcego1', b.f > 0 ? 17 * .16 : 0, 159 * .16, .16); } else { c.scale(Math.sign(b.vx) || 1, 1); desenhaPeca(c, b.est === 'susto' ? 'morcego5' : 'morcego' + [2, 3, 4, 3][(b.t * 13 | 0) % 4], 0, 0, .165); } c.restore(); }
    if (gav) { const g = gav, q = g.fase === 'tonto' ? 5 : g.fase === 'mergulha' ? (g.t > .85 ? [0, 1, 2, 1][(g.t * 10 | 0) % 4] : 4) : g.fase === 'plana' ? (g.t % 1.1 < .5 ? [0, 1, 2, 1][(g.t * 9 | 0) % 4] : 3) : [0, 1, 2, 1][(g.t * 9 | 0) % 4]; c.save(); c.translate(g.x, g.y); c.scale(g.f, 1); desenhaPeca(c, 'gaviao' + q, 0, 0, .27, g.fase === 'mergulha' && g.t < .85 ? .45 : g.fase === 'tonto' ? -g.t * 1.4 : 0); c.restore();
      if (g.fase === 'mira') { const X = J.m.x, Y = J.m.y + 36, r = 30 + 16 * Math.max(0, 1 - g.t / 1.2); c.setLineDash([7, 7]); c.lineDashOffset = -J.agora * 26; c.beginPath(); c.arc(X, Y, r, 0, TAU); c.strokeStyle = '#2a1626'; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#ffd24a'; c.lineWidth = 2.6; c.stroke(); c.setLineDash([]); } }
  }
  function ar(c, W, H) { // rajada de vento, na tela
    if (!ventando() || ventoAntes < .02) return; const [a, b, d] = CFG.vento, T = a + b + d, dir = Math.floor(J.mundo / T) % 2 ? -1 : 1, u = J.mundo % T - a, forte = u > b ? 1 : .45; c.save(); if (dir < 0) { c.translate(W, 0); c.scale(-1, 1); }
    for (let k = 0; k < (J.calmo ? 2 : 6); k++) { const v = hash(k, 7), x = ((u * (190 + v * 150) + k * 150) % 640) - 120, y = H * (.1 + .8 * hash(k, 9)) + Math.sin(J.agora * 1.5 + k) * 14; c.globalAlpha = ventoAntes * forte * (.5 + v * .4); desenhaPeca(c, 'rajada', x, y, .26 + v * .16); } c.restore();
  }
  function maquina(c, y, H, W, k) { // a caldeira do Encarregado, subindo na parede
    const f = J.calmo ? .3 : 1, t = J.agora, x = W / 2 + Math.sin(t * 13) * .8 * f, Y = y + (1 - k) * 330 + Math.abs(Math.sin(t * 3.2)) * 5 * f - 4, e = .28; desenhaPeca(c, 'encarregado', x, Y + 510 * e, e, Math.sin(t * 3.2) * .012 * f);
    const g = c.createRadialGradient(x, Y + 780 * e, 6, x, Y + 780 * e, 120); g.addColorStop(0, `rgba(255,150,40,${.34 + .12 * Math.sin(t * 11)})`); g.addColorStop(1, 'rgba(255,110,20,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(0, Y, W, 330); c.restore();
  }
  return { ligar(j) { J = j; }, preparar, zerar, agarrou, atualizar, vento, ventando, atras, sobre, mao, frente, ar, maquina, pronto: () => FOLHAS_DA_FASE[FASE].map(f => imagem(`p/${f}.webp`)), get _() { return { bat, car, gav }; } };
})();
