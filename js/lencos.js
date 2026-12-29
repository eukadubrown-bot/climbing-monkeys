// O visual de cada lenço: cor e estampa pintadas no pano, brilho que se mexe, enfeites pendurados e partículas.
// Onde fica o pano em cada quadro: js/panos.js. No pano, u vai de 0 (nó no pescoço) a 100 (ponta) e v é a largura, com 0 no meio.
const Lencos = (() => {
  const { sin, cos, PI, hypot, atan2, max, min, random } = Math, rr = (a, b) => a + random() * (b - a), sorte = l => l[random() * l.length | 0];
  const linha = (x, pts, cor, l) => { poli(x, pts, false); x.strokeStyle = cor; x.lineWidth = l; x.stroke(); };
  const bola = (x, a, b, r, cor) => { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fillStyle = cor; x.fill(); };
  const RAIO = [[4, -15], [-7, 2], [0, 2], [-5, 16], [9, -3], [1, -3], [8, -15]], FEIRA = ['#ffc928', '#e8432e', '#fff4dc', '#1fa8a0', '#ee6fa6', '#f58220', '#5aa83a'];
  const brilho = (x, a, b, r, cor, k) => { const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, alfa(cor, k)); g.addColorStop(.4, alfa(cor, k * .4)); g.addColorStop(1, alfa(cor, 0)); x.fillStyle = g; x.fillRect(a - r, b - r, 2 * r, 2 * r); };
  function zigue(x0, y0, x1, y1, n, amp, r) { const p = [[x0, y0]], L = hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L; for (let i = 1; i < n; i++) { const d = (r() - .5) * 2 * amp; p.push([lerp(x0, x1, i / n) + nx * d, lerp(y0, y1, i / n) + ny * d]); } p.push([x1, y1]); return p; }
  function flor(x, a, b, r, cor, miolo) { for (let k = 0; k < 5; k++) bola(x, a + cos(k * TAU / 5) * r * .75, b + sin(k * TAU / 5) * r * .75, r * .6, cor); bola(x, a, b, r * .45, miolo); }
  // Rachaduras do carvão: sempre as mesmas, para o brilho cair em cima delas
  const FENDAS = (() => { const r = semente(41), l = []; for (let i = -6; i < 5; i++) { const u = 6 + i * 21; l.push(zigue(u + r() * 6, -46, u + 8 - r() * 16, 46, 9, 7, r)); if (i % 2) l.push(zigue(u, -10 + r() * 20, u + 15, 12 - r() * 24, 4, 4, r)); } return l; })();

  // cor: [sombra, luz] do pano; tecido: estampa fixa; vivo: o que se mexe dentro do pano; enfeite: o que sai dele; solta: partículas por segundo e como nascem
  const L = {
    origem: { // pano vermelho de sempre, remendado, com fios soltos
      tecido(x) { for (const [u, v, w, h, cor] of [[34, -20, 24, 26, '#8e1622'], [68, -2, 20, 22, '#e8663a']]) { x.save(); x.translate(u, v); x.rotate(.16); x.fillStyle = cor; x.globalAlpha = .8; x.fillRect(0, 0, w, h); x.globalAlpha = 1; x.setLineDash([4.5, 4]); x.strokeStyle = '#ffe6bd'; x.lineWidth = 2.4; x.strokeRect(0, 0, w, h); x.setLineDash([]); x.restore(); } },
      vivo(x, t) { x.fillStyle = 'rgba(255,225,190,.2)'; for (let k = 0; k < 2; k++) { const u = (t * 38 + k * 70) % 140 - 20; x.fillRect(u, -60, 13, 120); } },
      enfeite(x, P, t, z) { for (const [i, d] of [[4, 0], [4, 1], [3, 2]]) { const [a, , b] = P[i], s = sin(t * 3.4 + d * 2) * 8 * z; x.beginPath(); x.moveTo(a + d * 3 * z, b - 2 * z); x.quadraticCurveTo(a - 5 * z, b + 10 * z, a - 8 * z + s, b + (18 + d * 4) * z); x.strokeStyle = d === 1 ? '#ffb08a' : '#c9282a'; x.lineWidth = 3 * z; x.stroke(); } },
      taxa: 1.6, solta: p => ({ ...p, vx: rr(-22, 4), vy: rr(-8, 8), g: 6, vida: rr(.8, 1.5), r: rr(1.2, 2.4), cor: '#ffe9cf', tipo: 'po' }) },
    chuva: { cor: ['#0c1a30', '#5f9bcf'], // nuvem carregada, riscada de chuva, pingando
      tecido(x) { const r = semente(3); for (let i = 0; i < 60; i++) { const u = r() * 235 - 130, v = (r() - .5) * 84; linha(x, [[u, v], [u + 10, v + 5]], 'rgba(205,232,255,.5)', 2); } for (const [u, v] of [[30, -8], [56, 10], [78, -10]]) { x.save(); x.translate(u, v); x.rotate(-PI / 2); x.beginPath(); x.moveTo(0, -11); x.quadraticCurveTo(9, 2, 0, 8); x.quadraticCurveTo(-9, 2, 0, -11); x.fillStyle = '#e8f8ff'; x.fill(); x.restore(); } },
      vivo(x, t) { for (let i = 0; i < 12; i++) { const u = (hash(i, 1) * 110 + t * (34 + hash(i, 2) * 40)) % 115 - 8, v = (hash(i, 3) - .5) * 76; linha(x, [[u, v], [u + 12, v + 2]], 'rgba(235,250,255,.85)', 2.6); } for (let i = 0; i < 3; i++) { const q = (t * .8 + i / 3) % 1; elipse(x, 26 + i * 27, i * 13 - 13, 3 + q * 13, 2 + q * 9); x.strokeStyle = `rgba(240,252,255,${(1 - q) * .8})`; x.lineWidth = 2; x.stroke(); } },
      enfeite(x, P, t, z) { P.forEach(([a, , b], i) => { const q = (t * .75 + i * .37) % 1, r = (3 + q * 5) * z; x.beginPath(); x.moveTo(a, b - 2 * z); x.quadraticCurveTo(a + r * 1.3, b + r * 1.5, a, b + r * 2.1); x.quadraticCurveTo(a - r * 1.3, b + r * 1.5, a, b - 2 * z); pinta(x, '#9fd6f6', 1.4 * z, '#1f4a78'); bola(x, a - r * .25, b + r, r * .25, '#fff'); }); },
      taxa: 9, baixo: 1, solta: p => ({ ...p, vx: rr(-6, 6), vy: rr(10, 40), g: 420, vida: rr(.45, .8), r: rr(1, 1.7), cor: '#a9dcf8', tipo: 'gota' }) },
    musgo: { cor: ['#0e1c06', '#7fae38'], // tufos, florzinhas e cipós que balançam
      tecido(x) { const r = semente(8); for (let i = 0; i < 160; i++) bola(x, r() * 238 - 133, (r() - .5) * 90, 3 + r() * 6, ['rgba(38,70,20,.5)', 'rgba(170,214,84,.5)', 'rgba(96,142,42,.6)'][i % 3]); for (const [u, v] of [[24, 4], [50, -12], [70, 9], [90, -4]]) flor(x, u, v, 6, '#fff3d6', '#f2b51e'); },
      vivo(x, t) { for (let i = 0; i < 9; i++) { const k = max(0, sin(t * 1.3 + i * 2.1)); bola(x, 8 + i * 11, (hash(i, 7) - .5) * 60, 4 + k * 5, `rgba(214,255,130,${k * .38})`); } },
      enfeite(x, P, t, z) {
        P.forEach(([a, s, b], i) => { for (const d of [-6, 0, 6]) { x.beginPath(); x.moveTo(a + d * z, s + 3 * z); x.lineTo(a + (d * 1.5 + sin(t * 2 + i) * 1.5) * z, s - (d ? 6 : 9) * z); x.strokeStyle = d ? '#5f8f2c' : '#a5d14e'; x.lineWidth = 4 * z; x.stroke(); }
          if (!i) return; const n = 2 + i % 3; let px = a, py = b - 3 * z; for (let k = 1; k <= n; k++) { const nx = a + sin(t * 1.7 + i * 1.3 - k * .5) * k * 3.4 * z, ny = b + k * 10 * z; linha(x, [[px, py], [nx, ny]], '#38561a', 3.2 * z); for (const l of [-1, 1]) { elipse(x, nx + l * 5 * z, ny, 5.6 * z, 3 * z, l * .5); pinta(x, k % 2 ? '#86b83c' : '#b4dc5c', 1.2 * z, '#26400f'); } px = nx; py = ny; } if (i % 2 === 0) flor(x, px, py + 3 * z, 6 * z, '#fff3d6', '#f2b51e'); }); },
      taxa: 3.4, solta: p => random() < .55 ? { ...p, vx: rr(-24, 6), vy: rr(-8, 14), g: 20, vida: rr(1.3, 2.1), r: rr(2, 3.2), cor: sorte(['#8cc63a', '#5f9a35', '#b9dc62']), tipo: 'folha' } : { ...p, vx: rr(-10, 8), vy: rr(-16, -4), g: -3, vida: rr(1.2, 2.2), r: rr(1.1, 1.8), cor: '#e2ff8c', tipo: 'luz' } },
    feira: { cor: ['#4a2a22', '#fff6e2'], // retalhos de chita, bandeirinhas e lâmpadas de barraca
      tecido(x) { x.globalCompositeOperation = 'multiply'; for (let i = -10; i < 9; i++) { x.fillStyle = FEIRA[(i + 14) % 7]; x.fillRect(i * 13 - 8, -60, 13.4, 120); } x.globalCompositeOperation = 'source-over'; for (let i = -10; i < 9; i++) for (let k = -1; k < 2; k++) i % 2 ? flor(x, i * 13 - 1.5, k * 20 + 6, 5, '#fff6e2', '#e8432e') : bola(x, i * 13 - 1.5, k * 20 - 4, 2.6, i % 4 ? '#fff6e2' : '#7a2348'); },
      vivo(x, t) { const u = (t * 46) % 170 - 30; x.fillStyle = 'rgba(255,255,235,.34)'; x.beginPath(); x.moveTo(u, -60); x.lineTo(u + 14, -60); x.lineTo(u + 30, 60); x.lineTo(u + 16, 60); x.fill(); },
      enfeite(x, P, t, z) { P.forEach(([a, , b], i) => { x.save(); x.translate(a, b - 3 * z); x.rotate(sin(t * 3 + i * 1.1) * .28); poli(x, [[-8 * z, 0], [8 * z, 0], [8 * z, 22 * z], [0, 15 * z], [-8 * z, 22 * z]]); pinta(x, FEIRA[(i * 2 + 1) % 7], 1.8 * z); x.restore(); });
        P.forEach(([a, s], i) => { const on = .35 + .65 * max(0, sin(t * 4 + i * PI)); bola(x, a, s - 2 * z, 4.4 * z, mistura('#8a5a1e', '#fff0a0', on)); x.save(); x.globalCompositeOperation = 'lighter'; brilho(x, a, s - 2 * z, 17 * z, '#ffc93c', on * .6); x.restore(); }); },
      taxa: 4, solta: p => ({ ...p, vx: rr(-34, 14), vy: rr(-34, 4), g: 60, vida: rr(1, 1.7), r: rr(1.6, 2.6), cor: sorte(FEIRA), tipo: 'papel' }) },
    cachoeira: { cor: ['#04354f', '#4fc4d2'], // água correndo pelo pano e caindo da ponta
      tecido(x) { for (let i = -4; i < 5; i++) { x.beginPath(); x.moveTo(-130, i * 10); x.lineTo(-4, i * 10); x.bezierCurveTo(30, i * 10 + 9, 60, i * 10 - 9, 106, i * 10 + 3); x.strokeStyle = i % 2 ? 'rgba(235,255,255,.65)' : 'rgba(10,110,140,.5)'; x.lineWidth = i % 2 ? 2.6 : 4; x.stroke(); }
        x.save(); x.translate(60, 0); x.rotate(-PI / 2); elipse(x, 0, 0, 9, 12); x.fillStyle = '#101820'; x.fill(); elipse(x, 1, 1, 4.4, 7); x.fillStyle = '#4d7f8c'; x.fill(); x.restore(); // a orelha preta desenhada
        const r = semente(6); for (let i = 0; i < 26; i++) bola(x, 88 + r() * 18, (r() - .5) * 90, 2 + r() * 5, 'rgba(255,255,255,.85)'); },
      vivo(x, t) { x.lineWidth = 3; for (let i = 0; i < 15; i++) { const u = (hash(i, 4) * 130 + t * (70 + hash(i, 5) * 60)) % 140 - 22, v = (hash(i, 6) - .5) * 86; linha(x, [[u, v], [u + 9, v + 3 * sin(u * .08)], [u + 20, v + 3 * sin(u * .08 + 1)]], `rgba(255,255,255,${.5 + hash(i, 9) * .45})`, 1.6 + hash(i, 8) * 2.4); } },
      enfeite(x, P, t, z) { x.save(); const a0 = x.globalAlpha; for (const [i, l] of [[2, 20], [3, 34], [4, 46]]) { const [a, , b] = P[i], h = (l + sin(t * 5 + i) * 4) * z, w = 7 * z, g = x.createLinearGradient(0, b, 0, b + h); g.addColorStop(0, 'rgba(150,232,240,.95)'); g.addColorStop(1, 'rgba(230,255,255,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(a - w, b - 5 * z); x.quadraticCurveTo(a - w * 1.1, b + h * .5, a - w * .5 + sin(t * 7 + i) * 2 * z, b + h); x.lineTo(a + w * .5, b + h); x.quadraticCurveTo(a + w * 1.1, b + h * .5, a + w, b - 5 * z); x.fill(); for (let k = 0; k < 3; k++) { const q = (t * 1.9 + k / 3 + i * .2) % 1; x.globalAlpha = a0 * (1 - q); linha(x, [[a + (k - 1) * 4 * z, b + q * h * .8], [a + (k - 1) * 4 * z, b + q * h * .8 + 9 * z]], '#fff', 2.4 * z); } x.globalAlpha = a0; } x.restore(); },
      taxa: 11, baixo: 1, ponta: 1, solta: p => random() < .55 ? { ...p, vx: rr(-16, 16), vy: rr(20, 60), g: 340, vida: rr(.4, .7), r: rr(.9, 1.5), cor: '#d8fbff', tipo: 'gota' } : { ...p, vx: rr(-14, 8), vy: rr(-4, 16), g: 0, vida: rr(.7, 1.2), r: rr(2.4, 4.4), cor: '#e6ffff', tipo: 'vapor' } },
    trovao: { cor: ['#090718', '#4a4a92'], // nuvem de tempestade, com raio correndo no pano e faíscas
      tecido(x) { const r = semente(12); for (let i = 0; i < 48; i++) { x.beginPath(); x.arc(r() * 238 - 130, (r() - .5) * 84, 7 + r() * 9, PI * .9, PI * 2.1); x.strokeStyle = i % 2 ? 'rgba(170,175,240,.42)' : 'rgba(8,6,28,.5)'; x.lineWidth = 3; x.stroke(); } this.raio(x, '#ffe14a'); },
      raio(x, cor) { for (const [u, e] of [[30, 1], [66, 1.25]]) { x.save(); x.translate(u, 0); x.rotate(-PI / 2 + .3); x.scale(e, e); poli(x, RAIO); pinta(x, cor, 2, '#1a1238'); x.restore(); } },
      forca: (t, s) => max(s, hash(t * 1.4 | 0, 77) > .5 ? max(0, 1 - (t * 1.4 % 1) * 2.2) : 0), // descargas pequenas e, no surto, uma grande
      vivo(x, t, s, calmo) { const k = this.forca(t, s) * (calmo ? .4 : 1); x.fillStyle = `rgba(160,175,255,${k * .5})`; x.fillRect(-20, -70, 150, 140); if (k > .05) { const p = zigue(-4, 0, 106, 0, 10, 20, semente((t * 14 | 0) + 5)); linha(x, p, `rgba(140,160,255,${k * .8})`, 9); linha(x, p, `rgba(255,252,215,${k})`, 3.4); } },
      enfeite(x, P, t, z, s, calmo) {
        const k = this.forca(t, s) * (calmo ? .5 : 1), q = (t * (calmo ? 5 : 14) | 0), r = semente(q * 31 + 7), [ax, ay, ab] = P[4]; x.save(); x.globalCompositeOperation = 'lighter'; brilho(x, P[3][0], (P[3][1] + P[3][2]) / 2, (46 + k * 40) * z, '#7f8cff', .2 + k * .4);
        const arco = (p, f) => { linha(x, p, `rgba(120,140,255,${.55 * f})`, 9 * z); linha(x, p, `rgba(255,240,150,${.9 * f})`, 4.4 * z); linha(x, p, `rgba(255,255,255,${f})`, 1.8 * z); };
        const n = 1 + (k > .1) + (k > .5) * 2; for (let i = 0; i < n; i++) { const a = P[r() * 4 | 0], b = P[1 + (r() * 4 | 0)], cima = r() < .5; if (i || r() < .6) arco(zigue(a[0], a[cima ? 1 : 2], b[0], b[cima ? 1 : 2] + (cima ? -1 : 1) * r() * 16 * z, 6, 9 * z, r), i ? k : .6); }
        if (k > .25) { const L = (30 + r() * 34) * z, g = atan2((ay + ab) / 2 - P[0][1], ax - P[0][0]) + (r() - .5) * 1.5; arco(zigue(ax, (ay + ab) / 2, ax + cos(g) * L, (ay + ab) / 2 + sin(g) * L, 6, 8 * z, r), k); } x.restore(); },
      taxa: 7, solta: (p, s) => random() < .22 ? { ...p, vx: rr(-30, 10), vy: rr(-10, 40), g: 60, vida: rr(.3, .55), r: rr(2.2, 3.6), cor: '#ffe14a', tipo: 'raio' } : { ...p, vx: rr(-80, 50), vy: rr(-80, 40), g: 210, vida: rr(.25, .55), r: rr(1, 1.7), cor: sorte(['#fff3a0', '#ffe14a', '#b9c4ff']), tipo: 'faisca' } },
    carvao: { cor: ['#040305', '#3b3640'], // carvão rachado com brasa por dentro
      tecido(x) { const r = semente(23); for (let i = 0; i < 56; i++) { const u = r() * 238 - 130, v = (r() - .5) * 88, q = 5 + r() * 8; poli(x, [[u - q, v], [u, v - q * .7], [u + q, v - 2], [u + q * .3, v + q * .7]]); x.fillStyle = i % 2 ? 'rgba(0,0,0,.4)' : 'rgba(176,168,186,.26)'; x.fill(); } for (const p of FENDAS) { linha(x, p, '#5a1606', 4); linha(x, p, '#ff6a1c', 1.6); } },
      vivo(x, t) { x.globalCompositeOperation = 'lighter'; FENDAS.forEach((p, i) => { const k = .5 + .5 * sin(t * 2.2 + i * 1.7); linha(x, p, `rgba(255,70,10,${k * .4})`, 7); linha(x, p, `rgba(255,190,70,${k * .9})`, 2); }); const k = .45 + .25 * sin(t * 3); const g = x.createLinearGradient(74, 0, 104, 0); g.addColorStop(0, 'rgba(255,70,10,0)'); g.addColorStop(1, `rgba(255,120,30,${k})`); x.fillStyle = g; x.fillRect(74, -70, 40, 140); },
      enfeite(x, P, t, z) { x.save(); x.globalCompositeOperation = 'lighter'; P.forEach(([a, s, b], i) => { if (i < 2) return; const k = .5 + .5 * sin(t * 2.6 + i * 1.9); brilho(x, a, b, (15 + i * 5) * z, '#ff5a14', .25 + k * .35); bola(x, a, b - z, (2 + k * 2) * z, '#ffd27a'); }); x.restore(); },
      taxa: 7, solta: p => random() < .72 ? { ...p, vx: rr(-18, 8), vy: rr(-46, -16), g: -20, vida: rr(.7, 1.4), r: rr(1, 1.9), cor: sorte(['#ff8a2a', '#ffb44a', '#ff5a1a']), tipo: 'brasa' } : { ...p, vx: rr(-12, 4), vy: rr(-26, -12), g: -6, vida: rr(1, 1.6), r: rr(2.4, 4), cor: '#3a343c', tipo: 'vapor' } },
    alvorada: { cor: ['#5c3a4a', '#fffaf0'], // o céu clareando: sol no nó, noite estrelada na ponta
      tecido(x) { const g = x.createLinearGradient(0, 0, 100, 0); [[0, '#ffe04a'], [.24, '#ffa62e'], [.46, '#ff6a5a'], [.66, '#d8509a'], [.84, '#6a4ac0'], [1, '#262a78']].forEach(q => g.addColorStop(...q)); x.globalCompositeOperation = 'multiply'; x.fillStyle = g; x.fillRect(-160, -70, 300, 140); x.globalCompositeOperation = 'source-over'; for (let i = -3; i < 4; i++) linha(x, [[14, 0], [14 + cos(i * .32) * 44, sin(i * .32) * 44]], 'rgba(255,244,170,.45)', 5); bola(x, 12, 0, 11, '#fff6b8'); for (const [u, v, q] of [[78, -9, 2.6], [88, 8, 3], [95, -14, 2.2], [72, 13, 2], [98, 2, 2]]) estrela(x, u, v, q * 1.9, '#fff'); },
      vivo(x, t) { x.globalCompositeOperation = 'lighter'; const q = (t * .28) % 1, g = x.createLinearGradient(q * 150 - 45, 0, q * 150 + 5, 0); g.addColorStop(0, 'rgba(255,200,90,0)'); g.addColorStop(.6, `rgba(255,214,120,${.62 * (1 - q)})`); g.addColorStop(1, 'rgba(255,170,120,0)'); x.fillStyle = g; x.fillRect(-60, -70, 220, 140); [[78, -9], [88, 8], [95, -14], [72, 13]].forEach(([u, v], i) => estrela(x, u, v, 4 + 5 * max(0, sin(t * 2.4 + i * 1.7)), 'rgba(255,255,255,.95)')); },
      enfeite(x, P, t, z) { const [a, s, b] = P[1], y = (s + b) / 2, k = .5 + .5 * sin(t * 1.6); x.save(); x.globalCompositeOperation = 'lighter'; brilho(x, a, y, (62 + k * 12) * z, '#ffb03a', .26 + k * .12); x.translate(a, y); x.rotate(t * .22); for (let i = 0; i < 10; i++) { x.rotate(TAU / 10); const l = (40 + (i % 2) * 16 + k * 8) * z; poli(x, [[18 * z, -3.4 * z], [l, 0], [18 * z, 3.4 * z]]); x.fillStyle = `rgba(255,205,90,${.3 + k * .14})`; x.fill(); } x.restore(); },
      taxa: 4.5, solta: p => ({ ...p, vx: rr(-14, 10), vy: rr(-24, -6), g: -5, vida: rr(1, 1.9), r: rr(1.5, 2.8), cor: sorte(['#ffe58a', '#ffc04a', '#ffb0c8', '#fff6d0']), tipo: 'estrela' }) },
    estacao: { cor: ['#5e3204', '#f5bc1c'], // bandeira de sinal da estação: trilho e trenzinho no pano, sineta e vapor
      tecido(x, C) { x.fillStyle = '#c22a1c'; x.fillRect(88, -80, 60, 160); x.fillStyle = '#fff2d0'; x.fillRect(82, -80, 6, 160); for (let u = -124; u < 82; u += 9) { const [a, b, g] = C(u); x.save(); x.translate(a, b); x.rotate(g); x.fillStyle = '#5a3018'; x.fillRect(-2, -11, 4, 22); x.restore(); }
        for (const v of [-6.5, 6.5]) for (const [cor, l] of [['#2a1a14', 4.4], ['#f2f5f5', 1.9]]) { const p = []; for (let u = -126; u <= 82; u += 4) { const [a, b, g] = C(u); p.push([a - sin(g) * v, b + cos(g) * v]); } linha(x, p, cor, l); } },
      vivo(x, t, s, calmo, C) { const u = 104 - (t * (calmo ? 14 : 30)) % 150; for (const [d, cor, l] of [[0, '#8e1f24', 15], [18, '#1f5a5a', 13], [34, '#8e5a1f', 13]]) { const [a, b, g] = C(u + d); x.save(); x.translate(a, b); x.rotate(g); x.fillStyle = '#1c1216'; x.fillRect(-l / 2 - 1.5, -9.5, l + 3, 19); x.fillStyle = cor; x.fillRect(-l / 2, -8, l, 16); x.fillStyle = '#ffe08a'; x.fillRect(-l / 2 + 3, -4, 4, 8); x.restore(); } const [a, b] = C(u - 14); x.globalCompositeOperation = 'lighter'; brilho(x, a, b, 24, '#fff0a0', .8); },
      enfeite(x, P, t, z0, s) { const z = z0 * 1.25, [a, , b] = P[3], k = sin(t * (s > .1 ? 13 : 3)) * (s > .1 ? .5 : .2); x.save(); x.translate(a, b - 4 * z); x.rotate(k); linha(x, [[0, 0], [0, 8 * z]], '#3a2413', 3.4 * z); bola(x, -k * 9 * z, 27 * z, 4 * z, '#5a3410'); x.beginPath(); x.moveTo(-12 * z, 25 * z); x.bezierCurveTo(-7 * z, 20 * z, -9 * z, 7 * z, 0, 7 * z); x.bezierCurveTo(9 * z, 7 * z, 7 * z, 20 * z, 12 * z, 25 * z); x.closePath(); pinta(x, '#f0b83a', 2.2 * z); linha(x, [[-3.4 * z, 12 * z], [-4.4 * z, 20 * z]], '#fff0b0', 2.6 * z); x.restore(); },
      taxa: 5, ponta: 1, solta: p => ({ ...p, vx: rr(-26, -4), vy: rr(-30, -12), g: -8, vida: rr(.9, 1.6), r: rr(2.8, 5), cor: sorte(['#ffffff', '#f3ece2', '#dcd6d4']), tipo: 'vapor' }) },
  };
  function estrela(x, a, b, r, cor) { x.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .3 : r, g = i * PI / 4; x.lineTo(a + cos(g) * q, b + sin(g) * q); } x.closePath(); x.fillStyle = cor; x.fill(); }

  // ---- Pano parado: pinta a folha inteira uma vez só ----
  const noPano = (x, f) => { const d = hypot(f[6] - f[4], f[7] - f[5]) || 1; x.translate(f[4], f[5]); x.rotate(atan2(f[7] - f[5], f[6] - f[4])); if (f[6] < f[4]) x.scale(1, -1); x.scale(d / 100, d / 100); };
  const cantos = (id, g) => g === 0 && QUADROS[id] ? QUADROS[id].q : g === 1 ? Array.from({ length: 6 }, (_, i) => [i % 3 * CELG, (i / 3 | 0) * CELG, CELG, CELG]) : g === 2 ? POSES[id].q : null;
  function curva(f) { // o meio do pano, do nó à ponta, já nas medidas u e v: devolve [x, y, inclinação]
    const d = hypot(f[6] - f[4], f[7] - f[5]) || 1, ux = (f[6] - f[4]) / d, uy = (f[7] - f[5]) / d, e = f[6] < f[4] ? -1 : 1, p = [[0, 0]]; for (let i = 0; i < 5; i++) { const X = f[8 + i * 3] - f[4], Y = (f[9 + i * 3] + f[10 + i * 3]) / 2 - f[5]; p.push([(X * ux + Y * uy) * 100 / d, (-X * uy + Y * ux) * e * 60 / d]); } p.sort((a, b) => a[0] - b[0]);
    const y = u => { if (u <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (u <= p[i][0]) { const k = (u - p[i - 1][0]) / (p[i][0] - p[i - 1][0] || 1); return lerp(p[i - 1][1], p[i][1], k * k * (3 - 2 * k)); } return p.at(-1)[1]; }; return u => [u, y(u), atan2(y(u + 3) - y(u - 3), 6)];
  }
  function tingir(im, ms, id, g, pano) { // devolve só o lenço, já com a cor e a estampa
    const W = im.naturalWidth, H = im.naturalHeight, [l, x] = tela(W, H, 1), so = () => { x.globalCompositeOperation = 'destination-in'; x.globalAlpha = 1; x.drawImage(ms, 0, 0, W, H); }, D = L[pano], banho = (op, cor) => { x.globalCompositeOperation = op; x.fillStyle = cor; x.fillRect(0, 0, W, H); };
    x.drawImage(im, 0, 0); so(); if (D.cor) { banho('saturation', '#808080'); banho('color-dodge', '#808080'); banho('multiply', D.cor[1]); banho('screen', D.cor[0]); }
    const [e, y] = tela(W, H, 1); y.drawImage(l, 0, 0); // as dobras do pano original voltam por cima da estampa
    x.globalCompositeOperation = 'source-over'; const Q = cantos(id, g), F = PANOS[id + g]; if (!Q) for (const f of F) { x.save(); noPano(x, f); D.tecido(x, curva(f)); x.restore(); } // abraço: os pedacinhos soltos de pano também ganham estampa
    F.forEach((f, i) => { const q = Q ? Q[i] : [0, 0, W, H]; x.save(); x.beginPath(); x.rect(q[0], q[1], q[2], q[3]); x.clip(); x.translate(q[0], q[1]); if (!Q && F.length > 1) { x.beginPath(); x.rect(f[0], f[1], f[2], f[3]); x.clip(); } noPano(x, f); D.tecido(x, curva(f)); x.restore(); });
    y.globalCompositeOperation = 'saturation'; y.fillStyle = '#808080'; y.fillRect(0, 0, W, H); if (D.cor && !['feira', 'alvorada'].includes(pano)) { x.globalCompositeOperation = 'soft-light'; x.globalAlpha = .7; } else { x.globalCompositeOperation = 'soft-light'; x.globalAlpha = .4; } x.drawImage(e, 0, 0); so(); return l;
  }

  // ---- Pano vivo ----
  let dt = 0, t = 0, surto = 0, estouro = 0, calmo = false, vel = 0, cena = null; const cenas = new Map(), [rasc, rx] = tela(8, 8, 1);
  function passo(d, c, v = 0) { dt = d; t += d; calmo = c; vel = v; surto = max(0, surto - d * 1.5); for (const C of cenas.values()) { C.l = C.l.filter(p => (p.t += d) < p.vida); for (const p of C.l) { p.vy += p.g * p.f * d; p.x += p.vx * d; p.y += p.vy * d; if (p.tipo === 'folha' || p.tipo === 'papel') { p.x += sin(p.t * 5 + p.a) * 16 * p.f * d; p.vy = min(p.vy, 34 * p.f); } } } }
  // cada tela tem as suas partículas; s = pontos da tela por unidade, cy = altura da câmera
  function abrir(c, s, cy = 0) { cena = cenas.get(c.canvas); if (!cena) cenas.set(c.canvas, cena = { l: [] }); cena.s = s; cena.cy = cy; }
  function limpar() { for (const [k, C] of cenas) { C.l = []; if (!k.isConnected) cenas.delete(k); } estouro = 0; }
  function vivo(c, id, g, i, dx, dy, dw, dh, sw, sh, sx, sy, pano) { // desenha por cima do quadro i, que foi pintado em (dx, dy, dw, dh)
    const D = L[pano], Fs = PANOS[id + g], ms = id === 'icone' ? imagem('lenco-l.webp') : mascara(id, g); if (!D || !Fs || !pronta(ms) || !cena) return; const M = c.getTransform(), k = dw / sw, esc = hypot(M.a, M.b) * k, z = id === 'icone' ? .8 : id === 'abraco' ? .5 : g === 0 ? RES_M : g === 1 ? 1 : POSES[id].q[i][6];
    for (const f of id === 'abraco' ? Fs : [Fs[i]]) {
      const [bx, by, bw, bh] = f, w = Math.ceil(bw * esc), h = Math.ceil(bh * esc); if (w < 3 || h < 3 || w > 900) continue;
      if (rasc.width < w || rasc.height < h) { rasc.width = max(rasc.width, w); rasc.height = max(rasc.height, h); } rx.setTransform(1, 0, 0, 1, 0, 0); rx.globalCompositeOperation = 'source-over'; rx.globalAlpha = 1; rx.clearRect(0, 0, w, h); rx.lineJoin = rx.lineCap = 'round';
      rx.save(); rx.scale(w / bw, h / bh); rx.translate(-bx, -by); noPano(rx, f); D.vivo(rx, t, surto, calmo, pano === 'estacao' && curva(f)); rx.restore();
      const m = ms.naturalWidth / (sx === null ? sw : (id === 'icone' ? im0() : atlasDe(id, g)).naturalWidth); rx.globalCompositeOperation = 'destination-in'; rx.drawImage(ms, ((sx || 0) + bx) * m, ((sy || 0) + by) * m, bw * m, bh * m, 0, 0, w, h);
      // o recorte acima só apaga dentro do retângulo; o resto do rascunho não é usado
      c.drawImage(rasc, 0, 0, w, h, dx + bx * k, dy + by * k, bw * k, bh * k);
      const P = [0, 1, 2, 3, 4].map(q => f.slice(8 + q * 3, 11 + q * 3)); c.save(); c.translate(dx, dy); c.scale(k, k); c.lineCap = c.lineJoin = 'round'; D.enfeite(c, P, t, z, surto, calmo); c.restore();
      if (id === 'abraco' && random() > .3) continue;
      const fz = esc * z / cena.s / ESC_M, taxa = D.taxa * (calmo ? .35 : 1) * (1 + min(1.6, vel / 260)) * dt; let n = (taxa | 0) + (random() < taxa % 1 ? 1 : 0); if (estouro && cena.principal !== false) { n += calmo ? Math.ceil(estouro / 3) : estouro; estouro = 0; }
      for (; n > 0 && cena.l.length < 130; n--) { const o = D.ponta ? 3 : random() * 4 | 0, m = random(), q = P[o].map((v, j) => lerp(v, P[o + 1][j], m)), ay = D.baixo ? q[2] : lerp(q[1], q[2], random()), px = dx + q[0] * k, py = dy + ay * k, p = D.solta({ x: (M.a * px + M.c * py + M.e) / cena.s, y: (M.b * px + M.d * py + M.f) / cena.s + cena.cy }, surto); p.f = fz; p.vx *= fz; p.vy *= fz; p.r *= fz; p.t = 0; p.a = random() * 6; cena.l.push(p); }
    }
  }
  const im0 = () => imagem('lenco.webp');
  function particulas(c) { // chamar com a tela na medida normal, sem câmera
    if (!cena || !cena.l.length) return; c.save(); c.setTransform(cena.s, 0, 0, cena.s, 0, 0); c.translate(0, -cena.cy); c.lineCap = 'round'; const a0 = 1;
    for (const p of cena.l) { const k = 1 - p.t / p.vida, r = p.r; c.globalAlpha = a0 * min(1, k * 2.2); c.globalCompositeOperation = ['luz', 'faisca', 'raio', 'brasa', 'estrela'].includes(p.tipo) ? 'lighter' : 'source-over';
      if (p.tipo === 'gota') { const h = min(8 * p.f, 2 * r + p.vy * .025); c.beginPath(); c.moveTo(p.x - p.vx * .02, p.y - h); c.lineTo(p.x + r, p.y); c.arc(p.x, p.y, r, 0, PI); c.closePath(); pinta(c, p.cor, .35 * r, '#2a6a9a'); }
      else if (p.tipo === 'faisca') { linha(c, [[p.x, p.y], [p.x - p.vx * .05, p.y - p.vy * .05]], p.cor, r); }
      else if (p.tipo === 'raio') { c.save(); c.translate(p.x, p.y); c.rotate(p.a * .15); c.scale(r * .16, r * .16); c.globalCompositeOperation = 'source-over'; poli(c, RAIO); pinta(c, p.cor, 3, '#3a2a10'); c.restore(); }
      else if (p.tipo === 'vapor') { c.globalAlpha = .55 * k * min(1, p.t * 6); bola(c, p.x, p.y, r * (2 - k), p.cor); }
      else if (p.tipo === 'po') { c.globalAlpha = .6 * k; bola(c, p.x, p.y, r, p.cor); }
      else if (p.tipo === 'folha') { c.save(); c.translate(p.x, p.y); c.rotate(p.a + sin(p.t * 4) * 1.2); elipse(c, 0, 0, r * 1.5, r * .7); pinta(c, p.cor, r * .3, '#26400f'); c.restore(); }
      else if (p.tipo === 'papel') { c.save(); c.translate(p.x, p.y); c.rotate(p.a + p.t * 3); c.scale(1, cos(p.t * 9 + p.a)); c.fillStyle = p.cor; c.fillRect(-r, -r * .7, 2 * r, 1.4 * r); c.restore(); }
      else if (p.tipo === 'estrela') estrela(c, p.x, p.y, r * (1.2 + .5 * sin(p.t * 9 + p.a)), p.cor);
      else { const b = p.tipo === 'luz' ? .5 + .5 * sin(p.t * 7 + p.a) : 1; c.globalAlpha *= .28 * b; bola(c, p.x, p.y, r * 2.4, p.cor); c.globalAlpha = min(1, k * 2) * b; bola(c, p.x, p.y, r * .8, p.cor); }
    }
    c.restore();
  }
  // ---- Lenço na prateleira da oficina ----
  const ICONE = {}; function icone(c, pano, W) {
    const im = im0(), ms = imagem('lenco-l.webp'); if (!pronta(im) || !pronta(ms)) return; const k = W * .86 / im.naturalWidth, w = im.naturalWidth * k, h = im.naturalHeight * k, x = W * .1, y = W * .1; ICONE[pano] ||= tingir(im, ms, 'icone', 0, pano);
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, W); abrir(c, 1); cena.principal = false; c.drawImage(ICONE[pano], x, y, w, h); vivo(c, 'icone', 0, 0, x, y, w, h, im.naturalWidth, im.naturalHeight, 0, 0, pano); particulas(c);
  }
  return { tingir, vivo, passo, abrir, limpar, particulas, icone, agitar(n = 10) { surto = 1; estouro = max(estouro, n); }, impulso(n) { estouro = max(estouro, n); }, get total() { let n = 0; for (const C of cenas.values()) n += C.l.length; return n; }, estilos: L };
})();
