// Estados: abertura → fogueira → chegada → preso ⇄ ar → (rompendo) → queda → fogueira; e, no topo, cume.
const Jogo = (() => {
  const $ = q => document.querySelector(q), palco = $('#palco'), cv = $('#tela'), c = cv.getContext('2d', { alpha: false });
  const foto = imagem('fogueira.webp'), costas = MACACOS.map(m => imagem(`m/costas-${m.id}.webp`));
  imagem('pedras.webp'); imagem('rocha.webp'); // já vão carregando durante a abertura
  const W = CFG.largura; let H = 800, S = 2, agora = 0;

  // ---- Estatísticas e preferências (só no aparelho) ----
  const CH = 'climbing-monkeys-1';
  const ids = l => l.map(x => x.id), num = (v, a, b) => typeof v === 'number' && v >= a && v <= b ? v : a;
  function limpar(o) { // aceita só o que o jogo conhece: vale para o aparelho e para o código de cópia
    o = o && typeof o === 'object' ? o : {}; const f = Array.isArray(o.fases) ? o.fases : [], antigo = !Array.isArray(o.fases), r = {};
    for (const k of ['recorde', 'quedas', 'cumes', 'saltos', 'prest', 'ganho']) r[k] = Math.floor(num(o[k], 0, 1e7));
    for (const k of ['viuNevoa', 'viuAmarela', 'sabeSaltar', 'sabeAgarrar']) r[k] = !!o[k]; for (const k of ['musica', 'sons']) r[k] = o[k] !== false;
    r.calmo = o.calmo ?? matchMedia('(prefers-reduced-motion:reduce)').matches; r.fruta = o.fruta ? 1 : 0;
    r.fases = FASES.map((_, i) => { const q = f[i] || {}; return { t: num(q.t, 0, 36000), fr: !!q.fr, med: Math.floor(num(q.med, 0, 3)), feita: !!q.feita }; });
    if (antigo && r.cumes) { r.fases[0] = { t: num(o.melhor, 0, 36000), fr: false, med: 0, feita: true }; r.prest = r.ganho = 250; } else if (antigo) r.prest = r.ganho = Math.floor(r.recorde / 100) * 10;
    r.fase = Math.floor(num(o.fase, 0, 6)); if (r.fase && !r.fases[r.fase - 1].feita) r.fase = 0; r.modo = o.modo === 'completa' ? 'completa' : 'fase';
    r.macaco = MACACOS.some(m => m.id === o.macaco && m.pede <= r.ganho) ? o.macaco : 'tico'; r.roupas = (Array.isArray(o.roupas) ? o.roupas : []).filter((x, i, l) => ids(ROUPAS).includes(x) && l.indexOf(x) === i);
    const usados = []; r.veste = (Array.isArray(o.veste) ? o.veste : []).filter(x => { const q = ROUPAS.find(y => y.id === x); return q && r.roupas.includes(x) && !usados.includes(q.lugar) && usados.push(q.lugar); });
    const c = o.corrida, d = o.desafio; r.corrida = c && Number.isInteger(c.f) && c.f >= 0 && c.f < 7 ? { f: c.f, t: num(c.t, 0, 360000), fr: !!c.fr } : null; r.completa = o.completa && num(o.completa.t, 0, 360000) ? { t: o.completa.t, fr: !!o.completa.fr } : null;
    r.desafio = d && Number.isInteger(d.f) && d.f >= 0 && d.f < 8 && num(d.t, 0, 360000) ? { f: d.f, t: d.t, q: ids(MACACOS).includes(d.q) ? d.q : 'tico' } : null; return r;
  }
  const salvo = limpar((() => { try { return JSON.parse(localStorage.getItem(CH)); } catch (e) { return null; } })());
  const salvar = () => { try { localStorage.setItem(CH, JSON.stringify(salvo)); } catch (e) {} };

  // ---- Estado ----
  let verdes = AGARRAS.filter(h => h.rota), ULTIMA = verdes.at(-1);
  let est = 'abertura', tEst = 0, pausado = false;
  const m = { x: verdes[0].x, y: 0, vx: 0, vy: 0 };           // a mão: é ela que obedece à física
  const corpo = { th: 0, vth: 0, est: 0, vest: 0, f: 1, fv: 1, gira: 0 };
  let presa = verdes[0], origem = null, saiu = true, camY = 0, sobra = 0;
  let toque = null, carga = 0, arraste = 0, trava = 0, fechada = 0, susto = 0, tentativa = 0, setorVisto = -1, setorMax = 0, ultimaDur = 99, ultima = '', cansou = 0;
  let veu = 0, veuAlvo = 0, parts = [], raio = 0, raioX = 40, raioS = 1, ventoY = 0, chegouRepetindo = false, tempoCume = 0, amarrando = 0;
  let mundo = 0, crono = 0, correndo = false, nevoa = null, gasto = 0, trincas = 0, tAviso = 0, descansando = false; // nevoa = y do topo da névoa
  let base = 0, comFruta = false, usouFruta = false, segura = null, topoGanho = 0, motivo = '', novos = [];
  const partidas = () => salvo.quedas + salvo.cumes, quem = () => salvo.macaco, completa = () => salvo.modo === 'completa';
  function trocarFase(f) { if (f !== FASE || !verdes.length || verdes[0] !== AGARRAS[0]) { montarFase(f); PAL = palDaFase(f); verdes = AGARRAS.filter(h => h.rota); ULTIMA = verdes.at(-1); limparCaches(); } Som.fase(f); }
  function ganhar(n) { const a = salvo.ganho; salvo.prest += n; salvo.ganho += n; for (const m of MACACOS) if (m.pede > a && m.pede <= salvo.ganho) novos.push(m); }

  function ir(e) { est = e; tEst = 0; }
  function fogueira() {
    ir('fogueira'); toque = null; carga = arraste = 0; parts = []; veu = 1; veuAlvo = 0; corpo.th = corpo.vth = corpo.est = corpo.vest = corpo.gira = 0; m.vx = m.vy = 0;
    $('#hud').hidden = $('#bpausa').hidden = true; $('#cume').hidden = $('#cartao').hidden = true; $('#frase').classList.remove('on'); dica('');
    vendo = MACACOS.findIndex(q => q.id === quem()); Som.fase(completa() ? salvo.corrida?.f || 0 : salvo.fase); $('#inicio').hidden = false; $('#inicio').classList.add('on'); diario(); placa(); if (novos.length) ficha(novos.shift(), true);
  }
  function diario() { // a frase da vez: a queda, o desafio ou a abertura da fase
    const f = completa() ? salvo.corrida?.f || 0 : salvo.fase, d = salvo.desafio, l = [];
    if (ultima) l.push(ultima); else l.push(FASES[f].abre);
    if (d && !ultima) l.push(`<b>Desafio: ${d.f === 7 ? 'subida completa' : 'fase ' + (d.f + 1)} em ${relogio(d.t)}</b>`); else if (detalhe) l.push(`<b>${detalhe}</b>`);
    $('#diario').innerHTML = `<span>${l.join('<br>')}</span>`; // só textos do próprio jogo
  }
  const relogio = s => `${s / 60 | 0}:${String(Math.floor(s % 60)).padStart(2, '0')},${Math.floor(s * 10 % 10)}`;
  function avisar(t, s) { dica(t); tAviso = s; }
  function chegar(depoisDoCume) { // acorda na primeira agarra, tudo zerado
    detalhe = ''; usouFruta = false; topoGanho = 0; segura = verdes[0]; $('#cartao').hidden = true; motivo = ''; if (!completa()) { base = 0; comFruta = false; }
    ir('chegada'); chegouRepetindo = partidas() > 0; presa = verdes[0]; origem = null; saiu = true;
    m.x = presa.x; m.y = presa.y; m.vx = m.vy = 0; Object.assign(corpo, { th: 0, vth: 0, est: 0, vest: 0, f: 1, fv: 1, gira: 0 });
    toque = null; carga = arraste = trava = fechada = susto = tentativa = 0; setorVisto = -1; setorMax = 0; sobra = 0; parts = []; mundo = crono = gasto = trincas = tAviso = 0; correndo = descansando = false; nevoa = null; hc = ''; for (const h of AGARRAS) { h.quebrada = false; h.x = xEm(h, 0); } m.x = presa.x;
    camY = m.y - H * CFG.alturaMao; veu = 1; veuAlvo = 0;
    $('#inicio').hidden = true; $('#cume').hidden = true; $('#hud').hidden = $('#bpausa').hidden = false; hud(true);
    if (depoisDoCume) dica('');
  }
  let detalhe = '', imagensDaFase = [], espera = 0;
  function comecar() { // só sobe quando as pinturas da fase chegaram (ou depois de 6 s, com o que tiver)
    if (est !== 'fogueira' || MACACOS[vendo].pede > salvo.ganho) return; Som.efeito('toque'); if (completa()) { const c = salvo.corrida ||= { f: 0, t: 0, fr: false }; base = c.t; comFruta = c.fr; }
    subir(completa() ? salvo.corrida.f : salvo.fase);
  }
  function subir(f) { trocarFase(f); imagensDaFase = [imagem('pedras.webp'), imagem('rocha.webp'), ATLAS[quem()], ATLAS.comum, ...PAL.map((_, i) => fundo(f, i))]; $('#inicio').hidden = $('#cartao').hidden = $('#cume').hidden = true; if (imagensDaFase.every(pronta)) return chegar(); ir('espera'); espera = 0; dica('Buscando a montanha…'); }
  let tFrase = 0;
  function recado(a, b, seg) { const f = $('#frase'); f.children[0].textContent = a; f.children[1].textContent = b; f.classList.add('on'); tFrase = seg; }
  const frase = (i, seg) => recado(...FASES[FASE].est[i], seg);
  let txtDica = ''; function dica(t) { if (t === txtDica) return; txtDica = t; const d = $('#dica'); if (t) d.firstChild.textContent = t; d.classList.toggle('on', !!t); }
  const milhar = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
  let hs = '', hm = '', hc = ''; function hud(f) { const r = relogio(base + crono); if (f || r !== hc) $('#crono').textContent = hc = r; $('#hud').classList.toggle('fruta', comFruta); const alt = FASE * 1000 + grampo(Math.round(-m.y / CFG.pxPorMetro), 0, 1000), s = String((presa ? setorDe(presa.m) : setorMax) + 1).padStart(2, '0') + ' / 10', t = milhar(alt) + ' m'; if (f || s !== hs) $('#setor').textContent = hs = s; if (f || t !== hm) $('#metros').textContent = hm = t; }

  // ---- Entrada: um polegar ----
  function baixar(x, id) {
    if (pausado) return;
    if (est === 'abertura') { if (tEst > .3) fimAbertura(); return; }
    if (est === 'fogueira') { toque = { id, x, tipo: 'passar' }; return; }
    if (est === 'preso') { if (!toque) { toque = { id, x, tipo: 'mirar' }; carga = 0; arraste = 0; } return; }
    if (est === 'ar') agarrar();
    // chegada, rompendo e queda: o toque é ignorado e não fica pendente
  }
  function mover(x, id) { if (toque && toque.id === id && toque.tipo === 'mirar') { mirar(toque.x - x); /* puxa para trás, como um estilingue */ } else if (toque && toque.id === id && toque.tipo === 'passar') desliza = x - toque.x; }
  function mirar(v) { arraste = v; if (Math.abs(arraste) > 12) corpo.f = Math.sign(arraste); }
  function soltar(id, cancelado) {
    if (!toque || toque.id !== id) return; const t = toque; toque = null;
    if (cancelado) { carga = 0; return; }
    if (t.tipo === 'passar') { if (Math.abs(desliza) > 42) passar(desliza < 0 ? 1 : -1); }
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
    if (h.tipo === 'verde') segura = h; presa = h; const vx = m.vx, vy = m.vy; m.x = pontoDaMao(h, m.x); m.y = h.y; m.vx = m.vy = 0; carga = 0; toque = null;
    corpo.vth = grampo(-vx * .011, -4, 4); corpo.vest = grampo(vy * .28, -120, 170); corpo.f = m.x > 235 ? -1 : 1;
    salvo.sabeAgarrar = true; dica('');
    if (h === ULTIMA) { vencer(); return; }
    ir('preso');
    if (h.tipo === 'verde') { Som.efeito('verde'); folhas(m.x, m.y, 7, '#8cc63a'); }
    else { Som.efeito('amarela'); farelo(h, 5); gasto = trincas = 0; if (!salvo.viuAmarela) { salvo.viuAmarela = true; avisar('Ela vai quebrar: pule logo', 2.4); } }
    const s = setorDe(h.m); setorMax = Math.max(setorMax, s); if (s > setorVisto) { setorVisto = s; frase(s, CFG.tempoFrase); }
  }
  function cair() {
    const alt = grampo(Math.round(-m.y / CFG.pxPorMetro), 0, 999), topo = Math.max(alt, presa ? Math.round(presa.m) : 0, origem ? Math.round(origem.m) : 0);
    toque = null; carga = 0; presa = null; dica(''); susto = 1; topoGanho = Math.max(topoGanho, topo);
    if (salvo.fruta && !usouFruta && segura) { salvo.fruta = 0; usouFruta = comFruta = true; salvar(); ir('resgate'); Som.efeito('fruta'); veuAlvo = 1; motivo = ''; return; }
    ir('queda'); salvo.quedas++; ultimaDur = tentativa; const g = Math.floor(topoGanho / 100) * 10; if (g) ganhar(g);
    salvo.recorde = Math.max(salvo.recorde, FASE * 1000 + topoGanho); if (completa()) { base += crono; salvo.corrida = { f: FASE, t: base, fr: comFruta }; } salvar();
    const l = FOGUEIRA[motivo || 'comum']; ultima = l[Math.random() * l.length | 0]; detalhe = `${milhar(FASE * 1000 + topoGanho)} m, ${FASES[FASE].est[setorDe(topoGanho)][0]}${g ? ` • +${g} de Prestígio` : ''}`; motivo = ''; correndo = false; m.vy = Math.max(m.vy, -60); $('#frase').classList.remove('on');
  }
  function resgatar() { // a fruta devolve à última pedra verde e empurra a névoa para baixo
    presa = segura; origem = null; saiu = true; m.x = presa.x; m.y = presa.y; m.vx = m.vy = 0; Object.assign(corpo, { th: 0, vth: 1.4, est: 0, vest: 0, gira: 0 }); trava = sobra = gasto = trincas = 0; camY = m.y - H * CFG.alturaMao; if (nevoa !== null) nevoa = m.y + CFG.nevoaDistIni * CFG.pxPorMetro; veuAlvo = 0; ir('preso'); Som.efeito('verde'); recado('Fruta garagista', RESGATE[Math.random() * RESGATE.length | 0], 3); hud(true);
  }
  function vencer() {
    correndo = false; nevoa = null; const F = salvo.fases[FASE], novo = !F.t || crono < F.t, primeira = !F.feita, med = CFG.medalhas[FASE].filter(x => crono <= x).length, l = [], d = salvo.desafio; let g = 100 + (primeira ? 150 : 0);
    for (let k = F.med; k < med; k++) g += MEDALHAS[k].premio; F.med = Math.max(F.med, med); F.feita = true; if (novo) { F.t = crono; F.fr = usouFruta; } ganhar(g);
    l.push(`<em>${relogio(crono)}${usouFruta ? FRUTINHA : ''}</em> ${novo ? 'Melhor tempo' : `Melhor: ${relogio(F.t)}`}`); if (med) l.push(`<b>${MEDALHAS[med - 1].nome}</b> ${MEDALHAS[med - 1].texto}`); l.push(`<b>+${g} de Prestígio</b>`);
    let total = null; if (completa()) { base += crono; if (FASE < 6) { salvo.corrida = { f: FASE + 1, t: base, fr: comFruta }; l.push(`Subida completa: ${relogio(base)}`); } else { total = base; const a = salvo.completa; if (!a || base < a.t) salvo.completa = { t: base, fr: comFruta }; salvo.corrida = null; l.push(`<b>Subida completa: ${relogio(base)}</b>`); } crono = 0; }
    if (d && (d.f === FASE && F.t <= d.t || d.f === 7 && total !== null && total <= d.t)) { l.push('<b>Desafio vencido!</b>'); salvo.desafio = null; }
    salvo.cumes++; salvo.recorde = Math.max(salvo.recorde, FASE * 1000 + 1000); if (!completa() && FASE < 6) salvo.fase = FASE + 1; salvar(); ultima = FASES[FASE].fecha; detalhe = '';
    hud(true); ir('cume'); tempoCume = 0; amarrando = 0; toque = null; Som.efeito('verde'); folhas(m.x, m.y, 9, '#8cc63a'); $('#bpausa').hidden = true; $('#frase').classList.remove('on'); dica('');
    $('#ctitulo').textContent = FASE < 6 ? `Fase ${FASE + 1} concluída` : '7.000 m'; $('#cfala').textContent = FASES[FASE].fecha; $('#clista').innerHTML = l.map(x => `<li>${x}</li>`).join(''); $('#cseguir').textContent = FASE < 6 ? `Seguir: ${FASES[FASE + 1].nome}` : 'Voltar à fogueira'; $('#cfogo').hidden = FASE === 6; cartaoDesafio = total !== null ? [7, salvo.completa.t] : [FASE, F.t];
    $('#cume').hidden = false; $('#cume p').classList.remove('on');
  }
  let cartaoDesafio = [0, 0];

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
    if (est !== 'fogueira' && est !== 'cume' && est !== 'abertura' && est !== 'espera') { // pedras móveis e pedras que renascem
      mundo += dt; for (const h of AGARRAS) { if (h.amp) { const x = xEm(h, mundo); if (h === presa) m.x += x - h.x; h.x = x; } if (h.quebrada && (h.volta -= dt) <= 0) h.quebrada = false; }
    }

    if (est === 'abertura' && tEst > 5.4) fimAbertura();
    if (est === 'espera') { veuAlvo = 1; if (imagensDaFase.every(pronta) || (espera += dt) > 6) { dica(''); limparCaches(); chegar(); } }
    if (est === 'resgate' && tEst > .55) resgatar();
    if (est === 'fogueira') { giro += (vendo - giro) * Math.min(1, dt * 9); if (!toque) desliza *= 1 - Math.min(1, dt * 12); }
    if (est === 'chegada' && tEst > (chegouRepetindo ? .85 : 1.1)) { ir('preso'); Som.efeito('verde'); setorVisto = 0; frase(0, ultimaDur < CFG.quedaRapida && partidas() ? 1.8 : CFG.tempoFrase); }
    if (est === 'preso') {
      if (toque) carga += dt;
      const p = carga > CFG.cargaInicio ? impulso(carga, arraste).p : 0, alvo = carga > CFG.cargaInicio ? -10 - 16 * p : 0, incl = carga > CFG.cargaInicio ? -impulso(carga, arraste).a * .35 : 0;
      corpo.vth += (-(corpo.th - incl) * 34 - corpo.vth * 3.6) * dt; corpo.th += corpo.vth * dt; corpo.vest += (-(corpo.est - alvo) * 190 - corpo.vest * 15) * dt; corpo.est += corpo.vest * dt;
      if (est === 'preso') { susto = Math.max(0, susto - dt * 3); if (!salvo.sabeSaltar || !salvo.sabeAgarrar) dica(tEst > .3 ? tEst > 0 && toque ? 'Puxe para trás e solte' : 'Segure, puxe para trás e solte' : ''); }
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
    if (est !== 'fogueira' && est !== 'abertura') { let a = m.y - H * CFG.alturaMao; if (est === 'cume') a = TOPO - H * .74; if (est === 'preso' || est === 'cume') camY += (a - camY) * Math.min(1, dt * (est === 'cume' ? 1.6 : 4.5)); else if (est === 'ar' && a < camY) camY += (a - camY) * Math.min(1, dt * 5.5); }
    if (est === 'preso' || est === 'ar') hud();
    const lar = est === 'fogueira' || est === 'abertura' || est === 'espera', alt = lar ? 0 : grampo(-(camY + H * CFG.alturaMao) / CFG.pxPorMetro, 0, 999.9);
    Som.setor(alt / 100 | 0); Som.ambiente({ pos: alt / 100, fogueira: lar ? 1 : 0, quieto: est === 'cume' && FASE === 6 && tempoCume > 7 && tempoCume < 10 ? 1 : 0, queda: est === 'queda' ? Math.min(1, .25 + tEst / .9) : 0 }, dt);
    if (est === 'preso' && tEst > .5 && !toque && !manual) preparar();
  }
  function subirNevoa(dt) {
    const mao = -m.y / CFG.pxPorMetro, k = grampo(mao / 1000, 0, 1), P = CFG.pxPorMetro;
    if (nevoa === null) { if (est === 'preso' && presa.m >= CFG.nevoaInicio) { nevoa = m.y + CFG.nevoaDistIni * P; Som.efeito('nevoa'); if (!salvo.viuNevoa) { salvo.viuNevoa = true; avisar('A névoa está subindo', 3); } } return; }
    const rep = est === 'preso' && presa.rota && presa.m === CFG.descanso; if (rep && !descansando) avisar('Descanso: a névoa espera', 2.6); descansando = rep; if (rep) return;
    nevoa -= lerp(CFG.nevoaVelMin, CFG.nevoaVelMax, k) * P * dt; nevoa = Math.min(nevoa, m.y + lerp(CFG.nevoaDistIni, CFG.nevoaDistFim, k) * P);
    if (nevoa < m.y + 26 && (est === 'preso' || est === 'ar')) { motivo = 'nevoa'; Som.efeito('nevoa'); cair(); }
  }
  const NEVOA = [['#8f7fae', '#e6dcf2'], ['#a99a78', '#f7ecd2'], ['#a5704e', '#f4d3a6'], ['#4e7a78', '#cfe6da'], ['#6f7f90', '#dfe6ea'], ['#8a3a30', '#f0a070'], ['#5a4a9a', '#cfc6f6']];
  let nvS = null; function desenharNevoa() {
    if (nevoa === null || nevoa > camY + H + 60) return; const y = nevoa - camY, t = salvo.calmo ? agora * .3 : agora;
    if (!nvS) { const [k, x] = tela(300, 130, S); nuvem(x, 150, 90, 1.75, ...NEVOA[FASE], 31); nvS = k; }
    const nv = mistura(...NEVOA[FASE], .55), g = c.createLinearGradient(0, y - 46, 0, y + 70); g.addColorStop(0, alfa(nv, 0)); g.addColorStop(1, alfa(nv, .96)); c.fillStyle = g; c.fillRect(0, y - 46, W, Math.max(0, H - y + 46));
    for (let f = 0; f < 2; f++) for (let k = 0; k < 4; k++) c.drawImage(nvS, (k * 170 + t * (f ? 15 : -11) + 6800 + f * 80) % 680 - 290, y - 34 + f * 34 + Math.sin(t * .9 + k + f) * 6, 300, 130);
    c.fillStyle = nv; c.fillRect(0, y + 116, W, Math.max(0, H - y - 116));
  }
  // No fim de cada fase, um acampamento; aos 7.000 m, a trava: a pedra desce e a plataforma sobe
  let pedraFim = null, plat = 0; const TF = 8.2;
  function atualizarCume(dt) {
    const a = tempoCume, t = tempoCume += dt, passou = k => a < k && t >= k;
    if (passou(.01)) { pedraFim = { x: 158, y: TOPO - 30, vx: 0, vy: 0, a: 0 }; plat = 0; }
    if (FASE < 6) { if (passou(2.3)) { Som.efeito('medalha'); $('#cartao').hidden = false; } return; }
    if (passou(2)) { Som.efeito('trava'); poeira(312, TOPO - 40, 4, '#e8d8c0'); } if (passou(3.3)) Som.efeito('trava'); if (passou(3.6)) Som.efeito('pedrinha');
    if (t > 3.4) { const p = pedraFim; if (p.x > bordaX(TOPO + 12) - 14) p.vx -= 34 * dt; else { p.vy += 240 * dt; p.vx *= 1 - dt * 1.4; } p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.vx * dt / 28; plat = grampo((t - 4.8) / 2.8, 0, 1); plat = plat * plat * (3 - 2 * plat); }
    if (passou(7.6)) { Som.efeito('trava'); Som.fase(0); } if (passou(TF + 4)) $('#cume p').classList.add('on'); if (passou(TF + 9)) { $('#cartao').hidden = false; Som.efeito('medalha'); }
  }

  // ---- Caches de desenho ----
  function limparCaches() { cen.clear(); ped.clear(); spr.clear(); chao = nuv = nvS = null; }
  aoCarregar = () => { for (const k of [cen, ped, spr]) for (const [i, v] of k) if (v.falta || v.cv?.falta) k.delete(i); }; // pintura chegou: redesenha o que saiu sem ela
  let cen = new Map(), ped = new Map(), spr = new Map(), chao = null;
  const HB = () => H + 170;
  const pega = (mapa, k, faz, max) => { let v = mapa.get(k); if (v === undefined) { v = faz(); mapa.set(k, v); if (mapa.size > max) mapa.delete(mapa.keys().next().value); } else { mapa.delete(k); mapa.set(k, v); } return v; };
  const pCen = i => pega(cen, i, () => cenario(i, HB(), Math.min(S, 2)), 3), pPed = n => pega(ped, n, () => pedacoParede(n, S), Math.ceil(H / ALT_PEDACO) + 4), pSpr = h => pega(spr, h.id, () => agarra(h, S), 34);
  function preparar() { // adianta um desenho por quadro enquanto o macaco descansa
    const n = Math.floor(camY / ALT_PEDACO) - 1; if (!ped.has(n)) return pPed(n);
    for (const h of AGARRAS) if (h.y < camY && h.y > camY - 260 && !spr.has(h.id)) return pSpr(h);
    const p = -m.y / CFG.pxPorMetro, i = setorDe(p); if (p % 100 > 45 && i < 9 && !cen.has(i + 1)) pCen(i + 1);
  }
  function fazerChao() { const [k, x] = tela(W, 420, S), r = semente(77 + FASE), f = PAL[0].folha, v = q => mistura(f, q > 0 ? '#d8e070' : '#0e1c22', Math.abs(q)); x.translate(0, 60);
    x.beginPath(); x.moveTo(-5, 14); for (let i = 0; i <= 10; i++) x.quadraticCurveTo(i * 42 - 21, 2 + r() * 10, i * 42, 10 + r() * 6); x.lineTo(410, 400); x.lineTo(-5, 400); x.closePath(); pinta(x, vert(x, 0, 260, [v(.35), v(-.12), v(-.45), v(-.7)]), 3);
    for (let i = 0; i < 70; i++) { const a = r() * W, b = 14 + r() * 60; x.beginPath(); x.moveTo(a, b); x.lineTo(a + 3, b - 8); x.strokeStyle = alfa(v(.6), .5); x.lineWidth = 2; x.stroke(); }
    for (let i = 0; i < 15; i++) moita(x, i * 31 - 16 + r() * 14, 62 + (i % 3) * 38, 44 + r() * 22, [v(-.08), v(-.25), v(-.42)][i % 3], 300 + i, 8);
    const flor = ['#e0402f', '#ff9a3a', '#ffd34a', '#7fe0c0', '#c86a3a', '#ff6a2a', '#b0a0ff'][FASE]; for (const [a, b] of [[44, 74], [352, 92], [306, 58]]) { for (let q = 0; q < 5; q++) { x.save(); x.translate(a, b); x.rotate(q * TAU / 5); elipse(x, 0, -9, 7, 10); pinta(x, flor, 2); x.restore(); } elipse(x, a, b, 3.4, 3.4); pinta(x, '#fff0b0', 1.5); }
    x.setTransform(S, 0, 0, S, 0, 0); guache(x, W, 420, .5); return k; }

  // ---- Clima ---- (nunca muda a física)
  // 0 pássaros, 2 poeira, 3 chuva, 4 brilho no ar, 5 trovoada, 6 neve, 7 estrelas; 10 brasas, 11 vaga-lumes, 12 folhas, 13 fragmentos, 14 pétalas
  const CLIMA = [[0, -1, 2, 3, 4, 5, 6, 7, -1, 0], [0, 4, 0, 4, 2, 4, 0, 4, 2, 7], [2, 2, 4, 0, 4, 2, 2, 4, 0, 7], [-1, 7, -1, 7, -1, -1, 7, 7, -1, 5], [2, 3, 0, 3, 0, 5, 2, 0, 3, 5], [2, 7, 2, 2, 7, 2, 2, 2, 5, 5], [7, 7, 7, 5, 7, 7, 7, 7, 0, 0]],
    FRENTE = [[-1, -1, -1, 3, -1, 5, 6, -1, -1, -1], [14, -1, 14, -1, -1, 14, -1, 14, -1, 14], [-1, 12, -1, -1, -1, -1, 12, -1, -1, 11], [11, 11, 11, 11, -1, 11, -1, 11, 11, 3], [12, 3, 12, 3, 12, 5, 12, 12, 5, 3], [10, 10, 10, 10, 10, 10, 10, 10, 10, 10], [13, 13, 13, 13, 13, 13, 13, 13, 13, -1]];
  const flocos = Array.from({ length: 80 }, (_, i) => [hash(i, 1), hash(i, 2), hash(i, 3)]);
  function climaFundo(e, a, topo) {
    const i = CLIMA[FASE][e]; if (i < 0) return;
    c.save(); c.globalAlpha = a; const t = salvo.calmo ? agora * .25 : agora;
    if (i === 0 || i === 9) { c.strokeStyle = '#4c3040'; c.lineWidth = 2; for (let k = 0; k < 4; k++) { const x = (t * (13 + k * 3) + k * 90) % 260 - 40, y = H * (.2 + k * .05) + Math.sin(t + k) * 7, b = Math.sin(t * 7 + k * 2) * 4; c.beginPath(); c.moveTo(x - 7, y - b); c.quadraticCurveTo(x - 3, y - 2, x, y + 1); c.quadraticCurveTo(x + 3, y - 2, x + 7, y - b); c.stroke(); } }
    if (i === 2 || i === 4) for (let k = 0; k < 16; k++) { const x = (flocos[k][0] * 420 + t * (16 + flocos[k][2] * 22)) % 420 - 10, y = flocos[k][1] * H + Math.sin(t * .8 + k) * 14; elipse(c, x, y, i === 2 ? 14 + flocos[k][2] * 26 : 2.6, i === 2 ? 5 : 1.6, t + k * (i === 4 ? 1 : 0)); c.fillStyle = i === 2 ? 'rgba(255,226,170,.1)' : 'rgba(255,205,150,.8)'; c.fill(); }
    if (i === 5 && raio > 0) { const r = semente(raioS), g = c.createRadialGradient(raioX, H * .2, 5, raioX, H * .2, 170); g.addColorStop(0, `rgba(205,212,255,${raio * .5})`); g.addColorStop(1, 'rgba(160,170,255,0)'); c.fillStyle = g; c.fillRect(-100, 0, 400, H * .6); if (raio > .35) { c.beginPath(); let x = raioX, y = H * .1; c.moveTo(x, y); while (y < H * .46) { x += (r() - .5) * 28; y += 9 + r() * 16; c.lineTo(x, y); if (r() > .8) { c.lineTo(x + (r() - .5) * 46, y + 24); c.moveTo(x, y); } } c.strokeStyle = 'rgba(180,185,255,.5)'; c.lineWidth = 6; c.stroke(); c.strokeStyle = '#f4f3ff'; c.lineWidth = 2; c.stroke(); } }
    if (i === 7) for (let k = 0; k < 26; k++) { const z = .5 + .5 * Math.sin(t * (1 + flocos[k][2] * 2) + k * 2); elipse(c, flocos[k][0] * 190, flocos[k][1] * H * .5, .7 + z * 1.4, .7 + z * 1.4); c.fillStyle = `rgba(255,248,255,${.25 + z * .7})`; c.fill(); }
    c.restore();
  }
  function climaParede(e, a) { // na frente da parede e atrás da mão
    const i = FRENTE[FASE][e]; if (i < 0) return;
    c.save(); c.globalAlpha = a; const t = salvo.calmo ? agora * .4 : agora, f = salvo.calmo ? .4 : 1;
    if (i === 3 || i === 5) { c.strokeStyle = i === 3 ? 'rgba(205,232,240,.5)' : 'rgba(170,185,240,.26)'; c.lineWidth = 1.6; c.beginPath(); for (let k = 0; k < (i === 3 ? 74 : 34) * f; k++) { const [u, v, w] = flocos[k], y = (v + t * (1.1 + w * .5)) % 1 * (H + 60) - 40, x = (u * 460 - y * .16 + 460) % 460 - 10; c.moveTo(x, y); c.lineTo(x - 4, y + 22 + w * 15); } c.stroke(); }
    if (i === 6) { c.fillStyle = 'rgba(255,255,255,.88)'; c.beginPath(); for (let k = 0; k < 70 * f; k++) { const [u, v, w] = flocos[k], y = (v + t * (.05 + w * .06)) % 1 * (H + 20) - 10, x = (u * 440 + Math.sin(t * .7 + k) * 20 + t * 14) % 430 - 10, r = 1 + w * 2.2; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill(); }
    if (i >= 10) for (let k = 0; k < (i === 13 ? 15 : 26) * f; k++) { const [u, v, w] = flocos[k];
      if (i === 10) { const q = (v + t * (.07 + w * .1)) % 1, x = (u * 440 + Math.sin(t * 1.3 + k) * 22 + 400) % 420 - 10; elipse(c, x, H * (1.03 - q * 1.05), 1 + w * 1.8, 1 + w * 1.8); c.fillStyle = `rgba(255,${120 + w * 100 | 0},50,${(1 - q) * .9})`; c.fill(); }
      else if (i === 11) { const x = u * 400 + Math.sin(t * .5 + k * 2) * 34, y = v * H + Math.cos(t * .4 + k) * 30, b = Math.max(0, Math.sin(t * (.9 + w) + k * 3)); if (b < .05) continue; elipse(c, x, y, 9, 9); c.fillStyle = `rgba(210,255,110,${b * .16})`; c.fill(); elipse(c, x, y, 1.9, 1.9); c.fillStyle = `rgba(240,255,170,${b})`; c.fill(); }
      else if (i === 13) { const x = u * 420 - 10 + Math.sin(t * .3 + k) * 10, y = ((v - t * (.006 + w * .012)) % 1 + 1) % 1 * (H + 60) - 30, r = 2.5 + w * 6; c.save(); c.translate(x, y); c.rotate(t * .25 * (k % 2 ? 1 : -1) + k); poli(c, [[-r, -r * .3], [r * .1, -r], [r, .1 * r], [r * .2, r * .8]]); pinta(c, k % 3 ? '#8f84c8' : '#c9b8ff', 1.4, '#1a1238'); c.restore(); }
      else { const y = (v + t * (.045 + w * .05)) % 1 * (H + 40) - 20, x = ((u * 460 + t * (14 + w * 16) + Math.sin(t * 1.1 + k) * 26) % 460 + 460) % 460 - 25; c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.6 + k) * 1.3 + k); elipse(c, 0, 0, i === 12 ? 5.4 : 3.8, i === 12 ? 2.4 : 2.2); pinta(c, (i === 12 ? ['#d8702a', '#e8a03a', '#b8482a'] : ['#ffe0ea', '#ffc0d0', '#fff6e0'])[k % 3], i === 12 ? 1 : 0); c.restore(); } }
    c.restore();
  }
  let nuv = null; function nuvensFrente(a) { // setor 9: nuvens abaixo dos pés
    if (!nuv) { const [k, x] = tela(300, 130, S); nuvem(x, 150, 86, 1.7, '#aeb8ca', '#f8fafc', 12); nuv = k; }
    c.save(); c.globalAlpha = a * .92; for (let k = 0; k < 5; k++) { const x = (k * 130 + agora * (salvo.calmo ? 2 : 7) * (1 + k % 2 * .5)) % 640 - 260; c.drawImage(nuv, x, H - 92 + (k % 2) * 24, 300, 130); } c.restore(); }

  // ---- Quadro ----
  function desenhar() {
    c.setTransform(S, 0, 0, S, 0, 0); c.globalAlpha = 1; c.lineJoin = c.lineCap = 'round';
    if (est === 'fogueira' || est === 'abertura' || est === 'espera') desenharFogueira(); else desenharParede();
    if (veu > .002) { c.fillStyle = `rgba(244,222,205,${grampo(veu, 0, 1)})`; c.fillRect(0, 0, W, H); }
  }
  function desenharFogueira() {
    const t = agora, k = Math.max(W / 361, H / 652), iw = 361 * k, ih = 652 * k, X = grampo(W / 2 - 150 * k, W - iw, 0), Y = (H - ih) * .9 - grampo((840 - H) * .5, 0, 64); c.fillStyle = '#2c1a16'; c.fillRect(0, 0, W, H);
    if (pronta(foto)) c.drawImage(foto, X, Y, iw, ih);
    const fx = X + 277 * k, fy = Y + 473 * k, p = .5 + .25 * Math.sin(t * 9) + .15 * Math.sin(t * 23) + .1 * Math.sin(t * 5.1); // luz viva sobre a pintura
    c.save(); c.globalCompositeOperation = 'lighter'; let g = c.createRadialGradient(fx, fy, 4, fx, fy, 150 * k); g.addColorStop(0, `rgba(255,150,50,${.16 + p * .2})`); g.addColorStop(.35, `rgba(255,110,40,${.05 + p * .08})`); g.addColorStop(1, 'rgba(255,90,30,0)'); c.fillStyle = g; c.fillRect(0, fy - 150 * k, W, 300 * k);
    for (let i = 0; i < 7; i++) { const q = (t * (.9 + i * .07) + i / 7) % 1, x = fx + Math.sin(i * 2.4 + t * 3) * 9 * (1 - q) * k, y = fy + (9 - q * 50) * k, r = (10 * (1 - q) + 1.5) * k; g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,${200 - q * 110 | 0},70,${.5 * (1 - q)})`); g.addColorStop(1, 'rgba(255,80,10,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 0; i < (salvo.calmo ? 4 : 13); i++) { const [u, v, w] = flocos[i], q = (t * (.13 + w * .12) + v) % 1, x = fx + (u - .5) * 26 * k + Math.sin(t * 1.4 + i * 2) * 16 * q * k - q * 34 * k, y = fy - q * 210 * k; elipse(c, x, y, 1.2 + w * 1.3, 1.2 + w * 1.3); c.fillStyle = `rgba(255,${170 + w * 60 | 0},90,${(1 - q) * .95})`; c.fill(); }
    c.restore();
    macacosNaFogueira(X, Y, k);
    // neblina passando no vale
    if (!salvo.calmo) for (let i = 0; i < 3; i++) { const x = (t * (5 + i * 2) + i * 210) % 640 - 200, y = Y + (268 + i * 32) * k; g = c.createRadialGradient(x, y / .25, 0, x, y / .25, 130); g.addColorStop(0, 'rgba(255,225,235,.2)'); g.addColorStop(1, 'rgba(255,225,235,0)'); c.save(); c.scale(1, .25); c.fillStyle = g; c.fillRect(x - 130, y / .25 - 130, 260, 260); c.restore(); }
    const fim = Math.min(H, Y + ih); g = c.createLinearGradient(0, fim - 190, 0, fim); g.addColorStop(0, 'rgba(44,26,22,0)'); g.addColorStop(1, fim < H ? '#2c1a16' : 'rgba(44,23,18,.55)'); c.fillStyle = g; c.fillRect(0, fim - 190, W, 190);
  }
  const vultos = [];
  function deCostas(j, X, Y, k, a, esc = 1, nitido = 1) { // o macaco sentado respira devagar
    const im = costas[j]; if (!pronta(im) || a <= 0) return; const preso_ = MACACOS[j].pede > salvo.ganho, r = 1 + Math.sin(agora * 1.25) * (salvo.calmo ? .004 : .011); let q = im;
    if (preso_) { if (!vultos[j]) { const [v, z] = tela(im.naturalWidth, im.naturalHeight, 1); z.drawImage(im, 0, 0); z.globalCompositeOperation = 'source-atop'; z.fillStyle = 'rgba(38,22,44,.93)'; z.fillRect(0, 0, v.width, v.height); vultos[j] = v; } q = vultos[j]; }
    c.save(); c.globalAlpha = a; c.translate(X + (18 + 105) * k, Y + (235 + 285) * k); c.scale(k * esc, k * esc * r); c.translate(-105, -285); c.save(); c.translate(0, 0); c.drawImage(q, 0, 0, 210, 295); c.restore(); if (!preso_ && salvo.veste.length) vestirCostas(c, MACACOS[j].id, salvo.veste, agora); c.restore();
  }
  function macacosNaFogueira(X, Y, k) {
    if (est !== 'abertura') { const g = giro - desliza / 230; for (let j = 0; j < MACACOS.length; j++) { const d = j - g; if (Math.abs(d) < 1) deCostas(j, X + d * 250 * k, Y - Math.abs(d) * 6 * k, k, 1 - Math.abs(d) ** 2, 1 - Math.abs(d) * .12); } return; }
    // Abertura: chega, ajeita o cabo junto da pedra, senta, respira
    const t = tEst, s = (a, b) => { const q = grampo((t - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); }, anda = s(0, 1.1), agacha = s(.95, 1.4) * (1 - s(1.9, 2.3)), senta = s(2, 2.9), a = 1 - s(2.5, 3), j = MACACOS.findIndex(m => m.id === quem());
    if (a > 0 && pronta(ATLAS[quem()])) { const pa = Math.sin(t * 11) * (1 - s(.95, 1.15)), x = lerp(-70, 122, anda), y = lerp(410, 456, senta) + agacha * 26 - Math.abs(pa) * 4;
      c.save(); c.globalAlpha = a; c.translate(X + x * k, Y + y * k); c.scale(1.72 * k, 1.72 * k); macaco(c, { t: agora, quem: quem(), roupa: salvo.veste, vento: 2.9, caudaAng: 2.7, boca: 'riso', olhar: { x: .5, y: lerp(-.2, .6, agacha) }, braco: { x: lerp(24 - pa * 14, 40, agacha), y: lerp(28, 38, agacha) + Math.sin(t * 13) * 5 * agacha }, braco2: { x: -20 + pa * 14, y: 28 }, pe1: { x: 12 + pa * 17, y: lerp(58 - Math.max(0, pa) * 7, 30, Math.max(senta, agacha * .5)) }, pe2: { x: -9 - pa * 17, y: lerp(58 - Math.max(0, -pa) * 7, 30, Math.max(senta, agacha * .5)) } }); c.restore(); }
    deCostas(j, X, Y, k, s(2.35, 2.85));
    const esc = 1 - s(2.6, 4.2); if (esc > 0) { c.fillStyle = `rgba(30,16,44,${esc * .52})`; c.fillRect(0, 0, W, H); } // a montanha aparece quando ele respira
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
    if (est === 'cume') FASE === 6 ? macacoFinal() : macacoCume(); else if (est !== 'resgate' || veu < .9) desenharMacaco(perto);
    for (const p of parts) { const a = 1 - p.t / p.vida; c.save(); c.translate(p.x, p.y); c.globalAlpha = Math.min(1, a * 2); if (p.tipo === 2) { c.globalAlpha = a * .5; elipse(c, 0, 0, p.r * (2 - a), p.r * (2 - a)); pinta(c, p.cor); } else { c.rotate(p.a + p.t * 6); if (p.tipo === 1) { elipse(c, 0, 0, p.r * 1.3, p.r * .6); pinta(c, p.cor, 1.2); } else { poli(c, [[-p.r, 0], [0, -p.r], [p.r, .3 * p.r], [0, p.r]]); pinta(c, p.cor, 1.6); } } c.restore(); }
    c.restore();
    desenharNevoa();
    if (FASE === 0 && (i === 8 || (i === 7 && mix))) nuvensFrente(i === 8 ? 1 - mix : mix);
    if (est === 'queda' && !salvo.calmo) { c.strokeStyle = 'rgba(255,248,230,.5)'; c.lineWidth = 2; c.beginPath(); for (let k = 0; k < 18; k++) { const [u, v] = flocos[k], y = H - ((v + tEst * 2.4) % 1) * (H + 120); c.moveTo(u * W, y); c.lineTo(u * W, y + 40 + 60 * tEst); } c.stroke(); }
  }
  function arco_() { // os pontos saem da mesma física do salto
    const i = impulso(carga, arraste), o = { x: m.x, y: m.y, vx: i.vx, vy: i.vy }; let n = 0; const total = (.75 + .4 * i.p) / PASSO;
    for (let k = 1; k < total; k++) { passoFisica(o); if (k % 6 === 0 && ++n > 1) { const r = 3.9 - 2 * k / total; elipse(c, o.x, o.y, r + 1.3, r + 1.3); c.fillStyle = 'rgba(44,23,18,.5)'; c.fill(); elipse(c, o.x, o.y, r, r); c.fillStyle = '#fff6da'; c.fill(); } }
  }
  function desenharMacaco(perto) {
    const t = agora, f = Math.abs(corpo.fv) < .15 ? .15 * (Math.sign(corpo.fv) || 1) : corpo.fv, d = 74 + corpo.est, p = { t, quem: quem(), roupa: salvo.veste, braco: { x: 28, y: -d }, mao: 'fechada', olhar: { x: .5, y: -.8 }, boca: 'riso' };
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
    if (FASE < 6) { pedraRedonda(c, 330, y - 39, 41, PAL[9].rocha, PAL[9].luz, PAL[9].som); c.save(); c.translate(192, y - 4); c.scale(1.15, 1.15); CENA(c, FASE, 9); c.restore(); return; }
    // A última estação: poste, roldana, trava, banco, contrapeso e plataforma
    const P = (pts, cor, l = 2.4) => { poli(c, pts); pinta(c, cor, l); }, fio = (...p) => { poli(c, p, false); c.strokeStyle = OUT; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = '#e0bc78'; c.lineWidth = 2.2; c.stroke(); }, q = pedraFim || { x: 158, y: y - 38, a: 0 }, t = est === 'cume' ? tempoCume : 0, py = lerp(y + 560, y - 2, plat), gira = (q.x + q.y) * .06;
    if (plat > 0) { fio([28, y - 132], [28, py - 34]); fio([72, y - 132], [72, py - 34]); P([[4, py], [100, py], [96, py + 13], [8, py + 13]], '#a86a3a', 2.8); for (const x of [6, 94]) P([[x, py], [x, py - 36], [x + 5, py - 36], [x + 5, py]], '#7a4826', 2); fio([8, py - 32], [97, py - 32]); }
    P([[312, y], [312, y - 144], [324, y - 144], [324, y]], '#7a4826'); P([[20, y - 142], [330, y - 142], [330, y - 131], [20, y - 131]], '#a86a3a'); P([[290, y - 131], [312, y - 104], [312, y - 118], [302, y - 131]], '#7a4826', 2);
    for (const x of [50, 118]) { elipse(c, x, y - 128, 13, 13); pinta(c, '#e0a83a', 2.6); c.beginPath(); for (let k = 0; k < 3; k++) { const a = gira + k * TAU / 6; c.moveTo(x - Math.cos(a) * 10, y - 128 - Math.sin(a) * 10); c.lineTo(x + Math.cos(a) * 10, y - 128 + Math.sin(a) * 10); } c.strokeStyle = OUT; c.lineWidth = 1.8; c.stroke(); }
    if (q.y < y + 700) { fio([118, y - 118], [q.x, q.y - 24]); c.save(); c.translate(q.x, q.y); c.rotate(q.a); pedraRedonda(c, 0, 0, 30, '#a8948c', '#eecbb0', '#5d4654'); c.restore(); }
    P([[300, y - 62], [336, y - 62], [336, y - 34], [300, y - 34]], '#5a5f6c'); if (t > 2) P([[290, y - 53], [326, y - 53], [326, y - 44], [290, y - 44]], '#b0b6c0', 2); { const u = t < 3.3 ? 0 : 22; P([[316, y - 78 - u], [321, y - 78 - u], [321, y - 48 - u], [316, y - 48 - u]], '#e0a83a', 2); elipse(c, 318.5, y - 80 - u, 5, 5); pinta(c, '#e0a83a', 2); }
    P([[342, y - 26], [398, y - 26], [398, y - 19], [342, y - 19]], '#a86a3a'); P([[347, y - 19], [352, y - 19], [352, y], [347, y]], '#7a4826', 2); P([[388, y - 19], [393, y - 19], [393, y], [388, y]], '#7a4826', 2); if (t > 7.4) { P([[356, y - 28], [378, y - 32], [382, y - 27], [360, y - 24]], '#fbeed0', 1.8); }
  }
  function macacoFinal() { // encaixa a trava, puxa o pino, olha a pedra descer, deixa a ordem no banco e senta
    const t = tempoCume, s = (a, b) => { const q = grampo((t - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); }, sobe = s(.2, 1.2), sg = s(TF, TF + .8), vai = s(6.5, 7), volta = s(7.6, TF), pe = TOPO - 50;
    const x = lerp(lerp(lerp(m.x - 28 * corpo.f, 270, sobe), 318, vai), 222, volta), y = lerp(lerp(m.y + 74, pe, sobe) - Math.sin(sobe * Math.PI) * 40, TOPO - 27, sg), f = t < 3.7 ? 1 : t < 6.4 ? -1 : t < 7.6 ? 1 : -1, passo = Math.sin(t * 11) * (vai * (1 - vai) + volta * (1 - volta)) * 4, sol = s(TF + 1.6, TF + 2.6);
    const trava_ = s(1.2, 1.9) * (1 - s(3.6, 3.9)), pino = s(2.6, 3) * (1 - s(3.6, 3.9)), poe = s(6.9, 7.3) * (1 - s(7.5, 7.7));
    const p = { t: agora, quem: quem(), roupa: salvo.veste, vento: 2.8, caudaAng: 2.9, lenco: sol < .7, pano: sol >= .7, boca: t > TF ? 'riso' : 'reta', olhar: { x: .4, y: t < 3.6 ? .1 : t < 6.4 ? grampo((pedraFim?.y - y) / 120, -.2, .9) : -.1 }, pe1: { x: lerp(14 + passo * 16, 38, sg), y: lerp(57, 24, sg) }, pe2: { x: lerp(-12 - passo * 16, -27, sg), y: lerp(57, 25, sg) }, jo1: -1, jo2: sg > .5 ? 1 : -1, braco2: { x: -25, y: 17 } };
    let mx = lerp(28, 26, sobe), my = lerp(-74, 24, sobe); if (trava_) { mx = lerp(mx, 36, trava_); my = lerp(my, -2, trava_); } if (pino) { mx = lerp(mx, 44, pino); my = lerp(my, -30 - 22 * s(3.2, 3.5), pino); } if (poe) { mx = lerp(mx, 42, poe); my = lerp(my, 24, poe); } if (sg) { mx = lerp(mx, 29, sg); my = lerp(my, 14, sg); } const am = s(TF + 1.2, TF + 1.9) * (1 - s(TF + 2.4, TF + 3.1)); if (am) { mx = lerp(mx, 12, am); my = lerp(my, -18, am); } p.braco = { x: mx, y: my }; p.pisca = agora % 4.3 < .13 || am > .6;
    c.save(); c.translate(x, y); c.scale(f, 1); macaco(c, p); c.restore();
  }
  function macacoCume() { // sobe, senta e descansa ao lado da pedra
    const t = tempoCume, s = (a, b) => { const q = grampo((t - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); }, k = s(.35, 1.5), sg = s(1.1, 1.6), f = lerp(corpo.f, -1, s(.9, 1.3)) || .15, x = lerp(m.x - 28 * corpo.f, 258, s(.7, 1.5)), y = lerp(m.y + 74, TOPO - 27, k) - Math.sin(k * Math.PI) * 40;
    const p = { t: agora, quem: quem(), roupa: salvo.veste, vento: 2.8, caudaAng: 2.9, boca: t < 1.6 ? 'aberta' : 'riso', olhar: { x: .5, y: -.3 }, pe1: { x: lerp(14, 38, sg), y: lerp(56, 24, sg) }, pe2: { x: lerp(-10, -27, sg), y: lerp(58, 25, sg) }, jo1: -1, jo2: 1, braco2: { x: -25, y: 17 }, braco: t < .35 ? { x: 28, y: m.y - y } : { x: lerp(28, 29, sg), y: lerp(-74, 14, sg) }, pisca: t > 2 && agora % 4.3 < .13 };
    c.save(); c.translate(x, y); c.scale(Math.abs(f) < .15 ? .15 : f, 1); macaco(c, p); c.restore();
  }

  // ---- Fogueira: escolher macaco, fases, oficina e ajustes ----
  let vendo = 0, giro = 0, desliza = 0;
  const FRUTINHA = '<svg class="ic" role="img" aria-label="com fruta"><use href="#fruta"/></svg>', ARRUELA = '<svg class="ic" role="img" aria-label="Prestígio"><use href="#arruela"/></svg>';
  function fimAbertura() { ir('fogueira'); giro = vendo; $('#legenda').classList.remove('on'); $('#inicio').classList.add('on'); if (novos.length) ficha(novos.shift(), true); }
  function passar(d) { const v = grampo(vendo + d, 0, MACACOS.length - 1); if (v === vendo) return; giro -= desliza / 230; desliza = 0; vendo = v; Som.efeito('toque'); if (MACACOS[v].pede <= salvo.ganho) { salvo.macaco = MACACOS[v].id; salvar(); } placa(); }
  function placa() {
    const q = MACACOS[vendo], falta = q.pede - salvo.ganho, f = completa() ? salvo.corrida?.f || 0 : salvo.fase; $('#qnome').textContent = falta > 0 ? '???' : q.nome; $('#qoficio').textContent = falta > 0 ? `Faltam ${milhar(falta)} de Prestígio` : q.oficio; $('#qantes').disabled = !vendo; $('#qdepois').disabled = vendo === MACACOS.length - 1;
    const b = $('#comecar'); b.disabled = falta > 0; b.innerHTML = falta > 0 ? 'Ainda não chegou' : `Subir<small>${completa() ? 'Subida completa • ' : ''}Fase ${f + 1}: ${FASES[f].nome}</small>`; $('#saldo').innerHTML = `${ARRUELA}${milhar(salvo.prest)}${salvo.fruta ? FRUTINHA : ''}`;
  }
  $('#qantes').onclick = () => passar(-1); $('#qdepois').onclick = () => passar(1); $('#qual').onclick = () => { if (MACACOS[vendo].pede <= salvo.ganho) ficha(MACACOS[vendo]); };
  const painel = (titulo, html) => { $('#ptitulo').textContent = titulo; $('#pcorpo').innerHTML = html; $('#pcorpo').scrollTop = 0; $('#painel').hidden = false; $('#pfechar').focus({ preventScroll: true }); };
  const fechar = () => { $('#painel').hidden = true; previa = null; if (est === 'fogueira') { placa(); diario(); if (novos.length) ficha(novos.shift(), true); } };
  $('#pfechar').onclick = fechar; let previa = null;
  function ficha(q, novo) { painel(novo ? 'Chegou mais um!' : q.nome, `<div class="ficha"><img src="assets/m/frente-${q.id}.webp" alt=""><h3>${novo ? q.nome : ''}</h3><b>${q.oficio}</b><p>${q.texto}</p>${novo ? `<button class="grande" data-f="usar" data-v="${q.id}">Subir com ${q.nome}</button>` : ''}</div>`); if (novo) Som.efeito('medalha'); }
  function fases() {
    const estrela = n => MEDALHAS.map((m, i) => `<i class="${i < n ? 'on' : ''}" title="${m.nome}"></i>`).join('');
    painel('Fases', FASES.map((f, i) => { const s = salvo.fases[i], aberta = !i || salvo.fases[i - 1].feita; return `<div class="linha ${!completa() && salvo.fase === i ? 'sel' : ''} ${aberta ? '' : 'fechada'}"><button data-f="fase" data-v="${i}" ${aberta ? '' : 'disabled'}><b>${i + 1}. ${f.nome}</b><span>${milhar(i * 1000)} a ${milhar(i * 1000 + 1000)} m • modo ${f.modo.toLowerCase()}</span><span class="tempo">${s.t ? `${relogio(s.t)}${s.fr ? FRUTINHA : ''}` : aberta ? 'Sem tempo ainda' : 'Termine a fase anterior'}</span><span class="meds" aria-label="${s.med} de 3 medalhas">${estrela(s.med)}</span></button>${s.t ? `<button class="mini" data-f="desafiar" data-v="${i}">Desafiar</button>` : ''}</div>`; }).join('')
      + `<div class="linha ${completa() ? 'sel' : ''}"><button data-f="fase" data-v="7"><b>Subida completa</b><span>As sete fases seguidas, 0 a 7.000 m. Caiu, volta ao começo da fase e o relógio continua.</span><span class="tempo">${salvo.completa ? `Melhor: ${relogio(salvo.completa.t)}${salvo.completa.fr ? FRUTINHA : ''}` : ''}${salvo.corrida ? `${salvo.completa ? '<br>' : ''}Em andamento: fase ${salvo.corrida.f + 1}, ${relogio(salvo.corrida.t)}` : ''}</span></button>${salvo.completa ? '<button class="mini" data-f="desafiar" data-v="7">Desafiar</button>' : ''}</div>${salvo.corrida ? '<button class="solto" data-f="zerar">Recomeçar a subida completa do zero</button>' : ''}<h3>Medalhas de tempo</h3>${FASES.map((f, i) => `<p class="fina">${i + 1}. ${CFG.medalhas[i].map((t, k) => `${MEDALHAS[k].nome} ${relogio(t).slice(0, -2)}`).join(' • ')}</p>`).join('')}`);
  }
  function oficina(rolar = 0) {
    painel('Oficina', `<div class="vitrine"><canvas id="previa" width="440" height="400" aria-label="Seu macaco com a roupa"></canvas><p><span class="moeda">${ARRUELA}${milhar(salvo.prest)}</span>Cada 100 m rende 10. Fase nova e medalhas rendem mais. Gastar não tranca nenhum macaco.</p></div>
      <div class="peca"><span class="desenho">${FRUTINHA}</span><div><b>${FRUTA.nome}</b><p>${FRUTA.texto} O tempo sai marcado com a fruta.</p></div><button data-f="fruta" ${salvo.fruta || salvo.prest < FRUTA.preco ? 'disabled' : ''}>${salvo.fruta ? 'Na bolsa' : ARRUELA + FRUTA.preco}</button></div>`
      + ROUPAS.map(r => { const tem = salvo.roupas.includes(r.id), usa = salvo.veste.includes(r.id); return `<div class="peca ${r.tipo === 'Lendária' ? 'lenda' : r.tipo === 'Rara' ? 'rara' : ''}"><canvas class="desenho" width="144" height="144" data-r="${r.id}"></canvas><div><b>${r.nome}</b><small>${r.tipo}</small><p>${r.texto}</p></div><button data-f="${tem ? 'vestir' : 'comprar'}" data-v="${r.id}" aria-pressed="${usa}" ${!tem && salvo.prest < r.preco ? 'disabled' : ''}>${tem ? usa ? 'Tirar' : 'Vestir' : ARRUELA + r.preco}</button></div>`; }).join(''));
    const Z = { cabeca: [0, -44, 1.7], olhos: [2, -36, 2.3], corpo: [0, 2, 1.9], pulso: [-20, 14, 2.6], cinto: [4, 10, 2.3], pernas: [0, 42, 2], costas: [-14, 6, 1.25], peito: [-6, -4, 3] };
    for (const k of document.querySelectorAll('[data-r]')) { const r = ROUPAS.find(r => r.id === k.dataset.r), x = k.getContext('2d'), [a, b, e] = Z[r.lugar]; x.translate(72, 72); x.scale(e, e); x.translate(-a, -b); macaco(x, { ...POSE, t: 1, quem: quem(), roupa: [r.id] }); }
    previa = $('#previa').getContext('2d'); $('#pcorpo').scrollTop = rolar;
  }
  const POSE = { braco: { x: 27, y: 20 }, braco2: { x: -27, y: 21 }, pe1: { x: 13, y: 58 }, pe2: { x: -11, y: 58 }, olhar: { x: .4, y: -.3 }, boca: 'riso', vento: 2.85, caudaAng: 2.7 };
  function desenharPrevia() { previa.setTransform(1, 0, 0, 1, 0, 0); previa.clearRect(0, 0, 440, 400); previa.translate(236, 232); previa.scale(2.3, 2.3); macaco(previa, { ...POSE, t: agora, quem: quem(), roupa: salvo.veste, pisca: agora % 3.7 < .12 }); }
  function ajustes() {
    painel('Ajustes', `<div class="ops">${OPS}</div><h3>Como jogar</h3><p><b>Pular:</b> segure, puxe o dedo para trás e solte. Puxou para a esquerda, ele salta para a direita. Quanto mais tempo segurando, mais longe.</p><p><b>Agarrar:</b> no ar, toque quando a mão alcançar a pedra.</p><p><b>Verde</b> segura sempre. <b>Amarela</b> quebra em pouco tempo e depois nasce de novo. <b>Vermelha</b> tem espinho.</p><p><b>Névoa:</b> começa a subir aos 100 m de cada fase e espera na pedra dos 500 m.</p>
      <h3>Guardar o progresso</h3><p>Tudo fica só neste aparelho. Copie o código para guardar ou levar para outro.</p><textarea id="codigo" rows="3" aria-label="Código do progresso" spellcheck="false" autocapitalize="off"></textarea><div class="dupla"><button data-f="copiar">Copiar meu código</button><button data-f="colar">Usar este código</button></div><p id="caviso" role="status"></p>`); ops();
  }
  const URL_JOGO = 'https://eukadubrown-bot.github.io/climbing-monkeys/';
  async function desafiar(f, t) {
    const url = `${URL_JOGO}?desafio=${f}.${Math.ceil(t * 10)}.${quem()}`, text = `Fiz ${f === 7 ? 'a subida completa' : `a fase ${f + 1} (${FASES[f].nome})`} do Climbing Monkeys em ${relogio(t)}. Bate esse tempo?`;
    try { if (navigator.share) { await navigator.share({ title: 'Climbing Monkeys', text, url }); return; } await navigator.clipboard.writeText(`${text} ${url}`); aviso('Desafio copiado. É só colar na conversa.'); } catch (e) { if (e.name !== 'AbortError') { painel('Desafio', `<p>Copie e mande para quem quiser:</p><textarea rows="5" readonly>${text} ${url}</textarea>`); } }
  }
  let tAv; function aviso(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(tAv); tAv = setTimeout(() => a.classList.remove('on'), 2600); }
  const codigo = () => 'MONKEYS.' + btoa(JSON.stringify(salvo));
  function usarCodigo(txt) { try { const o = JSON.parse(atob(txt.trim().replace(/^MONKEYS\./, ''))); if (!o || !Array.isArray(o.fases)) return false; Object.assign(salvo, limpar(o)); novos = []; salvar(); return true; } catch (e) { return false; } }
  const FAZ = {
    fase(v) { salvo.modo = v === '7' ? 'completa' : 'fase'; if (v !== '7') salvo.fase = +v; ultima = detalhe = ''; salvar(); Som.fase(completa() ? salvo.corrida?.f || 0 : salvo.fase); fechar(); },
    desafiar(v) { desafiar(+v, +v === 7 ? salvo.completa.t : salvo.fases[v].t); }, zerar() { salvo.corrida = null; salvar(); fases(); },
    usar(v) { salvo.macaco = v; vendo = MACACOS.findIndex(q => q.id === v); salvar(); fechar(); },
    fruta() { if (!salvo.fruta && salvo.prest >= FRUTA.preco) { salvo.prest -= FRUTA.preco; salvo.fruta = 1; Som.efeito('fruta'); salvar(); oficina($('#pcorpo').scrollTop); } },
    comprar(v) { const r = ROUPAS.find(r => r.id === v); if (salvo.roupas.includes(v) || salvo.prest < r.preco) return; salvo.prest -= r.preco; salvo.roupas.push(v); Som.efeito('medalha'); FAZ.vestir(v); },
    vestir(v) { const r = ROUPAS.find(r => r.id === v), usa = salvo.veste.includes(v); salvo.veste = salvo.veste.filter(x => x !== v && ROUPAS.find(q => q.id === x).lugar !== r.lugar); if (!usa) salvo.veste.push(v); Som.efeito('toque'); salvar(); oficina($('#pcorpo').scrollTop); },
    async copiar() { const c = $('#codigo'); c.value = codigo(); try { await navigator.clipboard.writeText(c.value); $('#caviso').textContent = 'Código copiado.'; } catch (e) { c.select(); $('#caviso').textContent = 'Segure no texto acima para copiar.'; } },
    colar() { $('#caviso').textContent = usarCodigo($('#codigo').value) ? 'Pronto, progresso carregado.' : 'Esse código não abriu. Confira se colou inteiro.'; ops(); },
    op(v) { salvo[v] = !salvo[v]; Som.iniciar(); ops(); salvar(); },
  };
  $('#pcorpo').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b && !b.disabled) FAZ[b.dataset.f](b.dataset.v); });
  $('#bfases').onclick = fases; $('#boficina').onclick = () => oficina(); $('#bajustes').onclick = ajustes;
  $('#cseguir').onclick = () => { ultima = ''; if (FASE < 6) { if (completa()) { base = salvo.corrida.t; comFruta = salvo.corrida.fr; } subir(FASE + 1); } else fogueira(); }; $('#cfogo').onclick = fogueira; $('#cdesafio').onclick = () => desafiar(...cartaoDesafio);

  // ---- Tamanho, laço e eventos ----
  function medir() {
    const w = innerWidth, h = innerHeight, lw = Math.min(w, h / 1.5); palco.style.width = lw + 'px'; palco.classList.toggle('largo', lw < w); const e = lw / W; H = h / e; S = Math.min(devicePixelRatio || 1, 2.3) * e;
    cv.width = Math.round(lw * S / e); cv.height = Math.round(h * S / e); S = cv.width / W; limparCaches(); if (est !== 'fogueira' && est !== 'abertura') camY = m.y - H * CFG.alturaMao;
  }
  let antes = 0, manual = false;
  function laco(t) { const dt = Math.min(.05, (t - antes) / 1000 || 0); antes = t; if (!manual) { if (!pausado) atualizar(dt); desenhar(); if (previa) desenharPrevia(); } requestAnimationFrame(laco); }
  const px = e => (e.clientX - palco.getBoundingClientRect().left) * W / palco.clientWidth, botao = e => e.target.closest?.('button,#pausa,#painel,#cartao');
  addEventListener('pointerdown', e => { if (botao(e) || (e.pointerType === 'mouse' && e.button)) return; e.preventDefault(); Som.iniciar(); baixar(px(e), e.pointerId); }, { passive: false });
  addEventListener('pointermove', e => mover(px(e), e.pointerId));
  addEventListener('pointerup', e => { Som.iniciar(); soltar(e.pointerId); }); addEventListener('pointercancel', e => soltar(e.pointerId, true));
  for (const n of ['contextmenu', 'gesturestart', 'selectstart']) addEventListener(n, e => { if (!e.target.closest?.('textarea')) e.preventDefault(); }); addEventListener('touchmove', e => { if (!e.target.closest?.('#pcorpo,#cartao')) e.preventDefault(); }, { passive: false });
  // Teclado: espaço faz o papel do dedo, setas miram
  let seta = 0; addEventListener('keydown', e => { if (e.target.closest?.('textarea')) return; if (e.code === 'Escape' && !$('#painel').hidden) return fechar(); if (!$('#painel').hidden) return; if (est === 'fogueira' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) return passar(e.code === 'ArrowLeft' ? -1 : 1); if (e.code === 'Escape' && $('#inicio').hidden && est !== 'cume') return pausar(!pausado); if (e.target.closest?.('button')) return; if (e.code === 'Space' && !e.repeat) { e.preventDefault(); Som.iniciar(); est === 'fogueira' ? comecar() : baixar(0, 'k'); } if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { seta = grampo((toque ? arraste : 0) + (e.code === 'ArrowLeft' ? -11 : 11), -85, 85); if (toque) mirar(seta); } });
  addEventListener('keyup', e => { if (e.code === 'Space') soltar('k'); });
  $('#comecar').onclick = () => { Som.iniciar(); comecar(); $('#comecar').blur(); };
  function pausar(p) { if (p && !['preso', 'ar', 'chegada'].includes(est)) return; pausado = p; if (p && toque) { toque = null; carga = 0; } $('#pausa').hidden = !p; }
  $('#bpausa').onclick = () => pausar(true); $('#seguir').onclick = () => pausar(false); $('#largar').onclick = () => { pausar(false); if (completa()) { base += crono; salvo.corrida = { f: FASE, t: base, fr: comFruta }; salvar(); } ultima = detalhe = ''; fogueira(); };
  const ops = () => { for (const b of document.querySelectorAll('[data-op]')) b.setAttribute('aria-pressed', !!salvo[b.dataset.op]); Som.ligar(salvo.musica, salvo.sons); };
  const OPS = $('#pausa .ops').innerHTML; $('#pausa .ops').onclick = e => { const b = e.target.closest('[data-op]'); if (b) FAZ.op(b.dataset.op); };
  document.addEventListener('visibilitychange', () => { Som.pausar(document.hidden); if (document.hidden) pausar(true); });
  let tm; addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(medir, 120); });
  { const d = /^([0-7])\.(\d{3,7})\.([a-z]+)$/.exec(new URLSearchParams(location.search).get('desafio') || ''); if (d) { salvo.desafio = { f: +d[1], t: d[2] / 10, q: MACACOS.some(m => m.id === d[3]) ? d[3] : 'tico' }; if (d[1] === '7') salvo.modo = 'completa'; else if (d[1] === '0' || salvo.fases[d[1] - 1].feita) { salvo.modo = 'fase'; salvo.fase = +d[1]; } salvar(); try { history.replaceState(null, '', location.pathname); } catch (e) {} } }
  if (salvo.fase || completa()) trocarFase(completa() ? salvo.corrida?.f || 0 : salvo.fase);
  medir(); ops(); fogueira(); $('#inicio').classList.remove('on'); ir('abertura'); giro = vendo; veu = 1; setTimeout(() => est === 'abertura' && $('#legenda').classList.add('on'), 3000); requestAnimationFrame(laco);
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
  return {
    relampago() { raio = 1; raioX = 20 + Math.random() * 90; raioS = Math.random() * 1e6; },
    // Só para os testes automáticos
    _: { manual(v) { manual = v; }, passo(dt) { atualizar(dt); }, desenhar, baixar, mover, soltar, comecar, trocarFase, fogueira, cair, vencer, codigo, usarCodigo, ganhar, limpar, pular() { if (est === 'abertura') fimAbertura(); }, fechar, get e() { return { est, tEst, m, presa, camY, H, carga, toque, salvo, tempoCume, crono, mundo, gasto, base, comFruta, usouFruta, segura, vendo, novos, arraste, get nevoa() { return nevoa; }, set nevoa(v) { nevoa = v; }, set tempoCume(v) { tempoCume = v; }, corpo, parts, tFrase }; },
      ir(id) { chegar(); presa = AGARRAS[id]; m.x = presa.x; m.y = presa.y; camY = m.y - H * CFG.alturaMao; setorVisto = setorMax = setorDe(presa.m); segura = presa; veu = 0; ir('preso'); } },
  };
})();
