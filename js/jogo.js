// Estados: fogueira → chegada → preso ⇄ ar → (rompendo) → queda → fogueira; e, no topo, cume.
const Jogo = (() => {
  const $ = q => document.querySelector(q), palco = $('#palco'), cv = $('#tela'), c = cv.getContext('2d', { alpha: false });
  const foto = new Image(); foto.src = 'assets/fogueira.jpg';
  const W = CFG.largura; let H = 800, S = 2, agora = 0;

  // ---- Estatísticas e preferências (só no aparelho) ----
  const CH = 'climbing-monkeys-1';
  const salvo = Object.assign({ recorde: 0, quedas: 0, cumes: 0, melhor: 0, viuNevoa: false, viuAmarela: false, saltos: 0, musica: true, sons: true, calmo: matchMedia('(prefers-reduced-motion:reduce)').matches, sabeSaltar: false, sabeAgarrar: false },
    (() => { try { return JSON.parse(localStorage.getItem(CH)) || {}; } catch (e) { return {}; } })());
  const salvar = () => { try { localStorage.setItem(CH, JSON.stringify(salvo)); } catch (e) {} };

  // ---- Estado ----
  const verdes = AGARRAS.filter(h => h.rota), ULTIMA = verdes.at(-1);
  let est = 'fogueira', tEst = 0, pausado = false;
  const m = { x: verdes[0].x, y: 0, vx: 0, vy: 0 };           // a mão: é ela que obedece à física
  const corpo = { th: 0, vth: 0, est: 0, vest: 0, f: 1, fv: 1, gira: 0 };
  let presa = verdes[0], origem = null, saiu = true, camY = 0, sobra = 0;
  let toque = null, carga = 0, arraste = 0, trava = 0, fechada = 0, susto = 0, tentativa = 0, setorVisto = -1, setorMax = 0, ultimaDur = 99, ultima = '', cansou = 0;
  let veu = 0, veuAlvo = 0, parts = [], raio = 0, raioX = 40, raioS = 1, ventoY = 0, chegouRepetindo = false, tempoCume = 0, amarrando = 0;
  let mundo = 0, crono = 0, correndo = false, nevoa = null, gasto = 0, trincas = 0, tAviso = 0, descansando = false; // nevoa = y do topo da névoa
  const partidas = () => salvo.quedas + salvo.cumes;

  function ir(e) { est = e; tEst = 0; }
  function fogueira() {
    ir('fogueira'); toque = null; carga = arraste = 0; parts = []; veu = 1; veuAlvo = 0; corpo.th = corpo.vth = corpo.est = corpo.vest = corpo.gira = 0; m.vx = m.vy = 0;
    $('#hud').hidden = $('#bpausa').hidden = true; $('#cume').hidden = true; $('#frase').classList.remove('on'); dica('');
    $('#inicio').hidden = false; diario();
  }
  function diario() {
    const l = []; if (ultima) l.push(ultima); if (salvo.melhor) l.push(`Melhor tempo: ${relogio(salvo.melhor)}`); if (salvo.recorde) l.push(salvo.recorde >= 1000 ? `Cume alcançado: ${salvo.cumes}×` : `Mais alto até hoje: ${salvo.recorde} m`);
    $('#diario').innerHTML = l.length ? `<span>${l.join('<br>')}</span>` : ''; // só textos do próprio jogo
  }
  const relogio = s => `${s / 60 | 0}:${String(Math.floor(s % 60)).padStart(2, '0')},${Math.floor(s * 10 % 10)}`;
  function avisar(t, s) { dica(t); tAviso = s; }
  function chegar(depoisDoCume) { // acorda na primeira agarra, tudo zerado
    ir('chegada'); chegouRepetindo = partidas() > 0; presa = verdes[0]; origem = null; saiu = true;
    m.x = presa.x; m.y = presa.y; m.vx = m.vy = 0; Object.assign(corpo, { th: 0, vth: 0, est: 0, vest: 0, f: 1, fv: 1, gira: 0 });
    toque = null; carga = arraste = trava = fechada = susto = tentativa = 0; setorVisto = -1; setorMax = 0; sobra = 0; parts = []; mundo = crono = gasto = trincas = tAviso = 0; correndo = descansando = false; nevoa = null; hc = ''; for (const h of AGARRAS) { h.quebrada = false; h.x = xEm(h, 0); } m.x = presa.x;
    camY = m.y - H * CFG.alturaMao; veu = 1; veuAlvo = 0;
    $('#inicio').hidden = true; $('#cume').hidden = true; $('#hud').hidden = $('#bpausa').hidden = false; hud(true);
    if (depoisDoCume) dica('');
  }
  let tFrase = 0;
  function frase(i, seg) { const f = $('#frase'); f.children[0].textContent = SETORES[i].nome; f.children[1].textContent = `“${SETORES[i].frase}”`; f.classList.add('on'); tFrase = seg; }
  let txtDica = ''; function dica(t) { if (t === txtDica) return; txtDica = t; const d = $('#dica'); if (t) d.firstChild.textContent = t; d.classList.toggle('on', !!t); }
  let hs = '', hm = '', hc = ''; function hud(f) { const r = relogio(crono); if (r !== hc) $('#crono').textContent = hc = r; const alt = grampo(Math.round(-m.y / CFG.pxPorMetro), 0, 1000), s = String((presa ? setorDe(presa.m) : setorMax) + 1).padStart(2, '0') + ' / 10', t = (alt === 1000 ? '1.000' : alt) + ' m'; if (f || s !== hs) $('#setor').textContent = hs = s; if (f || t !== hm) $('#metros').textContent = hm = t; }

  // ---- Entrada: um polegar ----
  function baixar(x, id) {
    if (pausado) return;
    if (est === 'fogueira') { if (tEst > .45) toque = { id, x, tipo: 'comecar' }; return; }
    if (est === 'cume') { if (tempoCume > 8) toque = { id, x, tipo: 'voltar' }; return; }
    if (est === 'preso') { if (!toque) { toque = { id, x, tipo: 'mirar' }; carga = 0; arraste = 0; } return; }
    if (est === 'ar') agarrar();
    // chegada, rompendo e queda: o toque é ignorado e não fica pendente
  }
  function mover(x, id) { if (toque && toque.id === id && toque.tipo === 'mirar') { arraste = x - toque.x; if (Math.abs(arraste) > 12) corpo.f = Math.sign(arraste); } }
  function soltar(id, cancelado) {
    if (!toque || toque.id !== id) return; const t = toque; toque = null;
    if (cancelado) { carga = 0; return; }
    if (t.tipo === 'comecar' && est === 'fogueira') { Som.efeito('toque'); chegar(); }
    else if (t.tipo === 'voltar' && est === 'cume') { if (amarrando > .35) chegar(true); else amarrando = 0; }
    else if (t.tipo === 'mirar' && est === 'preso') { if (carga >= CFG.cargaInicio) saltar(); carga = 0; }
  }
  function saltar() {
    const i = impulso(carga, arraste); m.vx = i.vx; m.vy = i.vy; origem = presa; presa = null; saiu = false; correndo = true; trava = 0; fechada = 0; ir('ar'); sobra = 0;
    salvo.saltos++; if (tentativa > 0) salvo.sabeSaltar = true; Som.efeito('salto'); poeira(m.x, m.y + 60, 5, corParede(-m.y / CFG.pxPorMetro, 'luz'));
  }
  const aoAlcance = () => { for (const h of AGARRAS) if (!h.quebrada && Math.abs(h.y - m.y) <= CFG.alcanceY && alcanca(h, m.x, m.y) && (saiu || h !== origem)) return h; return null; };
  function agarrar() {
    if (trava > 0) return; const h = aoAlcance(); fechada = .16;
    if (!h) { trava = CFG.novaTentativa; Som.efeito('vazio'); return; }
    if (h.tipo === 'vermelha') { Som.efeito('espinho'); motivo = 'espinho'; susto = 1; folhas(m.x, m.y, 7, '#d8402f'); cair(); return; }
    presa = h; const vx = m.vx, vy = m.vy; m.x = pontoDaMao(h, m.x); m.y = h.y; m.vx = m.vy = 0; carga = 0; toque = null;
    corpo.vth = grampo(-vx * .011, -4, 4); corpo.vest = grampo(vy * .28, -120, 170); corpo.f = m.x > 235 ? -1 : 1;
    salvo.sabeAgarrar = true; dica('');
    if (h === ULTIMA) { vencer(); return; }
    ir('preso');
    if (h.tipo === 'verde') { Som.efeito('verde'); folhas(m.x, m.y, 7, '#8cc63a'); }
    else { Som.efeito('amarela'); farelo(h, 5); gasto = trincas = 0; if (!salvo.viuAmarela) { salvo.viuAmarela = true; avisar('Ela vai quebrar: pule logo', 2.4); } }
    const s = setorDe(h.m); setorMax = Math.max(setorMax, s); if (s > setorVisto) { setorVisto = s; frase(s, CFG.tempoFrase); }
  }
  let motivo = '';
  function cair() {
    const alt = grampo(Math.round(-m.y / CFG.pxPorMetro), 0, 999), topo = Math.max(alt, presa ? Math.round(presa.m) : 0, origem ? Math.round(origem.m) : 0);
    ir('queda'); toque = null; carga = 0; presa = null; dica(''); salvo.quedas++; ultimaDur = tentativa; susto = 1;
    const novo = topo > salvo.recorde; if (novo) salvo.recorde = topo; salvar();
    ultima = `Queda nº ${salvo.quedas}: ${topo} m, ${SETORES[setorDe(topo)].nome}${motivo === 'nevoa' ? '. A névoa alcançou' : ''}.`; motivo = ''; correndo = false; m.vy = Math.max(m.vy, -60); $('#frase').classList.remove('on');
  }
  function vencer() {
    correndo = false; nevoa = null; const novo = !salvo.melhor || crono < salvo.melhor; if (novo) salvo.melhor = crono; $('#tempo').textContent = `${relogio(crono)}${novo ? ' • Melhor tempo' : ` • Melhor: ${relogio(salvo.melhor)}`}`;
    salvo.cumes++; salvo.recorde = 1000; salvar(); ultima = 'Último serviço: cume.'; hud(true); ir('cume'); tempoCume = 0; amarrando = 0; toque = null; Som.efeito('verde'); folhas(m.x, m.y, 9, '#8cc63a'); $('#bpausa').hidden = true;
    $('#cume').hidden = false; for (const e of $('#cume').children) e.classList.remove('on'); $('#frase').classList.remove('on');
  }

  // ---- Partículas ----
  const solta = (x, y, vx, vy, g, vida, r, cor, tipo = 0) => { if (parts.length < 90) parts.push({ x, y, vx, vy, g, t: 0, vida, r, cor, tipo, a: Math.random() * 6 }); };
  const n_ = n => salvo.calmo ? Math.ceil(n / 3) : n, rr = (a, b) => a + Math.random() * (b - a);
  function poeira(x, y, n, cor) { for (let i = 0; i < n_(n); i++) solta(x + rr(-8, 8), y, rr(-30, 30), rr(10, 60), 90, .6, rr(2, 5), cor, 2); }
  function folhas(x, y, n, cor) { for (let i = 0; i < n_(n); i++) solta(x + rr(-16, 16), y, rr(-60, 60), rr(-90, 10), 260, rr(.6, 1.1), rr(3, 5), cor, 1); }
  function farelo(h, n) { for (let i = 0; i < n_(n); i++) solta(h.x + rr(-h.w / 2, h.w / 2), h.y + rr(8, 26), rr(-20, 20), rr(0, 40), 600, 1.2, rr(2, 5), Math.random() < .5 ? '#eba62c' : '#a5611a'); }

  // ---- Simulação ----
  function atualizar(dt) {
    agora += dt; tEst += dt; raio = Math.max(0, raio - dt * 1.7); fechada -= dt;
    veu += grampo(veuAlvo - veu, -dt * 2.4, dt * 2.6); corpo.fv += (corpo.f - corpo.fv) * Math.min(1, dt * 16);
    if (tFrase > 0 && (tFrase -= dt) <= 0) $('#frase').classList.remove('on');
    parts = parts.filter(p => (p.t += dt) < p.vida); for (const p of parts) { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.tipo === 1) { p.vx *= 1 - dt * 2; p.vy = Math.min(p.vy, 70); } }
    const jogando = est === 'preso' || est === 'ar'; if (jogando) { tentativa += dt; if (correndo) crono += dt; }
    if (tAviso > 0 && (tAviso -= dt) <= 0) dica('');
    if (est !== 'fogueira' && est !== 'cume') { // pedras móveis e pedras que renascem
      mundo += dt; for (const h of AGARRAS) { if (h.amp) { const x = xEm(h, mundo); if (h === presa) m.x += x - h.x; h.x = x; } if (h.quebrada && (h.volta -= dt) <= 0) h.quebrada = false; }
    }

    if (est === 'chegada' && tEst > (chegouRepetindo ? .85 : 1.1)) { ir('preso'); Som.efeito('verde'); setorVisto = 0; frase(0, ultimaDur < CFG.quedaRapida && partidas() ? 1.8 : CFG.tempoFrase); }
    if (est === 'preso') {
      if (toque) carga += dt;
      const p = carga > CFG.cargaInicio ? impulso(carga, arraste).p : 0, alvo = carga > CFG.cargaInicio ? -10 - 16 * p : 0, incl = carga > CFG.cargaInicio ? -impulso(carga, arraste).a * .35 : 0;
      corpo.vth += (-(corpo.th - incl) * 34 - corpo.vth * 3.6) * dt; corpo.th += corpo.vth * dt; corpo.vest += (-(corpo.est - alvo) * 190 - corpo.vest * 15) * dt; corpo.est += corpo.vest * dt;
      if (est === 'preso') { susto = Math.max(0, susto - dt * 3); if (!salvo.sabeSaltar || !salvo.sabeAgarrar) dica(tEst > .3 ? 'Segure, mire e solte' : ''); }
      if (presa.tipo === 'amarela') { // racha em três avisos, quebra e larga o macaco no ar: ainda dá para agarrar outra
        gasto += dt; const n = Math.floor(gasto / CFG.tempoAmarela * 4); if (n > trincas && n < 4) { trincas = n; Som.efeito('racha'); farelo(presa, 3 + n * 2); susto = n > 1 ? .9 : susto; }
        if (gasto >= CFG.tempoAmarela) { Som.efeito('rompe'); farelo(presa, 22); presa.quebrada = true; presa.volta = CFG.tempoVolta; origem = presa; presa = null; saiu = true; toque = null; carga = 0; trava = 0; sobra = 0; m.vx = 0; m.vy = 40; ir('ar'); }
      }
    }
    if (est === 'ar') {
      trava -= dt; sobra += dt; while (sobra >= PASSO) { sobra -= PASSO; passoFisica(m); if (!saiu && !alcanca(origem, m.x, m.y)) saiu = true; }
      corpo.th += (grampo(m.vx * .0007, -.35, .35) - corpo.th) * Math.min(1, dt * 7); corpo.est += ((m.vy < 0 ? 6 : -8) - corpo.est) * Math.min(1, dt * 8); corpo.vth = 0; corpo.vest = 0;
      if (!salvo.sabeAgarrar) dica('Toque quando a mão alcançar');
      if (m.y > camY + H + 30 || m.y > 84) cair();
    }
    if (jogando) subirNevoa(dt);
    if (est === 'queda') {
      m.vy += CFG.gravidade * dt; m.vx *= 1 - dt * 1.2; m.x = grampo(m.x + m.vx * dt, 20, W - 20); m.y += m.vy * dt; corpo.gira += dt * (salvo.calmo ? 0 : 1.5) * corpo.f; corpo.th *= 1 - Math.min(1, dt * 5);
      if (m.y > 60) { m.y = 60; m.vy = 0; } if (tEst > CFG.tempoQueda - .42) veuAlvo = 1; if (tEst >= CFG.tempoQueda) fogueira();
    }
    if (est === 'cume') atualizarCume(dt);
    // Câmera: acompanha a subida e espera na descida
    if (est !== 'fogueira') { let a = m.y - H * CFG.alturaMao; if (est === 'cume') a = TOPO - H * .74; if (est === 'preso' || est === 'cume') camY += (a - camY) * Math.min(1, dt * (est === 'cume' ? 1.6 : 4.5)); else if (est === 'ar' && a < camY) camY += (a - camY) * Math.min(1, dt * 5.5); }
    if (est === 'preso' || est === 'ar') hud();
    const alt = est === 'fogueira' ? 0 : grampo(-(camY + H * CFG.alturaMao) / CFG.pxPorMetro, 0, 999.9);
    Som.setor(alt / 100 | 0); Som.ambiente({ pos: alt / 100, fogueira: est === 'fogueira' ? 1 : 0, quieto: est === 'cume' && tempoCume > 3 && tempoCume < 5 ? 1 : 0, queda: est === 'queda' ? Math.min(1, .25 + tEst / .9) : 0 }, dt);
    if (est === 'preso' && tEst > .5 && !toque && !manual) preparar();
  }
  function subirNevoa(dt) {
    const mao = -m.y / CFG.pxPorMetro, k = grampo(mao / 1000, 0, 1), P = CFG.pxPorMetro;
    if (nevoa === null) { if (est === 'preso' && presa.m >= CFG.nevoaInicio) { nevoa = m.y + CFG.nevoaDistIni * P; Som.efeito('nevoa'); if (!salvo.viuNevoa) { salvo.viuNevoa = true; avisar('A névoa está subindo', 3); } } return; }
    const rep = est === 'preso' && presa.rota && presa.m === CFG.descanso; if (rep && !descansando) avisar('Descanso: a névoa espera', 2.6); descansando = rep; if (rep) return;
    nevoa -= lerp(CFG.nevoaVelMin, CFG.nevoaVelMax, k) * P * dt; nevoa = Math.min(nevoa, m.y + lerp(CFG.nevoaDistIni, CFG.nevoaDistFim, k) * P);
    if (nevoa < m.y + 26 && (est === 'preso' || est === 'ar')) { motivo = 'nevoa'; Som.efeito('nevoa'); cair(); }
  }
  let nvS = null; function desenharNevoa() {
    if (nevoa === null || nevoa > camY + H + 60) return; const y = nevoa - camY, t = salvo.calmo ? agora * .3 : agora;
    if (!nvS) { const [k, x] = tela(300, 130, S); nuvem(x, 150, 90, 1.75, '#8f7fae', '#e6dcf2', 31); nvS = k; }
    const g = c.createLinearGradient(0, y - 46, 0, y + 70); g.addColorStop(0, 'rgba(214,200,232,0)'); g.addColorStop(1, 'rgba(190,174,214,.96)'); c.fillStyle = g; c.fillRect(0, y - 46, W, Math.max(0, H - y + 46));
    for (let f = 0; f < 2; f++) for (let k = 0; k < 4; k++) c.drawImage(nvS, (k * 170 + t * (f ? 15 : -11) + 6800 + f * 80) % 680 - 290, y - 34 + f * 34 + Math.sin(t * .9 + k + f) * 6, 300, 130);
    c.fillStyle = '#b9abd2'; c.fillRect(0, y + 116, W, Math.max(0, H - y - 116));
  }
  let pedrinha = null;
  function atualizarCume(dt) {
    const a = tempoCume, t = tempoCume += dt, passou = k => a < k && t >= k, f = $('#cume').children;
    if (passou(.02)) pedrinha = null;
    if (passou(3.7)) { pedrinha = { x: 176, y: TOPO - 14, vx: -4, vy: 0, a: 0 }; Som.efeito('pedrinha'); }
    if (pedrinha) { const p = pedrinha; if (p.x > bordaX(TOPO + 12) - 4) { p.vx -= 26 * dt; } else { p.vy += 330 * dt; p.vx *= 1 - dt * .4; } p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.vx * dt * .16; }
    if (passou(6.4)) { f[0].classList.add('on'); } if (passou(8.4)) f[1].classList.add('on');
    if (t > 11.5) dica('Segure e solte para voltar');
    amarrando = toque ? Math.min(1, amarrando + dt * 1.5) : Math.max(0, amarrando - dt * 3);
  }

  // ---- Caches de desenho ----
  let cen = new Map(), ped = new Map(), spr = new Map(), chao = null;
  const HB = () => H + 170;
  const pega = (mapa, k, faz, max) => { let v = mapa.get(k); if (v === undefined) { v = faz(); mapa.set(k, v); if (mapa.size > max) mapa.delete(mapa.keys().next().value); } else { mapa.delete(k); mapa.set(k, v); } return v; };
  const pCen = i => pega(cen, i, () => cenario(i, HB(), Math.min(S, 2)), 3), pPed = n => pega(ped, n, () => pedacoParede(n, S), Math.ceil(H / ALT_PEDACO) + 4), pSpr = h => pega(spr, h.id, () => agarra(h, S), 34);
  function preparar() { // adianta um desenho por quadro enquanto o macaco descansa
    const n = Math.floor(camY / ALT_PEDACO) - 1; if (!ped.has(n)) return pPed(n);
    for (const h of AGARRAS) if (h.y < camY && h.y > camY - 260 && !spr.has(h.id)) return pSpr(h);
    const p = -m.y / CFG.pxPorMetro, i = setorDe(p); if (p % 100 > 45 && i < 9 && !cen.has(i + 1)) pCen(i + 1);
  }
  function fazerChao() { const [k, x] = tela(W, 420, S), r = semente(77); x.translate(0, 60);
    x.beginPath(); x.moveTo(-5, 14); for (let i = 0; i <= 10; i++) x.quadraticCurveTo(i * 42 - 21, 2 + r() * 10, i * 42, 10 + r() * 6); x.lineTo(410, 400); x.lineTo(-5, 400); x.closePath(); pinta(x, vert(x, 0, 260, ['#7d9b3f', '#4f7a34', '#2c4f33', '#1d3529']), 3);
    for (let i = 0; i < 70; i++) { const a = r() * W, b = 14 + r() * 60; x.beginPath(); x.moveTo(a, b); x.lineTo(a + 3, b - 8); x.strokeStyle = alfa('#cfe070', .5); x.lineWidth = 2; x.stroke(); }
    for (let i = 0; i < 15; i++) moita(x, i * 31 - 16 + r() * 14, 62 + (i % 3) * 38, 44 + r() * 22, ['#4f8f3c', '#3b7a3d', '#2d6340'][i % 3], 300 + i, 8);
    for (const [a, b] of [[44, 74], [352, 92], [306, 58]]) { for (let q = 0; q < 5; q++) { x.save(); x.translate(a, b); x.rotate(q * TAU / 5); elipse(x, 0, -9, 7, 10); pinta(x, '#e0402f', 2); x.restore(); } elipse(x, a, b, 3.4, 3.4); pinta(x, '#ffd34a', 1.5); }
    x.setTransform(S, 0, 0, S, 0, 0); guache(x, W, 420, .5); return k; }

  // ---- Clima ---- (nunca muda a física)
  const flocos = Array.from({ length: 80 }, (_, i) => [hash(i, 1), hash(i, 2), hash(i, 3)]);
  function climaFundo(i, a, topo) {
    c.save(); c.globalAlpha = a; const t = salvo.calmo ? agora * .25 : agora;
    if (i === 0 || i === 9) { c.strokeStyle = '#4c3040'; c.lineWidth = 2; for (let k = 0; k < 4; k++) { const x = (t * (13 + k * 3) + k * 90) % 260 - 40, y = H * (.2 + k * .05) + Math.sin(t + k) * 7, b = Math.sin(t * 7 + k * 2) * 4; c.beginPath(); c.moveTo(x - 7, y - b); c.quadraticCurveTo(x - 3, y - 2, x, y + 1); c.quadraticCurveTo(x + 3, y - 2, x + 7, y - b); c.stroke(); } }
    if (i === 1) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; for (let k = 0; k < 12; k++) { const q = (t * .55 + flocos[k][1]) % 1, x = 33 + flocos[k][0] * 26, y = topo + HB() * .5 - 90 + q * 330; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 20); c.stroke(); } }
    if (i === 2 || i === 4) for (let k = 0; k < 16; k++) { const x = (flocos[k][0] * 420 + t * (16 + flocos[k][2] * 22)) % 420 - 10, y = flocos[k][1] * H + Math.sin(t * .8 + k) * 14; elipse(c, x, y, i === 2 ? 14 + flocos[k][2] * 26 : 2.6, i === 2 ? 5 : 1.6, t + k * (i === 4 ? 1 : 0)); c.fillStyle = i === 2 ? 'rgba(255,226,170,.1)' : 'rgba(255,205,150,.8)'; c.fill(); }
    if (i === 5 && raio > 0) { const r = semente(raioS), g = c.createRadialGradient(raioX, H * .2, 5, raioX, H * .2, 170); g.addColorStop(0, `rgba(205,212,255,${raio * .5})`); g.addColorStop(1, 'rgba(160,170,255,0)'); c.fillStyle = g; c.fillRect(-100, 0, 400, H * .6); if (raio > .35) { c.beginPath(); let x = raioX, y = H * .1; c.moveTo(x, y); while (y < H * .46) { x += (r() - .5) * 28; y += 9 + r() * 16; c.lineTo(x, y); if (r() > .8) { c.lineTo(x + (r() - .5) * 46, y + 24); c.moveTo(x, y); } } c.strokeStyle = 'rgba(180,185,255,.5)'; c.lineWidth = 6; c.stroke(); c.strokeStyle = '#f4f3ff'; c.lineWidth = 2; c.stroke(); } }
    if (i === 7) for (let k = 0; k < 26; k++) { const z = .5 + .5 * Math.sin(t * (1 + flocos[k][2] * 2) + k * 2); elipse(c, flocos[k][0] * 190, flocos[k][1] * H * .5, .7 + z * 1.4, .7 + z * 1.4); c.fillStyle = `rgba(255,248,255,${.25 + z * .7})`; c.fill(); }
    c.restore();
  }
  function climaParede(i, a) { // na frente da parede e atrás da mão
    c.save(); c.globalAlpha = a; const t = salvo.calmo ? agora * .4 : agora, f = salvo.calmo ? .4 : 1;
    if (i === 3 || i === 5) { c.strokeStyle = i === 3 ? 'rgba(205,232,240,.5)' : 'rgba(170,185,240,.26)'; c.lineWidth = 1.6; c.beginPath(); for (let k = 0; k < (i === 3 ? 74 : 34) * f; k++) { const [u, v, w] = flocos[k], y = (v + t * (1.1 + w * .5)) % 1 * (H + 60) - 40, x = (u * 460 - y * .16 + 460) % 460 - 10; c.moveTo(x, y); c.lineTo(x - 4, y + 22 + w * 15); } c.stroke(); }
    if (i === 6) { c.fillStyle = 'rgba(255,255,255,.88)'; c.beginPath(); for (let k = 0; k < 70 * f; k++) { const [u, v, w] = flocos[k], y = (v + t * (.05 + w * .06)) % 1 * (H + 20) - 10, x = (u * 440 + Math.sin(t * .7 + k) * 20 + t * 14) % 430 - 10, r = 1 + w * 2.2; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill(); }
    c.restore();
  }
  let nuv = null; function nuvensFrente(a) { // setor 9: nuvens abaixo dos pés
    if (!nuv) { const [k, x] = tela(300, 130, S); nuvem(x, 150, 86, 1.7, '#aeb8ca', '#f8fafc', 12); nuv = k; }
    c.save(); c.globalAlpha = a * .92; for (let k = 0; k < 5; k++) { const x = (k * 130 + agora * (salvo.calmo ? 2 : 7) * (1 + k % 2 * .5)) % 640 - 260; c.drawImage(nuv, x, H - 92 + (k % 2) * 24, 300, 130); } c.restore(); }

  // ---- Quadro ----
  function desenhar() {
    c.setTransform(S, 0, 0, S, 0, 0); c.globalAlpha = 1; c.lineJoin = c.lineCap = 'round';
    if (est === 'fogueira') desenharFogueira(); else desenharParede();
    if (veu > .002) { c.fillStyle = `rgba(244,222,205,${grampo(veu, 0, 1)})`; c.fillRect(0, 0, W, H); }
  }
  function desenharFogueira() {
    const t = agora, k = Math.max(W / 361, H / 652), iw = 361 * k, ih = 652 * k, X = grampo(W / 2 - 196 * k, W - iw, 0), Y = (H - ih) * .9; c.fillStyle = '#7a5f9c'; c.fillRect(0, 0, W, H);
    if (foto.complete && foto.naturalWidth) c.drawImage(foto, X, Y, iw, ih);
    const fx = X + 272 * k, fy = Y + 474 * k, p = .5 + .25 * Math.sin(t * 9) + .15 * Math.sin(t * 23) + .1 * Math.sin(t * 5.1); // luz viva sobre a pintura
    c.save(); c.globalCompositeOperation = 'lighter'; let g = c.createRadialGradient(fx, fy, 4, fx, fy, 150 * k); g.addColorStop(0, `rgba(255,150,50,${.16 + p * .2})`); g.addColorStop(.35, `rgba(255,110,40,${.05 + p * .08})`); g.addColorStop(1, 'rgba(255,90,30,0)'); c.fillStyle = g; c.fillRect(0, fy - 150 * k, W, 300 * k);
    for (let i = 0; i < 7; i++) { const q = (t * (.9 + i * .07) + i / 7) % 1, x = fx + Math.sin(i * 2.4 + t * 3) * 9 * (1 - q) * k, y = fy + (9 - q * 50) * k, r = (10 * (1 - q) + 1.5) * k; g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,${200 - q * 110 | 0},70,${.5 * (1 - q)})`); g.addColorStop(1, 'rgba(255,80,10,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 0; i < (salvo.calmo ? 4 : 13); i++) { const [u, v, w] = flocos[i], q = (t * (.13 + w * .12) + v) % 1, x = fx + (u - .5) * 26 * k + Math.sin(t * 1.4 + i * 2) * 16 * q * k - q * 34 * k, y = fy - q * 210 * k; elipse(c, x, y, 1.2 + w * 1.3, 1.2 + w * 1.3); c.fillStyle = `rgba(255,${170 + w * 60 | 0},90,${(1 - q) * .95})`; c.fill(); }
    c.restore();
    // neblina passando no vale
    if (!salvo.calmo) for (let i = 0; i < 3; i++) { const x = (t * (5 + i * 2) + i * 210) % 640 - 200, y = Y + (268 + i * 32) * k; g = c.createRadialGradient(x, y / .25, 0, x, y / .25, 130); g.addColorStop(0, 'rgba(255,225,235,.2)'); g.addColorStop(1, 'rgba(255,225,235,0)'); c.save(); c.scale(1, .25); c.fillStyle = g; c.fillRect(x - 130, y / .25 - 130, 260, 260); c.restore(); }
    g = c.createLinearGradient(0, H * .72, 0, H); g.addColorStop(0, 'rgba(44,23,18,0)'); g.addColorStop(1, 'rgba(44,23,18,.55)'); c.fillStyle = g; c.fillRect(0, H * .7, W, H * .3);
  }
  function desenharParede() {
    const alt = grampo(-(camY + H * CFG.alturaMao) / CFG.pxPorMetro, 0, 999.9), i = setorDe(alt), fr = alt % 100, mix = i < 9 ? grampo((fr - 90) / 10, 0, 1) : 0, sobe = salvo.calmo ? .5 : 1;
    const fundo = (j, a, u) => { const top = -170 * (.5 + (.5 - u) * sobe); c.globalAlpha = a; c.drawImage(pCen(j), 0, top, W, HB()); c.globalAlpha = 1; climaFundo(j, a, top); };
    fundo(i, 1, fr / 100); if (mix) fundo(i + 1, mix, Math.max(0, fr / 100 - 1)); 
    document.body.style.backgroundColor = PAL[i].fora;
    c.save(); c.translate(0, -camY);
    for (let n = Math.floor(camY / ALT_PEDACO); n <= Math.floor((camY + H) / ALT_PEDACO); n++) { const p = n * ALT_PEDACO > CHAO + 200 ? null : pPed(n); if (p) c.drawImage(p, 0, n * ALT_PEDACO, W, ALT_PEDACO + .5); }
    c.restore();
    climaParede(i, 1 - mix); if (mix) climaParede(i + 1, mix);
    c.save(); c.translate(0, -camY);
    if (camY < TOPO + 60) desenharCume();
    // Realce só quando a mão alcança
    const perto = est === 'ar' ? aoAlcance() : null;
    for (const h of AGARRAS) { if (h.y < camY - 90 || h.y > camY + H + 70 || h.quebrada) continue; const s = pSpr(h), tr = h === presa && h.tipo === 'amarela' ? Math.sin(agora * 70) * 3 * (gasto / CFG.tempoAmarela) ** 2 : 0, x = h.x - s.L / 2 + tr, y = h.y - SP.topo; if (h === perto) for (let k = 0; k < 8; k++) c.drawImage(s.br, x + Math.cos(k * TAU / 8) * 3.6, y + Math.sin(k * TAU / 8) * 3.6, s.L, SP.alt); c.drawImage(s.cv, x, y, s.L, SP.alt); 
      if (h.amp) { c.strokeStyle = 'rgba(255,246,218,.55)'; c.lineWidth = 2.4; for (const d of [-1, 1]) { const q = h.x + d * (h.w / 2 + 15); c.beginPath(); c.moveTo(q, h.y - 5); c.lineTo(q + d * 5, h.y + 1); c.lineTo(q, h.y + 7); c.stroke(); } }
      if (h === presa && trincas && h.tipo === 'amarela') { const r = semente(h.id); c.strokeStyle = '#3b1608'; c.lineWidth = 2.6; c.beginPath(); for (let k = 0; k < trincas * 3; k++) { let a = h.x + tr + (r() - .5) * h.w * .8, b = h.y - 5; c.moveTo(a, b); for (let q = 0; q < 3; q++) c.lineTo(a += (r() - .5) * 13, b += 9); } c.stroke(); } }
    if (camY + H > CHAO - 60) { chao = chao || fazerChao(); c.drawImage(chao, 0, CHAO - 60, W, 420); }
    if (est === 'preso' && toque && carga > CFG.cargaInicio) arco_();
    if (est === 'cume') macacoCume(); else desenharMacaco(perto);
    for (const p of parts) { const a = 1 - p.t / p.vida; c.save(); c.translate(p.x, p.y); c.globalAlpha = Math.min(1, a * 2); if (p.tipo === 2) { c.globalAlpha = a * .5; elipse(c, 0, 0, p.r * (2 - a), p.r * (2 - a)); pinta(c, p.cor); } else { c.rotate(p.a + p.t * 6); if (p.tipo === 1) { elipse(c, 0, 0, p.r * 1.3, p.r * .6); pinta(c, p.cor, 1.2); } else { poli(c, [[-p.r, 0], [0, -p.r], [p.r, .3 * p.r], [0, p.r]]); pinta(c, p.cor, 1.6); } } c.restore(); }
    c.restore();
    desenharNevoa();
    if (i === 8 || (i === 7 && mix)) nuvensFrente(i === 8 ? 1 - mix : mix);
    if (est === 'queda' && !salvo.calmo) { c.strokeStyle = 'rgba(255,248,230,.5)'; c.lineWidth = 2; c.beginPath(); for (let k = 0; k < 18; k++) { const [u, v] = flocos[k], y = H - ((v + tEst * 2.4) % 1) * (H + 120); c.moveTo(u * W, y); c.lineTo(u * W, y + 40 + 60 * tEst); } c.stroke(); }
  }
  function arco_() { // os pontos saem da mesma física do salto
    const i = impulso(carga, arraste), o = { x: m.x, y: m.y, vx: i.vx, vy: i.vy }; let n = 0; const total = (.75 + .4 * i.p) / PASSO;
    for (let k = 1; k < total; k++) { passoFisica(o); if (k % 6 === 0 && ++n > 1) { const r = 3.9 - 2 * k / total; elipse(c, o.x, o.y, r + 1.3, r + 1.3); c.fillStyle = 'rgba(44,23,18,.5)'; c.fill(); elipse(c, o.x, o.y, r, r); c.fillStyle = '#fff6da'; c.fill(); } }
  }
  function desenharMacaco(perto) {
    const t = agora, f = Math.abs(corpo.fv) < .15 ? .15 * (Math.sign(corpo.fv) || 1) : corpo.fv, d = 74 + corpo.est, p = { t, braco: { x: 28, y: -d }, mao: 'fechada', olhar: { x: .5, y: -.8 }, boca: 'riso' };
    const carr = est === 'preso' && carga > CFG.cargaInicio ? impulso(carga, arraste) : null; p.pisca = (t % 3.7) < .12;
    c.save(); c.translate(m.x, m.y); c.rotate(corpo.th); c.scale(f, 1); c.translate(-28, d);
    if (est === 'queda') { c.rotate(corpo.gira * corpo.f * .9); Object.assign(p, { braco: { x: 40, y: -42 + Math.sin(t * 24) * 6 }, braco2: { x: -40, y: -40 + Math.cos(t * 22) * 6 }, cot2: -1, mao: 'aberta', mao2: 'aberta', pe1: { x: 34, y: 38, a: -.5 }, pe2: { x: -14, y: 50, a: .2 }, olhar: { x: .2, y: .7 }, boca: 'susto', sobr: 1, vento: -1.75, caudaAng: 3.9, caudaSolta: 1, pisca: false }); }
    else if (est === 'chegada') { const k = grampo(tEst / (chegouRepetindo ? .7 : .95), 0, 1), ant = chegouRepetindo ? [.1, .55, .72, 1] : [.45, .9, .05, .35], s = (a, b) => { const q = grampo((k - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); }, br = s(ant[0], ant[1]), ol = s(ant[2], ant[3]); // quem repete estende a mão antes de olhar
      Object.assign(p, { braco: { x: lerp(30, 28, br) + Math.sin(br * Math.PI) * 24, y: lerp(18, -d, br) }, mao: br > .85 ? 'fechada' : br > .1 ? 'aberta' : 'fechada', olhar: { x: lerp(.1, .6, ol), y: lerp(.25, -.9, ol) }, pe1: { x: 14, y: 57, a: 0 }, pe2: { x: -12, y: 57, a: 0 }, pisca: false }); }
    else if (est === 'ar') { const sobe = grampo(-m.vy / 500, -1, 1), a = (sobe + 1) / 2; Object.assign(p, { mao: fechada > 0 ? 'fechada' : 'aberta', braco2: { x: lerp(-36, -32, a), y: lerp(-24, 26, a) }, cot2: a > .5 ? 1 : -1, mao2: 'aberta', pe1: { x: lerp(24, 16, a), y: lerp(36, 62, a), a: lerp(-.3, .7, a) }, pe2: { x: lerp(4, -20, a), y: lerp(44, 60, a), a: lerp(-.1, .9, a) }, olhar: { x: .5, y: perto ? -.9 : lerp(.4, -.9, a) }, boca: a > .4 ? 'aberta' : 'reta', sobr: a > .4 ? 0 : .6, vento: lerp(4.2, 2.35, a), caudaAng: lerp(3.6, 2.1, a), pisca: false }); }
    else { const z = corpo.vth * 4, q = carr ? .35 + .65 * carr.p : 0, y = Math.sin(t * 1.7) * 1.5; Object.assign(p, { braco2: { x: lerp(-29, -24, q) + z, y: lerp(20, 2, q) + y }, pe1: { x: lerp(13, 27, q) + z, y: lerp(59, 27, q) + y, a: lerp(.35, -.2, q) }, pe2: { x: lerp(-11, 5, q) + z * 1.3, y: lerp(61, 33, q) - y, a: lerp(.4, -.1, q) }, olhar: carr ? { x: Math.abs(carr.a) * 1.4, y: -1 } : { x: .45, y: -.6 + Math.sin(t * .6) * .25 }, sobr: carr ? -1 : susto > .1 ? 1 : 0, boca: gasto > CFG.tempoAmarela * .5 && presa?.tipo === 'amarela' ? 'susto' : carr ? 'reta' : 'riso', vento: 2.75 + Math.sin(t * .9) * .16 - corpo.vth * .08, caudaAng: 2.55 - corpo.vth * .13 }); if (carr) p.pisca = false; }
    macaco(c, p); c.restore();
  }
  function desenharCume() {
    const y = TOPO + 8, b = bordaX(y); c.beginPath(); c.moveTo(b - 9, y + 9); for (let x = b; x < 412; x += 16) c.quadraticCurveTo(x + 4, y - 10 - hash(x | 0, 3) * 5, x + 14, y - 5); c.lineTo(412, y + 14); for (let x = 404; x > b; x -= 13) c.lineTo(x, y + 9 + hash(x | 0, 9) * 14); c.closePath(); pinta(c, vert(c, y - 12, y + 22, ['#d3e65c', '#8bb83a', '#4c7a2c']), 3, '#1d3312');
    pedraRedonda(c, 330, y - 39, 41, '#a8848c', '#f3c5a0', '#5d3e54');
    if (pedrinha && est === 'cume') { c.save(); c.translate(pedrinha.x, pedrinha.y); c.rotate(pedrinha.a); poli(c, [[-7, 1], [-3, -7], [5, -6], [8, 1], [3, 7], [-4, 6]]); pinta(c, '#b58d90', 2.6); c.restore(); }
  }
  function macacoCume() {
    const t = tempoCume, s = (a, b) => { const q = grampo((t - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); }, k = s(.35, 1.5), xs = 248, ys = TOPO - 27; // tronco sentado
    const f = lerp(corpo.f, -1, s(.9, 1.3)) || .15, bx = lerp(m.x - 28 * corpo.f, xs, s(.7, 1.5)), by = lerp(m.y + 74, ys, k) - Math.sin(k * Math.PI) * 40, calma = t > 3 && t < 5, am = amarrando;
    const tira = s(1.7, 2.4), limpa = s(2.4, 2.9) * (1 - s(5.2, 6)), lenco = t < 2.1 || am > .7, sg = s(1.1, 1.6), esf = Math.sin(t * 7) * 7 * limpa * (calma || t < 5 ? 1 : 0);
    const p = { t: agora * (calma ? .25 : 1), lenco, pano: !lenco, vento: 2.8, caudaAng: 2.9, boca: 'riso', olhar: { x: .1, y: .1 }, pe1: { x: lerp(14, 38, sg), y: lerp(56, 24, sg), a: lerp(.3, -.35, sg) }, pe2: { x: lerp(-10, -27, sg), y: lerp(58, 25, sg), a: lerp(.3, -2.7, sg) }, jo1: -1, jo2: 1, braco2: { x: -25, y: 17 } };
    let mx = lerp(28, 29, sg), my = lerp(-74, 14, sg); if (tira) { mx = lerp(mx, 14, tira); my = lerp(my, -18, tira); } if (limpa) { mx = lerp(mx, 14 + esf, limpa); my = lerp(my, -60, limpa); } if (t > 5.2) { const z = s(5.2, 6); mx = lerp(mx, 27, z); my = lerp(my, 15, z); }
    if (am) { mx = lerp(mx, 10, am); my = lerp(my, -16, am); p.braco2 = { x: lerp(-25, -9, am), y: lerp(17, -15, am) }; p.pisca = am > .5; }
    if (t < .35) { mx = 28; my = (m.y - by); } p.braco = { x: mx, y: my };
    if (pedrinha && t < 7.4) { const dx = (pedrinha.x - bx) * f, dy = pedrinha.y - by; p.olhar = { x: grampo(dx / 60, -1, 1), y: grampo(dy / 70, -.3, 1) }; p.boca = 'reta'; } else if (t > 7.4) { p.olhar = { x: .75, y: -.35 }; p.pisca = p.pisca || agora % 4.3 < .13; }
    if (t < 1.6) p.boca = 'aberta';
    c.save(); c.translate(bx, by); c.scale(Math.abs(f) < .15 ? .15 : f, 1); macaco(c, p); c.restore();
  }

  // ---- Tamanho, laço e eventos ----
  function medir() {
    const w = innerWidth, h = innerHeight, lw = Math.min(w, h / 1.5); palco.style.width = lw + 'px'; palco.classList.toggle('largo', lw < w); const e = lw / W; H = h / e; S = Math.min(devicePixelRatio || 1, 2.3) * e;
    cv.width = Math.round(lw * S / e); cv.height = Math.round(h * S / e); S = cv.width / W; cen.clear(); ped.clear(); spr.clear(); chao = nuv = nvS = null; if (est !== 'fogueira') camY = m.y - H * CFG.alturaMao;
  }
  let antes = 0, manual = false;
  function laco(t) { const dt = Math.min(.05, (t - antes) / 1000 || 0); antes = t; if (!manual) { if (!pausado) atualizar(dt); desenhar(); } requestAnimationFrame(laco); }
  const px = e => (e.clientX - palco.getBoundingClientRect().left) * W / palco.clientWidth, botao = e => e.target.closest?.('button:not(#comecar),#pausa');
  addEventListener('pointerdown', e => { if (botao(e) || (e.pointerType === 'mouse' && e.button)) return; e.preventDefault(); Som.iniciar(); baixar(px(e), e.pointerId); }, { passive: false });
  addEventListener('pointermove', e => mover(px(e), e.pointerId));
  addEventListener('pointerup', e => { Som.iniciar(); soltar(e.pointerId); }); addEventListener('pointercancel', e => soltar(e.pointerId, true));
  for (const n of ['contextmenu', 'gesturestart', 'selectstart']) addEventListener(n, e => e.preventDefault()); addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  // Teclado: espaço faz o papel do dedo, setas miram
  let seta = 0; addEventListener('keydown', e => { if (e.code === 'Escape' && $('#inicio').hidden && est !== 'cume') return pausar(!pausado); if (e.target.closest?.('button')) return; if (e.code === 'Space' && !e.repeat) { e.preventDefault(); Som.iniciar(); baixar(0, 'k'); } if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { seta = grampo((toque ? arraste : 0) + (e.code === 'ArrowLeft' ? -11 : 11), -85, 85); if (toque) mover(toque.x + seta, 'k'); } });
  addEventListener('keyup', e => { if (e.code === 'Space') soltar('k'); });
  $('#comecar').onclick = e => { if (e.detail === 0 && est === 'fogueira') { Som.iniciar(); chegar(); $('#comecar').blur(); } };
  function pausar(p) { if (p && (est === 'fogueira' || est === 'cume')) return; pausado = p; if (p && toque) { toque = null; carga = 0; } $('#pausa').hidden = !p; }
  $('#bpausa').onclick = () => pausar(true); $('#seguir').onclick = () => pausar(false); $('#largar').onclick = () => { pausar(false); ultima = ''; fogueira(); };
  const ops = () => { for (const b of document.querySelectorAll('[data-op]')) b.setAttribute('aria-pressed', !!salvo[b.dataset.op]); Som.ligar(salvo.musica, salvo.sons); };
  for (const b of document.querySelectorAll('[data-op]')) b.onclick = () => { salvo[b.dataset.op] = !salvo[b.dataset.op]; Som.iniciar(); ops(); salvar(); };
  document.addEventListener('visibilitychange', () => { Som.pausar(document.hidden); if (document.hidden) pausar(true); });
  let tm; addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(medir, 120); });
  medir(); ops(); diario(); fogueira(); veu = 0; requestAnimationFrame(laco);
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
  return {
    relampago() { raio = 1; raioX = 20 + Math.random() * 90; raioS = Math.random() * 1e6; },
    // Só para os testes automáticos
    _: { manual(v) { manual = v; }, passo(dt) { atualizar(dt); }, desenhar, baixar, mover, soltar, get e() { return { est, tEst, m, presa, camY, H, carga, toque, salvo, tempoCume, crono, mundo, gasto, get nevoa() { return nevoa; }, set nevoa(v) { nevoa = v; }, corpo, parts, tFrase }; },
      ir(id) { chegar(); presa = AGARRAS[id]; m.x = presa.x; m.y = presa.y; camY = m.y - H * CFG.alturaMao; setorVisto = setorMax = setorDe(presa.m); veu = 0; ir('preso'); } },
  };
})();
