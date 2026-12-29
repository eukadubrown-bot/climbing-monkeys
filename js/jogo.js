// Estados: abertura → fogueira → chegada → preso ⇄ ar → (rompendo) → queda → fogueira; e, no topo, cume.
const Jogo = (() => {
  const $ = q => document.querySelector(q), palco = $('#palco'), cv = $('#tela'), c = cv.getContext('2d', { alpha: false });
  const foto = imagem('acampamento.webp'), DA_PEDRA = ['pedras.webp', 'parede1.webp', 'parede2.webp', 'rodas.webp', 'chao.webp'];
  DA_PEDRA.forEach(imagem); // já vão carregando durante a abertura
  const W = CFG.largura; let H = 800, S = 2, agora = 0;

  // ---- Estatísticas e preferências (só no aparelho) ----
  const CH = 'climbing-monkeys-1';
  const ids = l => l.map(x => x.id), num = (v, a, b) => typeof v === 'number' && v >= a && v <= b ? v : a;
  const ROUPA_ANTIGA = { bone: 80, viseira: 80, avental: 100, colete: 120, munhequeira: 80, chapeu: 100, bolsa: 160, oculos: 180, cinturao: 180, jaqueta: 220, caneleiras: 160, capacete: 320, capa: 400, broche: 360 };
  const livre = (m, r) => m.setor ? r.recorde >= (m.setor - 1) * 100 : m.cume ? r.cumes > 0 : m.todos ? MACACOS.every(q => q.todos || r.tops.includes(q.id)) : true;
  function limpar(o) { // aceita só o que o jogo conhece: vale para o aparelho e para o código de cópia
    o = o && typeof o === 'object' ? o : {}; const f = Array.isArray(o.fases) ? o.fases : [], antigo = !Array.isArray(o.fases), r = {};
    for (const k of ['recorde', 'quedas', 'cumes', 'saltos', 'prest', 'ganho']) r[k] = Math.floor(num(o[k], 0, 1e7));
    r.dicas = Object.keys(DICAS).filter(k => Array.isArray(o.dicas) && o.dicas.includes(k)); const pano = l => ids(LENCOS).includes(l) ? l : 'origem';
    for (const k of ['viuNevoa', 'viuAmarela', 'sabeSaltar', 'sabeAgarrar']) r[k] = !!o[k]; for (const k of ['musica', 'sons']) r[k] = o[k] !== false;
    r.calmo = o.calmo ?? matchMedia('(prefers-reduced-motion:reduce)').matches; r.fruta = o.fruta ? 1 : 0;
    r.fases = FASES.map((_, i) => { const q = f[i] || {}; return { t: num(q.t, 0, 36000), fr: !!q.fr, med: Math.floor(num(q.med, 0, 3)), feita: !!q.feita, l: pano(q.l) }; });
    if (antigo && r.cumes) { r.fases[0] = { t: num(o.melhor, 0, 36000), fr: false, med: 0, feita: true }; r.prest = r.ganho = 250; } else if (antigo) r.prest = r.ganho = Math.floor(r.recorde / 100) * 10;
    r.fase = Math.floor(num(o.fase, 0, 6)); if (r.fase && !r.fases[r.fase - 1].feita) r.fase = 0; r.modo = o.modo === 'completa' ? 'completa' : 'fase';
    r.tops = ids(MACACOS).filter(x => Array.isArray(o.tops) && o.tops.includes(x)); r.macaco = MACACOS.some(m => m.id === o.macaco && livre(m, r)) ? o.macaco : 'garagista';
    r.lencos = ids(LENCOS).filter(x => x === 'origem' || Array.isArray(o.lencos) && o.lencos.includes(x)); r.lenco = r.lencos.includes(o.lenco) ? o.lenco : 'origem';
    if (Array.isArray(o.roupas)) for (const x of new Set(o.roupas)) r.prest += num(ROUPA_ANTIGA[x], 0, 400); // as roupas dos bonecos antigos voltam como Prestígio
    const c = o.corrida, d = o.desafio; r.corrida = c && Number.isInteger(c.f) && c.f >= 0 && c.f < 7 ? { f: c.f, t: num(c.t, 0, 360000), fr: !!c.fr } : null; r.completa = o.completa && num(o.completa.t, 0, 360000) ? { t: o.completa.t, fr: !!o.completa.fr, l: pano(o.completa.l) } : null;
    r.desafio = d && Number.isInteger(d.f) && d.f >= 0 && d.f < 8 && num(d.t, 0, 360000) ? { f: d.f, t: d.t, q: ids(MACACOS).includes(d.q) ? d.q : 'garagista' } : null; return r;
  }
  const salvo = limpar((() => { try { return JSON.parse(localStorage.getItem(CH)); } catch (e) { return null; } })());
  const salvar = () => { try { localStorage.setItem(CH, JSON.stringify(salvo)); } catch (e) {} };

  // ---- Estado ----
  let verdes = AGARRAS.filter(h => h.rota), ULTIMA = verdes.at(-1);
  let est = 'abertura', tEst = 0, pausado = false;
  const m = { x: verdes[0].x, y: 0, vx: 0, vy: 0 };           // a mão: é ela que obedece à física
  const corpo = { th: 0, vth: 0, est: 0, vest: 0, f: 1, fv: 1, gira: 0, dx: 0, dy: 0, carga: 0, pegou: false, solto: 0, antes: -1, nova: -1, mortal: 0, largou: false, golpe: false };
  let usouAlvorada = false, tempoAmarela = CFG.tempoAmarela;
  let presa = verdes[0], origem = null, saiu = true, camY = 0, sobra = 0;
  let toque = null, carga = 0, arraste = 0, trava = 0, fechada = 0, susto = 0, tentativa = 0, setorVisto = -1, setorMax = 0, ultimaDur = 99, ultima = '', cansou = 0;
  let veu = 0, veuAlvo = 0, parts = [], raio = 0, raioX = 40, raioS = 1, ventoY = 0, chegouRepetindo = false, tempoCume = 0, amarrando = 0;
  let mundo = 0, crono = 0, correndo = false, nevoa = null, gasto = 0, trincas = 0, tAviso = 0, descansando = false; // nevoa = y do topo da névoa
  let base = 0, comFruta = false, usouFruta = false, segura = null, topoGanho = 0, motivo = '', novos = [];
  const partidas = () => salvo.quedas + salvo.cumes, quem = () => salvo.macaco, completa = () => salvo.modo === 'completa';
  function trocarFase(f) { if (f !== FASE || !verdes.length || verdes[0] !== AGARRAS[0]) { montarFase(f); PAL = palDaFase(f); verdes = AGARRAS.filter(h => h.rota); ULTIMA = verdes.at(-1); Perigos.preparar(); limparCaches(); } Som.fase(f); }
  function ganhar(n) { salvo.prest += n; salvo.ganho += n; }
  function quemChegou(faz) { const antes = MACACOS.filter(m => !livre(m, salvo)); faz(); for (const m of antes) if (livre(m, salvo)) novos.push(m); }
  const comLenco = id => salvo.lenco === id, rende = n => Math.round(n * (comLenco('feira') ? CFG.lencoFeira : 1)), selo = l => l && l !== 'origem' ? `<img class="ic selo" src="assets/ui/l-${l}.webp" alt="${LENCOS.find(q => q.id === l).nome}">` : '';
  const pano = () => salvo.lenco; let tPano = 3;
  function agitar(n) { Lencos.agitar(n); Som.pano(salvo.lenco); tPano = 5 + Math.random() * 5; } // o lenço se manifesta: solta um punhado de partículas e o som dele

  // Sensação de peso: congelada curta, tremor, adiantamento da câmera e perdões de toque
  let parada = 0, treme = 0, olhar = 0, guardado = 0, coiote = 0, pePousa = 0, tTrilha = 0;
  function pancada(px, s = CFG.parada) { parada = Math.max(parada, s); if (!salvo.calmo) treme = Math.max(treme, px * CFG.tremor); }
  const embalo = (vx, vy, k) => { if (Corpo.ok(quem())) Corpo.boneco('subida', quem()).embalo(vx * (corpo.fv < 0 ? -1 : 1) / ESC_M, vy / ESC_M, k); }; // braços, pernas, rabo e lenço sentem o tranco
  const mirando = () => toque?.tipo === 'mirar' && toque.puxou && carga > CFG.cargaInicio;

  function ir(e) { est = e; tEst = 0; }
  let caiu = false; // voltou de uma queda: sacode a poeira antes de sentar
  function fogueira() {
    caiu = est === 'queda';
    ir('fogueira'); Lencos.limpar(); toque = null; carga = arraste = 0; parts = []; veu = 1; veuAlvo = 0; corpo.th = corpo.vth = corpo.est = corpo.vest = corpo.gira = 0; m.vx = m.vy = 0;
    $('#hud').hidden = $('#bpausa').hidden = true; $('#cume').hidden = $('#cartao').hidden = true; $('#frase').classList.remove('on'); dica('');
    vendo = MACACOS.findIndex(q => q.id === quem()); Som.fase(completa() ? salvo.corrida?.f || 0 : salvo.fase); $('#inicio').hidden = false; $('#inicio').classList.add('on'); diario(); placa(); if (novos.length) ficha(novos.shift(), true);
  }
  function diario() { // a frase da vez: a queda, o desafio ou a abertura da fase
    const f = completa() ? salvo.corrida?.f || 0 : salvo.fase, d = salvo.desafio, l = [];
    if (ultima) l.push(ultima); else l.push(FASES[f].abre);
    if (d && !ultima) l.push(`<b>Desafio: ${d.f === 7 ? 'subida completa' : 'fase ' + (d.f + 1)} em ${relogio(d.t)}</b>`); else if (detalhe) l.push(`<b>${detalhe}</b>`);
    $('#diario').innerHTML = `<span>${l.join('<br>')}</span>`; medirFogueira(); // só textos do próprio jogo
  }
  const relogio = s => `${s / 60 | 0}:${String(Math.floor(s % 60)).padStart(2, '0')},${Math.floor(s * 10 % 10)}`;
  function avisar(t, s) { dica(t); tAviso = s; }
  function chegar(depoisDoCume) { // acorda na primeira agarra, tudo zerado
    detalhe = ''; usouFruta = false; topoGanho = 0; segura = verdes[0]; $('#cartao').hidden = true; motivo = ''; if (!completa()) { base = 0; comFruta = false; }
    ir('chegada'); Lencos.limpar(); chegouRepetindo = partidas() > 0; presa = verdes[0]; origem = null; saiu = true;
    m.x = presa.x; m.y = presa.y; m.vx = m.vy = 0; Object.assign(corpo, { th: 0, vth: 0, est: 0, vest: 0, f: 1, fv: 1, gira: 0, dx: 0, dy: 0, carga: 0, pegou: false, solto: 0, antes: -1 });
    toque = null; carga = arraste = trava = fechada = susto = tentativa = 0; setorVisto = -1; setorMax = 0; sobra = 0; parts = []; mundo = crono = gasto = trincas = tAviso = 0; correndo = descansando = false; nevoa = null; maquina = 0; hc = ''; for (const h of AGARRAS) { h.quebrada = false; h.x = xEm(h, 0); } m.x = presa.x; Perigos.zerar(); usouAlvorada = false; tempoAmarela = CFG.tempoAmarela * (comLenco('musgo') ? CFG.lencoMusgo : 1);
    camY = m.y - H * CFG.alturaMao; veu = 1; veuAlvo = 0; parada = treme = olhar = guardado = coiote = pePousa = 0; if (Corpo.ok(quem())) Corpo.boneco('subida', quem()).t = -9;
    $('#inicio').hidden = true; $('#cume').hidden = true; $('#hud').hidden = $('#bpausa').hidden = false; hud(true);
    if (depoisDoCume) dica('');
  }
  const todosJuntos = () => MACACOS.every(q => livre(q, salvo));
  let detalhe = '', imagensDaFase = [], espera = 0;
  function comecar() { // só sobe quando as pinturas da fase chegaram (ou depois de 6 s, com o que tiver)
    if (est !== 'fogueira' || !livre(MACACOS[vendo], salvo)) return; Som.efeito('toque'); if (completa()) { const c = salvo.corrida ||= { f: 0, t: 0, fr: false }; base = c.t; comFruta = c.fr; }
    subir(completa() ? salvo.corrida.f : salvo.fase);
  }
  function subir(f) { trocarFase(f); imagensDaFase = [...DA_PEDRA.map(imagem), atlasDe(quem()), mascara(quem()), atlasDe(quem(), 2), mascara(quem(), 2), ...(f === 6 && todosJuntos() ? [atlasDe('abraco'), mascara('abraco')] : []), ...PAL.map((_, i) => fundo(f, i)), ...Perigos.pronto()]; $('#inicio').hidden = $('#cartao').hidden = $('#cume').hidden = true; if (imagensDaFase.every(pronta)) return chegar(); ir('espera'); espera = 0; dica('Buscando a montanha…'); }
  let tFrase = 0;
  function recado(a, b, seg) { const f = $('#frase'); f.children[0].textContent = a; f.children[1].textContent = b; f.classList.add('on'); tFrase = seg; }
  const frase = (i, seg) => recado(...FASES[FASE].est[i], seg);
  let txtDica = ''; function dica(t) { if (t === txtDica) return; txtDica = t; const d = $('#dica'); if (t) d.firstChild.textContent = t; d.classList.toggle('on', !!t); }
  const milhar = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
  let hs = '', hm = '', hc = ''; function hud(f) { const r = relogio(base + crono); if (f || r !== hc) $('#crono').textContent = hc = r; $('#hud').classList.toggle('fruta', comFruta); const alt = FASE * 1000 + grampo(Math.round(-m.y / CFG.pxPorMetro), 0, 1000), s = String((presa ? setorDe(presa.m) : setorMax) + 1).padStart(2, '0') + ' / 10', t = milhar(alt) + ' m'; if (f || s !== hs) $('#setor').textContent = hs = s; if (f || t !== hm) $('#metros').textContent = hm = t; }

  // ---- Entrada: um polegar ----
  const forca = () => impulso(carga, arraste, comLenco('trovao') ? CFG.lencoTrovao : 1);
  function baixar(x, id, y = H * .6) {
    if (pausado) return;
    if (est === 'abertura') { if (tEst > .3) fimAbertura(); return; }
    if (est === 'fogueira') { toque = { id, x, tipo: 'passar' }; return; }
    if (est === 'preso') { if (!toque) { toque = { id, x, y, ax: x, ay: y, max: grampo((H - y) * .85, 62, CFG.puxadaMax), tipo: 'mirar' }; carga = 0; arraste = 0; } return; }
    if (est === 'ar') agarrar();
    // chegada, rompendo e queda: o toque é ignorado e não fica pendente
  }
  function mover(x, id, y = toque?.y) { if (toque && toque.id === id && toque.tipo === 'mirar') puxar(x, y); else if (toque && toque.id === id && toque.tipo === 'passar') desliza = x - toque.x; }
  function puxar(x, y) { // estilingue: a distância do dedo ao começo do toque é a força, e o salto sai para o lado contrário
    const t = toque, dx = x - t.x, dy = Math.max(0, y - t.y), L = Math.hypot(dx, dy); t.ax = x; t.ay = y;
    if (L <= CFG.puxadaMorta) { carga = 0; return; } // voltou ao começo: soltar aqui cancela
    const p = Math.min(1, (L - CFG.puxadaMorta) / (t.max - CFG.puxadaMorta)); t.puxou = true;
    carga = CFG.cargaInicio + .001 + p * (CFG.cargaMax - CFG.cargaInicio); mirar(grampo(Math.atan2(-dx, dy) * 180 / Math.PI / CFG.anguloMax, -1, 1) * CFG.arrasteMax);
  }
  function mirar(v) { arraste = v; if (Math.abs(arraste) > 12) corpo.f = Math.sign(arraste); }
  function soltar(id, cancelado) {
    if (!toque || toque.id !== id) return; const t = toque; toque = null;
    if (cancelado) { carga = 0; return; }
    if (t.tipo === 'passar') { if (Math.abs(desliza) > 42) passar(desliza < 0 ? 1 : -1); }
    else if (t.tipo === 'mirar' && (est === 'preso' || est === 'ar' && coiote > 0)) { if (carga > CFG.cargaInicio) saltar(); carga = 0; }
  }
  function saltar() {
    const i = forca(), pedra = presa; m.vx = i.vx; m.vy = i.vy; origem = presa || origem; presa = null; coiote = guardado = 0; saiu = false; correndo = true; trava = 0; fechada = 0; ir('ar'); sobra = 0; corpo.largou = corpo.golpe = false; corpo.mortal = i.p > .9 && !salvo.calmo && Math.random() < .4 ? -i.vy : 0;
    salvo.saltos++; if (tentativa > 0) salvo.sabeSaltar = true; Som.efeito('salto'); Som.pano(salvo.lenco, true); Lencos.impulso(6 + Math.round(i.p * 8)); corpo.dx = corpo.dy = 0; poeira(m.x, m.y, 4 + Math.round(i.p * 5), corParede(-m.y / CFG.pxPorMetro, 'luz')); if (pedra && i.p > .55) farelo(pedra, 3, corParede(-m.y / CFG.pxPorMetro, 'rocha'));
    embalo(-i.vx, -i.vy, .55); if (i.p > .9 && comLenco('trovao')) pancada(2, .034);
  }
  const aoAlcance = () => { for (const h of AGARRAS) if (!h.quebrada && Math.abs(h.y - m.y) <= CFG.alcanceY && alcanca(h, m.x, m.y) && (saiu || h !== origem)) return h;
    if (comLenco('carvao')) { const e = CFG.lencoCarvao; for (const h of AGARRAS) if (!h.quebrada && h.tipo !== 'vermelha' && Math.abs(h.y - m.y) <= CFG.alcanceY + e && Math.abs(m.x - h.x) <= h.w / 2 + CFG.alcanceX + e && (saiu || h !== origem)) return h; }
    { const e = CFG.quina; if (saiu) for (const h of AGARRAS) if (!h.quebrada && h.tipo !== 'vermelha' && h !== origem && Math.abs(h.y - m.y) <= CFG.alcanceY && Math.abs(m.x - h.x) <= h.w / 2 + CFG.alcanceX + e) return h; } return null; };
  function chegaLogo() { const o = { ...m }; for (let t = 0; t < CFG.toqueAntes; t += PASSO) { o.vx += Perigos.vento(mundo + t) * PASSO; passoFisica(o); for (const h of AGARRAS) if (!h.quebrada && h.tipo !== 'vermelha' && h !== origem && alcanca(h, o.x, o.y)) return true; } return false; } // vai passar por uma pedra dentro do perdão de toque?
  function derrubar(tipo, dir) { // um obstáculo soltou a mão: ainda dá para segurar de novo
    origem = presa; presa = null; saiu = true; m.vy = toque ? -200 : -150; if (mirando()) coiote = CFG.puloDepois; else { toque = null; carga = arraste = 0; } trava = sobra = 0; m.vx = dir * 26; // com o dedo já na tela, sobra mais tempo para tocar
    corpo.largou = true; corpo.golpe = false; corpo.mortal = corpo.solto = 0; susto = 1; ir('ar'); lembrar('solta'); pancada(tipo === 'martelo' ? 5 : 3); embalo(dir * 420, -260, 1); if (tipo === 'jato' || tipo === 'martelo') folhas(m.x, m.y, 4, '#d8c8b0');
  }
  function lembrar(k) { if (salvo.dicas.includes(k)) return; salvo.dicas.push(k); avisar(DICAS[k], 2.8); }
  function agarrar() {
    if (trava > 0) return; const h = aoAlcance(); fechada = .16; coiote = 0;
    if (!h && comLenco('alvorada') && !usouAlvorada && m.vy > 0 && !chegaLogo()) { pancada(2); embalo(0, 700, .6); usouAlvorada = true; m.vy = -CFG.lencoAlvorada; m.vx *= .7; corpo.largou = false; corpo.mortal = corpo.solto = 0; saiu = true; ir('ar'); Som.efeito('salto'); agitar(24); folhas(m.x, m.y + 60, 9, '#ffc04a'); avisar('Segundo salto!', 1.2); return; }
    if (!h) { trava = CFG.novaTentativa; guardado = CFG.toqueAntes; if (!chegaLogo()) Som.efeito('vazio'); return; }
    guardado = 0;
    if (h.tipo === 'vermelha') { Som.efeito('espinho'); motivo = 'espinho'; corpo.golpe = true; susto = 1; folhas(m.x, m.y, 7, '#d8402f'); pancada(6, CFG.parada * 1.3); embalo(-m.vx * .6, 500, 1); cair(); return; }
    if (h.tipo === 'verde') segura = h; presa = h; const vx = m.vx, vy = m.vy; corpo.dx = m.x; corpo.dy = m.y; m.x = pontoDaMao(h, m.x); m.y = h.y; corpo.dx -= m.x; corpo.dy -= m.y; m.vx = m.vy = 0; carga = 0; toque = null;
    corpo.vth = grampo(vx * CFG.balancoPega, -CFG.balancoMax, CFG.balancoMax); corpo.vest = grampo(Math.abs(vy) * .5, 60, 240); corpo.pegou = true; embalo(vx, vy, 1);
    const forte = Math.hypot(vx, vy); pePousa = .2; poeira(m.x, h.y + 4, 2 + Math.round(forte / 160), corParede(-m.y / CFG.pxPorMetro, 'luz')); if (vy > 430) pancada(1.6, 0);
    salvo.sabeAgarrar = true; dica('');
    if (h === ULTIMA) { vencer(); return; }
    ir('preso');
    if (h.tipo === 'verde') { Som.efeito('verde'); folhas(m.x, m.y, 4 + Math.round(forte / 110), '#8cc63a'); }
    else { Som.efeito('amarela'); farelo(h, 5); gasto = trincas = 0; if (!salvo.viuAmarela) { salvo.viuAmarela = true; avisar('Ela vai quebrar: pule logo', 2.4); } }
    Perigos.agarrou(h); if (est !== 'preso') return;
    const s = setorDe(h.m); setorMax = Math.max(setorMax, s); if (s > setorVisto) { setorVisto = s; frase(s, CFG.tempoFrase); }
  }
  function cair() {
    const alt = grampo(Math.round(-m.y / CFG.pxPorMetro), 0, 999), topo = Math.max(alt, presa ? Math.round(presa.m) : 0, origem ? Math.round(origem.m) : 0);
    toque = null; carga = coiote = guardado = 0; presa = null; dica(''); susto = 1; topoGanho = Math.max(topoGanho, topo);
    if (salvo.fruta && !usouFruta && segura) { salvo.fruta = 0; usouFruta = comFruta = true; salvar(); ir('resgate'); Som.efeito('fruta'); veuAlvo = 1; motivo = ''; return; }
    ir('queda'); salvo.quedas++; ultimaDur = tentativa; const g = rende(Math.floor(topoGanho / 100) * 10); if (g) ganhar(g);
    quemChegou(() => salvo.recorde = Math.max(salvo.recorde, FASE * 1000 + topoGanho)); if (completa()) { base += crono; salvo.corrida = { f: FASE, t: base, fr: comFruta }; } salvar();
    const l = FOGUEIRA[motivo || 'comum']; ultima = l[Math.random() * l.length | 0]; detalhe = `${milhar(FASE * 1000 + topoGanho)} m, ${FASES[FASE].est[setorDe(topoGanho)][0]}${g ? ` • +${g} de Prestígio` : ''}`; motivo = ''; correndo = false; m.vy = Math.max(m.vy, -60); $('#frase').classList.remove('on');
  }
  function resgatar() { // a fruta devolve à última pedra verde e empurra a névoa para baixo
    presa = segura; origem = null; saiu = true; m.x = presa.x; m.y = presa.y; m.vx = m.vy = 0; Object.assign(corpo, { th: 0, vth: 1.4, est: 0, vest: 0, gira: 0, dx: 0, dy: 0, pegou: true }); trava = sobra = gasto = trincas = 0; camY = m.y - H * CFG.alturaMao; if (nevoa !== null) nevoa = m.y + CFG.nevoaDistIni * CFG.pxPorMetro; veuAlvo = 0; ir('preso'); Som.efeito('verde'); recado('Fruta garagista', RESGATE[Math.random() * RESGATE.length | 0], 3); hud(true);
  }
  function vencer() {
    correndo = false; nevoa = null; corpo.f = 1; const F = salvo.fases[FASE], novo = !F.t || crono < F.t, primeira = !F.feita, med = CFG.medalhas[FASE].filter(x => crono <= x).length, l = [], d = salvo.desafio; let g = 100 + (primeira ? 150 : 0);
    for (let k = F.med; k < med; k++) g += MEDALHAS[k].premio; F.med = Math.max(F.med, med); F.feita = true; if (novo) { F.t = crono; F.fr = usouFruta; F.l = salvo.lenco; } g = rende(g); ganhar(g);
    l.push(`<em>${relogio(crono)}${usouFruta ? FRUTINHA : ''}${selo(salvo.lenco)}</em> ${novo ? 'Melhor tempo' : `Melhor: ${relogio(F.t)}${selo(F.l)}`}`); if (med) l.push(`<b>${MEDALHAS[med - 1].nome}</b> ${MEDALHAS[med - 1].texto}`); l.push(`<b>+${g} de Prestígio</b>`);
    let total = null; if (completa()) { base += crono; if (FASE < 6) { salvo.corrida = { f: FASE + 1, t: base, fr: comFruta }; l.push(`Subida completa: ${relogio(base)}`); } else { total = base; const a = salvo.completa; if (!a || base < a.t) salvo.completa = { t: base, fr: comFruta, l: salvo.lenco }; salvo.corrida = null; l.push(`<b>Subida completa: ${relogio(base)}</b>`); } crono = 0; }
    if (d && (d.f === FASE && F.t <= d.t || d.f === 7 && total !== null && total <= d.t)) { l.push('<b>Desafio vencido!</b>'); salvo.desafio = null; }
    quemChegou(() => { salvo.cumes++; salvo.recorde = Math.max(salvo.recorde, FASE * 1000 + 1000); if (!salvo.tops.includes(quem())) salvo.tops.push(quem()); }); if (!completa() && FASE < 6) salvo.fase = FASE + 1; salvar(); ultima = FASES[FASE].fecha; detalhe = '';
    hud(true); ir('cume'); pePlato = H * .74; tempoCume = 0; amarrando = 0; toque = null; Som.efeito('verde'); folhas(m.x, m.y, 9, '#8cc63a'); $('#bpausa').hidden = true; $('#frase').classList.remove('on'); dica('');
    $('#ctitulo').textContent = FASE < 6 ? `Fase ${FASE + 1} concluída` : '7.000 m'; $('#cfala').textContent = FASES[FASE].fecha; $('#clista').innerHTML = l.map(x => `<li>${x}</li>`).join(''); $('#cseguir').textContent = FASE < 6 ? `Seguir: ${FASES[FASE + 1].nome}` : 'Voltar à fogueira'; $('#cfogo').hidden = FASE === 6; cartaoDesafio = total !== null ? [7, salvo.completa.t] : [FASE, F.t];
    $('#cume').hidden = false; $('#cume p').classList.remove('on');
  }
  let cartaoDesafio = [0, 0];

  // ---- Partículas ----
  const solta = (x, y, vx, vy, g, vida, r, cor, tipo = 0) => { if (parts.length < 90) parts.push({ x, y, vx, vy, g, t: 0, vida, r, cor, tipo, a: Math.random() * 6 }); };
  const n_ = n => salvo.calmo ? Math.ceil(n / 3) : n, rr = (a, b) => a + Math.random() * (b - a);
  function poeira(x, y, n, cor) { for (let i = 0; i < n_(n); i++) solta(x + rr(-8, 8), y, rr(-30, 30), rr(10, 60), 90, .6, rr(2, 5), cor, 2); }
  function folhas(x, y, n, cor) { for (let i = 0; i < n_(n); i++) solta(x + rr(-16, 16), y, rr(-60, 60), rr(-90, 10), 260, rr(.6, 1.1), rr(3, 5), cor, 1); }
  function farelo(h, n, cor) { for (let i = 0; i < n_(n); i++) solta(h.x + rr(-h.w / 2, h.w / 2), h.y + rr(8, 26), rr(-20, 20), rr(0, 40), 600, 1.2, rr(2, cor ? 3.4 : 5), cor || (Math.random() < .5 ? '#eba62c' : '#a5611a')); }

  // ---- Simulação ----
  function atualizar(dt) {
    if (parada > 0) { parada -= dt; return; } // congelada curta: a pancada pesa
    treme *= Math.exp(-dt * 9); if (coiote > 0 && (coiote -= dt) <= 0) { toque = null; carga = arraste = 0; }
    { const [cima, baixo] = CFG.camOlha, alvo = salvo.calmo ? 0 : est === 'ar' ? grampo(m.vy * .075, -cima, baixo) : est === 'queda' ? baixo : est === 'preso' ? -cima * .8 * corpo.carga : 0; olhar += (alvo - olhar) * Math.min(1, dt * 4.5); }
    if (pePousa > 0 && (pePousa -= dt) <= 0 && est === 'preso') poeira(m.x + Math.sin(-corpo.th) * 110, m.y + 118, 3, corParede(-m.y / CFG.pxPorMetro, 'luz')); // os pés encostam na parede
    if (est === 'ar' && !salvo.calmo && (tTrilha -= dt) <= 0 && Math.hypot(m.vx, m.vy) > CFG.trilha) { tTrilha = .035; const v = Math.hypot(m.vx, m.vy); solta(m.x - m.vx / v * 60 + rr(-22, 22), m.y - m.vy / v * 60 + rr(-14, 14), m.vx * .12, m.vy * .12, 0, .34, rr(1.4, 2.6), '#fff6e0', 3); parts.at(-1).a = Math.atan2(m.vy, m.vx); }
    agora += dt; tEst += dt; Lencos.passo(dt, salvo.calmo, est === 'ar' || est === 'queda' ? Math.hypot(m.vx, m.vy) : 0); if (est !== 'abertura' && est !== 'espera' && (tPano -= dt) < 0) agitar(9); raio = Math.max(0, raio - dt * 1.7); fechada -= dt;
    corpo.dx *= 1 - Math.min(1, dt * 16); corpo.dy *= 1 - Math.min(1, dt * 16); veu += grampo(veuAlvo - veu, -dt * 2.4, dt * 2.6); corpo.fv += (corpo.f - corpo.fv) * Math.min(1, dt * 16);
    if (tFrase > 0 && (tFrase -= dt) <= 0) $('#frase').classList.remove('on');
    parts = parts.filter(p => (p.t += dt) < p.vida); for (const p of parts) { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.tipo === 1) { p.vx *= 1 - dt * 2; p.vy = Math.min(p.vy, 70); } }
    const jogando = est === 'preso' || est === 'ar'; if (jogando) { tentativa += dt; if (correndo) crono += dt; }
    if (tAviso > 0 && (tAviso -= dt) <= 0) dica('');
    if (est !== 'fogueira' && est !== 'cume' && est !== 'abertura' && est !== 'espera') { // pedras móveis e pedras que renascem
      mundo += dt; if (est === 'preso' || est === 'ar' || est === 'chegada') Perigos.atualizar(dt); for (const h of AGARRAS) { if (h.amp) { const x = xEm(h, mundo); if (h === presa) m.x += x - h.x; h.x = x; } if (h.quebrada && (h.volta -= dt) <= 0) h.quebrada = false; }
    }

    if (est === 'abertura' && tEst > 5.4) fimAbertura();
    if (est === 'espera') { veuAlvo = 1; if (imagensDaFase.every(pronta) || (espera += dt) > 6) { dica(''); limparCaches(); chegar(); } }
    if (est === 'resgate' && tEst > .55) resgatar();
    if (est === 'fogueira') { giro += (vendo - giro) * Math.min(1, dt * 9); if (!toque) desliza *= 1 - Math.min(1, dt * 12); }
    if (est === 'chegada' && tEst > (chegouRepetindo ? .85 : 1.1)) { ir('preso'); Som.efeito('verde'); setorVisto = 0; frase(0, ultimaDur < CFG.quedaRapida && partidas() ? 1.8 : CFG.tempoFrase); }
    if (est === 'preso') {
      if (toque?.id === 'k') carga += dt;
      const p = carga > CFG.cargaInicio ? forca().p : 0, incl = carga > CFG.cargaInicio ? -forca().a * .16 : 0; corpo.carga += (p - corpo.carga) * Math.min(1, dt * 14);
      corpo.vth += (-(corpo.th - incl) * CFG.balancoMola - corpo.vth * CFG.balancoAtrito) * dt; corpo.th += corpo.vth * dt; corpo.vest += (-corpo.est * CFG.amorteceMola - corpo.vest * CFG.amorteceAtrito) * dt; corpo.est += corpo.vest * dt;
      if (est === 'preso') { susto = Math.max(0, susto - dt * 3); if (!salvo.sabeSaltar || !salvo.sabeAgarrar) dica(tEst > .3 ? toque?.puxou ? 'Solte quando a pedra acender' : 'Puxe o dedo para baixo' : ''); }
      if (presa.tipo === 'amarela') { // racha em três avisos, quebra e larga o macaco no ar: ainda dá para agarrar outra
        gasto += dt; const n = Math.floor(gasto / tempoAmarela * 4); if (n > trincas && n < 4) { trincas = n; Som.efeito('racha'); farelo(presa, 3 + n * 2); susto = n > 1 ? .9 : susto; }
        if (gasto >= tempoAmarela) { Som.efeito('rompe'); farelo(presa, 22); presa.quebrada = true; presa.volta = CFG.tempoVolta; if (mirando()) coiote = CFG.puloDepois; else { toque = null; carga = 0; } m.vx = grampo((xEm(presa, mundo) - xEm(presa, mundo - .02)) / .02 + corpo.vth * -28, -70, 70); m.vy = 40; origem = presa; presa = null; saiu = true; trava = 0; sobra = 0; pancada(2.5, 0); // leva o embalo do balanço e da pedra
          corpo.largou = true; corpo.golpe = false; corpo.mortal = 0; ir('ar'); }
      }
    }
    if (est === 'ar') {
      trava -= dt; sobra += dt; while (sobra >= PASSO) { sobra -= PASSO; m.vx += Perigos.vento(mundo) * PASSO; passoFisica(m); if (!saiu && !alcanca(origem, m.x, m.y)) saiu = true;
        if (guardado > 0 && (guardado -= PASSO) > 0) { const h = aoAlcance(); if (h && h.tipo !== 'vermelha') { trava = 0; agarrar(); break; } } }
      if (est !== 'ar') return;
      const incl = m.vy < 0 ? corpo.f * grampo((Math.atan2(Math.abs(m.vx), -m.vy) - .62) * .8, -.45, .3) * Math.min(1, -m.vy / 260) : 0; corpo.th += (incl - corpo.th) * Math.min(1, dt * 9); corpo.est += (grampo(Math.abs(m.vy) * CFG.estica, 0, CFG.esticaMax) - corpo.est) * Math.min(1, dt * 11); corpo.carga = 0; corpo.vth = 0; corpo.vest = 0;
      if (!salvo.sabeAgarrar) dica('Toque ao passar pela pedra');
      if (m.y > camY + H + 30 || m.y > 84) cair();
    }
    if (jogando) subirNevoa(dt);
    if (est === 'queda') {
      m.vy += CFG.gravidade * CFG.gravidadeQueda * dt; m.vx *= 1 - dt * 1.2; m.x = grampo(m.x + m.vx * dt, 20, W - 20); m.y += m.vy * dt; corpo.gira += dt * (salvo.calmo ? 0 : 1.5) * corpo.f; corpo.th *= 1 - Math.min(1, dt * 5);
      if (m.y > 60) { m.y = 60; m.vy = 0; } if (tEst > CFG.tempoQueda - .42) veuAlvo = 1; if (tEst >= CFG.tempoQueda) fogueira();
    }
    if (est === 'cume') atualizarCume(dt);
    // Câmera: acompanha a subida e espera na descida
    if (est !== 'fogueira' && est !== 'abertura') { let a = m.y - H * CFG.alturaMao; if (est === 'cume') a = TOPO - pePlato; if (est === 'preso' || est === 'cume') camY += (a - camY) * Math.min(1, dt * (est === 'cume' ? 1.6 : CFG.camPreso)); else if (est === 'ar' && a < camY) camY += (a - camY) * Math.min(1, dt * CFG.camAr); }
    if (est === 'preso' || est === 'ar') hud();
    const lar = est === 'fogueira' || est === 'abertura' || est === 'espera', alt = lar ? 0 : grampo(-(camY + H * CFG.alturaMao) / CFG.pxPorMetro, 0, 999.9);
    Som.setor(alt / 100 | 0); Som.ambiente({ pos: alt / 100, fogueira: lar ? 1 : 0, quieto: est === 'cume' && FASE === 6 && tempoCume > 7 && tempoCume < 10 ? 1 : 0, queda: est === 'queda' ? Math.min(1, .25 + tEst / .9) : 0 }, dt);
    if (est === 'preso' && tEst > .5 && !toque && !manual) preparar();
  }
  function subirNevoa(dt) {
    const mao = -m.y / CFG.pxPorMetro, k = grampo(mao / 1000, 0, 1), P = CFG.pxPorMetro, E = comLenco('estacao'), maq = FASE === 6 && mao >= CFG.maquinaInicio;
    if (nevoa === null) { if (est === 'preso' && presa.m >= CFG.nevoaInicio + (E ? CFG.lencoEstacao[0] : 0)) { nevoa = m.y + CFG.nevoaDistIni * P; Som.efeito('nevoa'); if (!salvo.viuNevoa) { salvo.viuNevoa = true; avisar('A névoa está subindo', 3); } } return; }
    const rep = est === 'preso' && presa.rota && presa.m === CFG.descanso; if (rep && !descansando) avisar('Descanso: a névoa espera', 2.6); descansando = rep; if (rep) return;
    nevoa -= lerp(CFG.nevoaVelMin, CFG.nevoaVelMax, k) * (E ? CFG.lencoEstacao[1] : 1) * P * dt; const longe = maq ? CFG.maquinaDist : lerp(CFG.nevoaDistIni, CFG.nevoaDistFim, k); if (nevoa > m.y + longe * P) nevoa = maq ? Math.max(m.y + longe * P, nevoa - 60 * dt) : m.y + longe * P;
    if (maq && !maquina) { pancada(4, 0); Som.efeito('maquina'); lembrar('maquina'); } if (maq) maquina = Math.min(1, maquina + dt / 1.2);
    if (nevoa < m.y + 26 && (est === 'preso' || est === 'ar')) { motivo = 'nevoa'; Som.efeito('nevoa'); cair(); }
  }
  let maquina = 0; // 0 a 1: quanto a máquina do Encarregado já apareceu
  const NEVOA = [['#8f7fae', '#e6dcf2'], ['#a99a78', '#f7ecd2'], ['#a5704e', '#f4d3a6'], ['#4e7a78', '#cfe6da'], ['#6f7f90', '#dfe6ea'], ['#8a3a30', '#f0a070'], ['#5a4a9a', '#cfc6f6']];
  let nvS = null; function desenharNevoa() {
    if (nevoa === null || nevoa > camY + H + 60) return; const y = nevoa - camY, t = salvo.calmo ? agora * .3 : agora;
    if (!nvS) { const [k, x] = tela(300, 130, S); nuvem(x, 150, 90, 1.75, ...NEVOA[FASE], 31); nvS = k; }
    const nv = mistura(...NEVOA[FASE], .55), g = c.createLinearGradient(0, y - 46, 0, y + 70); g.addColorStop(0, alfa(nv, 0)); g.addColorStop(1, alfa(nv, .96)); if (maquina) { Perigos.maquina(c, y, H, W, maquina); c.save(); c.translate(0, 210 * maquina); } c.fillStyle = g; c.fillRect(0, y - 46, W, Math.max(0, H - y + 46));
    for (let f = 0; f < 2; f++) for (let k = 0; k < 4; k++) c.drawImage(nvS, (k * 170 + t * (f ? 15 : -11) + 6800 + f * 80) % 680 - 290, y - 34 + f * 34 + Math.sin(t * .9 + k + f) * 6, 300, 130);
    c.fillStyle = nv; c.fillRect(0, y + 116, W, Math.max(0, H - y - 116)); if (maquina) c.restore();
  }
  // No fim de cada fase, um acampamento; aos 7.000 m, a trava: a pedra desce e a plataforma sobe
  let pedraFim = null, plat = 0; const TF = 8.2;
  let pePlato = 0; // altura da tela onde fica o topo: desce se o cartão for tampar o macaco
  let escA = .32, escAlvo = .32; // tamanho do abraço: encolhe para caber embaixo do cartão
  function abrirCartao() { const k = $('#cartao'); k.hidden = false; const b = (k.offsetTop + k.offsetHeight) * W / palco.clientWidth, ab = FASE === 6 && abraco(); if (ab) escAlvo = grampo((H - 38 - b) / 752, .17, .32); pePlato = Math.max(H * .74, Math.min(H - 26, b + (ab ? 12 + 752 * escAlvo : 134))); }
  function atualizarCume(dt) {
    const a = tempoCume, t = tempoCume += dt, passou = k => a < k && t >= k;
    escA += (escAlvo - escA) * Math.min(1, dt * 3); if (passou(.01)) { escA = escAlvo = .32; pedraFim = { x: 186, y: TOPO - 30, vx: 0, vy: 0, a: 0 }; plat = 0; }
    if (FASE < 6) { if (passou(2.9)) { Som.efeito('medalha'); abrirCartao(); } return; }
    if (passou(2)) { Som.efeito('trava'); poeira(312, TOPO - 40, 4, '#e8d8c0'); } if (passou(3.3)) Som.efeito('trava'); if (passou(3.6)) Som.efeito('pedrinha');
    if (t > 3.4) { const p = pedraFim; if (p.x > bordaX(TOPO + 12) - 14) p.vx -= 34 * dt; else { p.vy += 240 * dt; p.vx *= 1 - dt * 1.4; } p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.vx * dt / 30; plat = grampo((t - 4.8) / 2.8, 0, 1); plat = plat * plat * (3 - 2 * plat); }
    if (passou(7.6)) { Som.efeito('trava'); Som.fase(0); } if (passou(TA + .2) && abraco()) { Som.efeito('verde'); for (let i = 0; i < n_(44); i++) solta(XA + rr(-110, 110), TOPO - rr(90, 210), rr(-60, 60), rr(-150, -20), 190, rr(1.4, 2.6), rr(3, 5), ['#ffd45a', '#e8432e', '#8cc63a', '#5aa9e6'][i % 4], 1); } if (passou(TF + 4)) $('#cume p').classList.add('on'); if (passou(TF + 9)) { abrirCartao(); Som.efeito('medalha'); }
  }

  // ---- Caches de desenho ----
  function limparCaches() { cen.clear(); ped.clear(); spr.clear(); chao = nuv = nvS = null; }
  aoCarregar = () => { for (const k of [cen, ped, spr]) for (const [i, v] of k) if (v?.falta || v?.cv?.falta) k.delete(i); }; // pintura chegou: redesenha o que saiu sem ela
  let cen = new Map(), ped = new Map(), spr = new Map(), chao = null;
  const HB = () => H + 170;
  const pega = (mapa, k, faz, max) => { let v = mapa.get(k); if (v === undefined) { v = faz(); mapa.set(k, v); if (mapa.size > max) mapa.delete(mapa.keys().next().value); } else { mapa.delete(k); mapa.set(k, v); } return v; };
  const pCen = i => pega(cen, i, () => cenario(i, HB(), Math.min(S, 2)), 3), pPed = n => pega(ped, n, () => pedacoParede(n, S), Math.ceil(H / ALT_PEDACO) + 4), pSpr = h => { const ruim = h.arte === 'trilho' && h === presa && trincas; return pega(spr, ruim ? h.id + '+' : h.id, () => agarra(h, S, ruim), 34); };
  function preparar() { // adianta um desenho por quadro enquanto o macaco descansa
    const n = Math.floor(camY / ALT_PEDACO) - 1; if (!ped.has(n)) return pPed(n);
    for (const h of AGARRAS) if (h.y < camY && h.y > camY - 260 && !spr.has(h.id)) return pSpr(h);
    const p = -m.y / CFG.pxPorMetro, i = setorDe(p); if (p % 100 > 45 && i < 9 && !cen.has(i + 1)) pCen(i + 1);
  }
  function fazerChao() { const im = imagem('chao.webp'), [k, x] = tela(W, 420, S); if (!pronta(im)) { k.falta = 1; return k; } const h = W * im.naturalHeight / im.naturalWidth; x.drawImage(im, 0, 0, W, h); if (h < 420) { x.save(); x.translate(0, 2 * h); x.scale(1, -1); x.drawImage(im, 0, 0, W, h); x.restore(); x.globalCompositeOperation = 'destination-over'; x.drawImage(im, 0, 0, W, h); } const a = document.createElement('canvas'); a.width = k.width; a.height = k.height; a.getContext('2d').drawImage(k, 0, 0); banho(x, W, 420, PAL[0].rocha, PAL[0].luz, .8); x.globalCompositeOperation = 'destination-in'; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(a, 0, 0); return k; }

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
  function desenhar() { // o adiantamento e o tremor da câmera só existem no desenho: a física não sabe deles
    const cam = camY; if (est !== 'fogueira' && est !== 'abertura' && est !== 'espera') camY += olhar + Math.sin(agora * 83) * treme; desenharQuadro(treme > .1 ? Math.sin(agora * 61 + 1) * treme * .6 : 0); camY = cam;
  }
  function desenharQuadro(lado) {
    Lencos.abrir(c, S, est === 'fogueira' || est === 'abertura' || est === 'espera' ? 0 : camY); c.setTransform(S, 0, 0, S, lado * S, 0); c.globalAlpha = 1; c.lineJoin = c.lineCap = 'round';
    if (est === 'fogueira' || est === 'abertura' || est === 'espera') desenharFogueira(); else desenharParede();
    Lencos.particulas(c);
    if (veu > .002) { c.fillStyle = `rgba(244,222,205,${grampo(veu, 0, 1)})`; c.fillRect(0, 0, W, H); }
  }
  // Espaço livre entre o recado e a tabuleta do nome, em unidades da tela: o macaco sempre cabe inteiro ali
  let livreTopo = 0, livreBase = 0;
  function medirFogueira() { const i = $('#inicio'), p = palco.getBoundingClientRect(), u = W / p.width; if (i.hidden || !u) return; const d = $('#diario'), r = (d.offsetHeight ? d.firstChild || d : $('h1')).getBoundingClientRect(); livreTopo = (r.bottom - p.top) * u; livreBase = ($('#quem').getBoundingClientRect().top - p.top) * u; }
  function desenharFogueira() {
    // k é a medida dos macacos; e, a do cenário (1024 x 1536): o chão fica logo acima da tabuleta e a imagem cobre a tela toda
    const t = agora, k = Math.max(W / 361, H / 652), pe = (livreBase || H - 240) + 2, e = Math.max(W / 1024, H / 1536, pe / 990, (H - pe) / 546), iw = 1024 * e, ih = 1536 * e, X = grampo(W * .8 - 732 * e, W - iw, 0), Y = pe - 990 * e; c.fillStyle = '#2c1a16'; c.fillRect(0, 0, W, H);
    if (pronta(foto)) c.drawImage(foto, X, Y, iw, ih);
    const fx = X + 732 * e, fy = Y + 905 * e, p = .5 + .25 * Math.sin(t * 9) + .15 * Math.sin(t * 23) + .1 * Math.sin(t * 5.1), q = t * (salvo.calmo ? 4 : 8), n = q | 0; // chama pintada em 6 quadros, um fundindo no outro
    let g; const luz = (r, a) => { c.save(); c.globalCompositeOperation = 'lighter'; g = c.createRadialGradient(fx, fy, 4, fx, fy, r); g.addColorStop(0, `rgba(255,150,50,${a})`); g.addColorStop(.35, `rgba(255,110,40,${a * .35})`); g.addColorStop(1, 'rgba(255,90,30,0)'); c.fillStyle = g; c.fillRect(fx - r, fy - r, 2 * r, 2 * r); c.restore(); }; luz(200 * k, .2 + p * .2);
    { const E = 400 / 512 * e, y = Y + 936 * e - 216 * E, m = grampo((q - n) * 2 - 1, 0, 1); desenhaPeca(c, 'chama' + n % 6, fx, y, E); if (m) { c.globalAlpha = m; desenhaPeca(c, 'chama' + (n + 1) % 6, fx, y, E); c.globalAlpha = 1; } } luz(70 * k, .06 + p * .08);
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < (salvo.calmo ? 4 : 13); i++) { const [u, v, w] = flocos[i], q = (t * (.13 + w * .12) + v) % 1, x = fx + (u - .5) * 26 * k + Math.sin(t * 1.4 + i * 2) * 16 * q * k - q * 34 * k, y = fy - q * 210 * k; elipse(c, x, y, 1.2 + w * 1.3, 1.2 + w * 1.3); c.fillStyle = `rgba(255,${170 + w * 60 | 0},90,${(1 - q) * .95})`; c.fill(); }
    c.restore();
    macacosNaFogueira(Math.min(fx - 292 * k, W * .37 - 124 * k), pe - 517 * k, k);
    // neblina passando no vale
    if (!salvo.calmo) for (let i = 0; i < 3; i++) { const x = (t * (5 + i * 2) + i * 210) % 640 - 200, y = Y + (560 + i * 60) * e; g = c.createRadialGradient(x, y / .25, 0, x, y / .25, 130); g.addColorStop(0, 'rgba(255,225,235,.2)'); g.addColorStop(1, 'rgba(255,225,235,0)'); c.save(); c.scale(1, .25); c.fillStyle = g; c.fillRect(x - 130, y / .25 - 130, 260, 260); c.restore(); }
    g = c.createLinearGradient(0, H - 230, 0, H); g.addColorStop(0, 'rgba(33,20,43,0)'); g.addColorStop(1, 'rgba(33,20,43,.7)'); c.fillStyle = g; c.fillRect(0, H - 230, W, 230);
  }
  function macacosNaFogueira(X, Y, k) { // de pé ao lado do fogo, virado para ele
    const chaoY = Y + 517 * k, alt = 214 * k, cabe = q => grampo((livreBase - livreTopo - 10) / ((temPose(q.id) ? alturaPose(q.id) / 418 : ALTURA_G[q.id] / 480) * alt + (q.id === 'monge' ? 13 * k : 0) + 8 * k), .4, 1), um = (j, x, y, a, e = 1, senta = true) => { if (a <= 0) return; const q = MACACOS[j], pr = !livre(q, salvo), novo = !pr && senta && temPose(q.id), f = VIRADO[q.id] && !novo ? -1 : 1; e *= cabe(q); c.save(); c.globalAlpha = a; c.translate(x, y); sombraPe(c, 88 * k * e, q.id === 'monge' ? .22 : .42); if (novo) c.translate(16 * k, -8 * k); else if (q.id === 'monge') c.translate(0, -9 * k + Math.sin(agora * 1.1) * 4 * k); c.scale(f, 1); if (novo) macacoDescansa(c, q.id, agora, est === 'fogueira' ? tEst : 0, caiu, alt * e / 418, pano(), salvo.calmo); else macacoPerto(c, q.id, salvo.calmo ? agora * .4 : agora, alt * e, pano(), pr); c.restore(); };
    if (est !== 'abertura') { const g = giro - desliza / 230; for (let j = 0; j < MACACOS.length; j++) { const d = j - g; if (Math.abs(d) < 1) um(j, X + (124 + d * 250) * k, chaoY - Math.abs(d) * 6 * k, 1 - Math.abs(d) ** 2, 1 - Math.abs(d) * .12); else if (Math.abs(d) < 2) { atlasDe(MACACOS[j].id, 1); if (livre(MACACOS[j], salvo)) temPose(MACACOS[j].id) || mascara(MACACOS[j].id, 2); } } return; }
    // Abertura: chega em três pulos, para junto do fogo e respira
    const t = tEst, s = (a, b) => { const q = grampo((t - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); }, u = grampo((t - .3) / 1.8, 0, 1), j = MACACOS.findIndex(m => m.id === quem());
    um(j, X + lerp(-110, 124, u) * k, chaoY - Math.abs(Math.sin(u * Math.PI * 3)) * 46 * (1 - u * .5) * k, 1, 1, u >= 1);
    const esc = 1 - s(2.2, 4); if (esc > 0) { c.fillStyle = `rgba(30,16,44,${esc * .5})`; c.fillRect(0, 0, W, H); } // a montanha aparece quando ele respira
  }
  function particulas(atras) { for (const p of parts) { if (p.tipo >= 2 !== atras) continue; const a = 1 - p.t / p.vida; c.save(); c.translate(p.x, p.y); c.globalAlpha = Math.min(1, a * 2); if (p.tipo === 2) { c.globalAlpha = a * .5; elipse(c, 0, 0, p.r * (2 - a), p.r * (2 - a)); pinta(c, p.cor); } else if (p.tipo === 3) { c.globalAlpha = a * .34; c.rotate(p.a); elipse(c, 0, 0, p.r * (5 + a * 9), p.r * .55 * a); pinta(c, p.cor); } else { c.rotate(p.a + p.t * 6); if (p.tipo === 1) { elipse(c, 0, 0, p.r * 1.3, p.r * .6); pinta(c, p.cor, 1.2); } else { poli(c, [[-p.r, 0], [0, -p.r], [p.r, .3 * p.r], [0, p.r]]); pinta(c, p.cor, 1.6); } } c.restore(); } }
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
    const perto = est === 'ar' ? aoAlcance() : null, mira = est === 'preso' && toque && carga > CFG.cargaInicio ? calcularMira() : null;
    Perigos.atras(c, camY, camY + H);
    for (const h of AGARRAS) { if (h.y < camY - 90 || h.y > camY + H + 70 || h.quebrada) continue; const s = pSpr(h), tr = h === presa && h.tipo === 'amarela' ? Math.sin(agora * 70) * 3 * (gasto / tempoAmarela) ** 2 : 0, x = h.x - s.L / 2 + tr, y = h.y - SP.topo - s.sobe, A = SP.alt + s.sobe; if (h === perto || mira?.acesas.has(h)) for (let k = 0; k < 8; k++) c.drawImage(s.br, x + Math.cos(k * TAU / 8) * 3.6, y + Math.sin(k * TAU / 8) * 3.6, s.L, A); c.drawImage(s.cv, x, y, s.L, A); 
      Perigos.sobre(c, h);
      if (h === presa && trincas && h.tipo === 'amarela' && !h.arte) { const r = semente(h.id); c.strokeStyle = '#3b1608'; c.lineWidth = 2.6; c.beginPath(); for (let k = 0; k < trincas * 3; k++) { let a = h.x + tr + (r() - .5) * h.w * .8, b = h.y - 5; c.moveTo(a, b); for (let q = 0; q < 3; q++) c.lineTo(a += (r() - .5) * 13, b += 9); } c.stroke(); } }
    if (camY + H > CHAO - 60) { if (!chao || chao.falta) chao = fazerChao(); c.drawImage(chao, 0, CHAO - 60, W, 420); }
    if (mira) desenharMira(mira);
    particulas(true); // poeira e rastro ficam atrás dele
    if (est === 'cume') FASE === 6 ? macacoFinal() : macacoCume(); else if (est !== 'resgate' || veu < .9) desenharMacaco(perto);
    if (est !== 'cume') { Perigos.mao(c); Perigos.frente(c, camY, camY + H); }
    particulas(false);
    c.restore();
    if (est === 'preso' && toque?.puxou) desenharPuxada();
    desenharNevoa(); if (est === 'preso' || est === 'ar') Perigos.ar(c, W, H);
    if (FASE === 0 && (i === 8 || (i === 7 && mix))) nuvensFrente(i === 8 ? 1 - mix : mix);
    if (est === 'queda' && !salvo.calmo) { c.strokeStyle = 'rgba(255,248,230,.5)'; c.lineWidth = 2; c.beginPath(); for (let k = 0; k < 18; k++) { const [u, v] = flocos[k], y = H - ((v + tEst * 2.4) % 1) * (H + 120); c.moveTo(u * W, y); c.lineTo(u * W, y + 40 + 60 * tEst); } c.stroke(); }
  }
  // ---- Mira: risco de giz na parede e as pedras que o salto alcança acesas ----
  let gizS = 0, giz = [];
  function fazerGiz() { // quatro tracinhos diferentes: miolo cheio, borda esfarelada, falhas e pó em volta
    gizS = S; giz = [0, 1, 2, 3].map(n => {
      const r = semente(71 + n * 13), g = () => r() + r() + r() - 1.5, [k, x] = tela(34, 20, S * 1.5), [k2, y] = tela(34, 20, S * 1.5); x.translate(17, 10); x.lineCap = 'round';
      x.strokeStyle = 'rgba(255,252,244,.85)'; for (let q = 0; q < 4; q++) { const v = (q - 1.5) * 1.15; x.lineWidth = 1.2 + r() * .7; x.beginPath(); x.moveTo(-6 + r() * 1.8, v + g() * .5); x.quadraticCurveTo(0, v + g() * .9, 6 - r() * 1.8, v + g() * .5); x.stroke(); }
      x.fillStyle = '#fffdf6'; for (let q = 0; q < 110; q++) { x.globalAlpha = .4 + r() * .6; const t = .4 + r() * .8; x.fillRect((r() - .5) * 14, g() * 2.5, t, t); }
      for (let q = 0; q < 26; q++) { x.globalAlpha = .2 + r() * .3; const t = .4 + r() * .6; x.fillRect((r() - .5) * 19, g() * 5, t, t); }
      x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 1; for (let q = 0; q < 30; q++) { x.globalAlpha = .35 + r() * .5; const t = .4 + r() * .7; x.fillRect((r() - .5) * 15, (r() - .5) * 5.4, t * (1 + r() * 1.6), t * .8); }
      y.shadowColor = 'rgba(34,16,34,.95)'; y.shadowBlur = 3.2 * S; y.drawImage(k, 0, 0, 34, 20); y.shadowBlur = 0; y.drawImage(k, 0, 0, 34, 20); return k2;
    });
  }
  function calcularMira() { // mesma física do salto, com o vento e as pedras móveis no lugar em que estarão
    const i = forca(), o = { x: m.x, y: m.y, vx: i.vx, vy: i.vy }, P = [[o.x, o.y]], total = (.75 + .4 * i.p) / PASSO, acesas = new Set(), extra = comLenco('carvao') ? CFG.lencoCarvao : 0;
    const perto = AGARRAS.filter(h => h !== presa && !h.quebrada && h.tipo !== 'vermelha' && h.y > m.y - 380 && h.y < m.y + 90); let fim = 0, alto = 0;
    for (let k = 1; k < total && o.y < m.y + 60; k++) {
      const t = mundo + k * PASSO; o.vx += Perigos.vento(t) * PASSO; passoFisica(o); P.push([o.x, o.y]); if (o.vy < 0) alto = k;
      for (const h of perto) if (!acesas.has(h) && Math.abs(o.y - h.y) <= CFG.alcanceY + extra && Math.abs(o.x - xEm(h, t)) <= h.w / 2 + CFG.alcanceX + extra) { acesas.add(h); fim = k; }
    }
    return { P: P.slice(0, Math.max(alto + 1, acesas.size ? fim + 12 : alto + 20)), acesas };
  }
  function desenharPuxada() { // de onde o dedo partiu: voltar para dentro do círculo cancela
    const { x, y, ax, ay } = toque, by = Math.max(y, ay), L = Math.hypot(ax - x, by - y), R = CFG.puxadaMorta, volta = L <= R;
    c.save(); c.lineCap = 'round'; for (const [cor, l] of [['rgba(34,16,34,.4)', 5], [volta ? 'rgba(255,252,244,.95)' : 'rgba(255,252,244,.6)', 2.4]]) { c.strokeStyle = cor; c.lineWidth = l; c.beginPath(); c.arc(x, y, R, 0, TAU); if (!volta) { c.moveTo(x + (ax - x) / L * R, y + (by - y) / L * R); c.lineTo(ax, by); } c.stroke(); }
    c.restore();
  }
  function desenharMira({ P }) { // os tracinhos ficam presos à distância da mão: não correm enquanto a força muda
    if (gizS !== S) fazerGiz(); let d = -12, n = 0; const T = [];
    for (let k = 1; k < P.length; k++) { const dx = P[k][0] - P[k - 1][0], dy = P[k][1] - P[k - 1][1]; d += Math.hypot(dx, dy); if (d >= 21) { d -= 21; T.push([P[k][0], P[k][1], Math.atan2(dy, dx), n++]); } }
    for (const [x, y, a, q] of T) { c.save(); c.globalAlpha = Math.min(1, .62 + (T.length - q) * .13); c.translate(x, y); c.rotate(a + (q * 7 % 5 - 2) * .025); c.drawImage(giz[q * 3 % 4], -17, -10, 34, 20); c.restore(); }
  }
  const figura = (q, fx = 1) => { c.scale(fx, 1); macaco(c, quem(), q, pano()); };
  function quadroDe(p) { // qual quadro mostrar agora
    if (est === 'preso') { if (corpo.pegou && tEst < .49 && !(p > .1 && tEst > .14)) return naLista(PEGA, tEst); return p > .06 ? p < .22 ? 12 : p < .42 ? 13 : p < .62 ? 14 : p < .82 ? 15 : 16 : susto > .5 ? 14 : parado(agora); }
    if (est === 'ar') { const r = naLista(SOBE, tEst); if (r >= 0) { corpo.solto = 0; return r; } if (m.vy > 0 && origem && m.y > origem.y + 70) { corpo.solto ||= tEst; const k = tEst - corpo.solto, q = naLista(CAINDO, k); return q >= 0 ? q : 28 + (k * 10 | 0) % 6; } return 22 + (tEst * 9 | 0) % 4; }
    if (est === 'queda') { const q = corpo.solto ? -1 : naLista(CAINDO, tEst); return q >= 0 ? q : 28 + (tEst * 10 | 0) % 6; }
    if (est === 'chegada') { const f = chegouRepetindo ? .3 : .45; if (tEst < f) return 22 + (tEst * 9 | 0) % 4; const q = naLista(PEGA, tEst - f); return q >= 0 ? q : parado(agora); }
    if (est === 'cume') return corpo.pegou ? Math.max(34, naLista(PEGA, tempoCume)) : 0;
    return parado(agora);
  }
  function poseNova(p) { // poses pintadas para momentos especiais; -1 = segue nos quadros comuns
    if (!temPose(quem())) return -1;
    if (est === 'preso' && p < .06 && !(corpo.pegou && tEst < .49)) { if (presa.tipo === 'amarela' && trincas > 1) return TRIZ; if (presa.ob === 'molhada' && !comLenco('chuva') && tEst > CFG.tempoMolhada * .6) return TRIZ; if (presa.ob === 'seca' && !comLenco('cachoeira') && tEst > CFG.tempoSeca * .6) return CANSADO; if (!toque && Math.abs(Perigos.vento(mundo)) > 60) return VENTO; if (!toque && tEst > 6 && (tEst - 6) % 9 < 2.8) return CANSADO; }
    if (est === 'ar') { if (corpo.largou && tEst < .38) return ESCORREGA; if (corpo.mortal && tEst > .17 && m.vy < -130) return MORTAL; }
    if (est === 'queda' && corpo.golpe && tEst < .6) return ATINGIDO;
    return -1;
  }
  // Corpo em movimento: a mesma pessoa da pedra ao platô, sem trocar de desenho de repente
  const eu = () => { const b = Corpo.boneco('subida', quem()); b.peito = b.P[Gestos.ALCANCE].raiz; return b; };
  function corpoNaPedra() {
    const b = eu(), [px, py] = b.peito, f = Math.abs(corpo.fv) < .15 ? .15 * (Math.sign(corpo.fv) || 1) : corpo.fv, nova = est === 'cume' ? -1 : poseNova(corpo.carga), chega = chegouRepetindo ? .3 : .45, e = grampo(corpo.est, -14, 26), queda = est === 'queda'; let y = 0;
    if (nova === VENTO) corpo.f = -Math.sign(Perigos.vento(mundo)) || 1; if (est === 'chegada') y = 150 * (1 - grampo(tEst / chega, 0, 1)) ** 2;
    if (est === 'ar') { if (tEst < .2) corpo.solto = 0; else if (m.vy > 0 && origem && m.y > origem.y + 70) corpo.solto ||= tEst; }
    const tr = est === 'preso' && presa?.tipo === 'amarela' && trincas ? Math.sin(agora * 60) * trincas * .6 : 0, mortal = nova === MORTAL ? TAU * grampo((tEst - .17) / ((corpo.mortal - 130) / CFG.gravidade - .17), 0, 1) : 0, gira = corpo.th * (est === 'ar' ? 1 : .8) + (queda ? corpo.gira * 1.5 : 0);
    c.save(); c.translate(m.x + corpo.dx + tr, m.y + corpo.dy + y); if (queda) c.translate(px * ESC_M * f, py * ESC_M); c.rotate(gira); if (queda) c.translate(-px * ESC_M * f, -py * ESC_M);
    c.scale(ESC_M * f * (1 - e * .004), ESC_M * (1 + e * .006)); if (mortal) { c.translate(px, py); c.rotate(mortal); c.translate(-px, -py); }
    b.lugar('pedra', m.x, m.y, ESC_M, f); Gestos.escalada(b, { est, tEst, m, corpo, presa, p: est === 'preso' ? corpo.carga : 0, nova, solto: corpo.solto, perto: est === 'ar' && aoAlcance(), calmo: salvo.calmo, giro: gira * Math.sign(f), chega, susto, toque }, agora); b.ate(agora); b.desenha(c, pano()); c.restore();
  }
  function corpoNoChao(x, y, i, t) { const b = eu(), f = Math.abs(corpo.fv) < .15 ? .15 : corpo.fv; c.save(); c.translate(x, y); c.scale(ESC_M * f, ESC_M); b.lugar('chao', x, y, ESC_M, f); Gestos.topo(b, quem(), i, t, salvo.calmo); b.ate(agora); b.desenha(c, pano()); c.restore(); }
  function desenharMacaco() {
    if (Corpo.ok(quem())) return corpoNaPedra();
    const id = quem(), f = Math.abs(corpo.fv) < .15 ? .15 * (Math.sign(corpo.fv) || 1) : corpo.fv, q = quadroDe(corpo.carga); let y = 0;
    if (est === 'chegada') { const k = grampo(tEst / (chegouRepetindo ? .3 : .45), 0, 1); y = 150 * (1 - k) ** 2; } // sobe num salto até a primeira pedra
    if (est === 'queda' && corpo.antes >= 0 && corpo.antes < 26) { const a = peitoDe(id, corpo.antes), b = peitoDe(id, q); corpo.dx += (a[0] - b[0]) * f; corpo.dy += a[1] - b[1]; } corpo.antes = q; // o corpo não pula na troca de pose
    c.save(); c.translate(m.x + corpo.dx, m.y + corpo.dy + y);
    const e = grampo(corpo.est, -14, 26), tr = est === 'preso' && presa?.tipo === 'amarela' && trincas ? Math.sin(agora * 60) * trincas * .6 : est === 'preso' && corpo.carga > .9 ? Math.sin(agora * 46) * .5 : 0;
    if (est === 'queda') { const [px, py] = peitoDe(id, q); c.translate(px * f, py); c.rotate(corpo.th + corpo.gira * 1.5); c.translate(-px * f, -py); } else c.rotate(corpo.th * (est === 'ar' ? 1 : .8));
    const nova = poseNova(corpo.carga), E = ESC_M * 1.08; if (nova !== corpo.nova) { if (est === 'preso') corpo.vest += 70; corpo.nova = nova; } // um solavanco disfarça a troca
    c.translate(tr, 0); c.scale(1 - e * .004, 1 + e * .006);
    if (nova < 0) figura(q, f); else { c.scale(nova === VENTO ? -Math.sign(Perigos.vento(mundo)) || 1 : f, 1); if (nova === MORTAL || nova === ATINGIDO) c.translate(...peitoDe(id, q)); if (nova === MORTAL) c.rotate(TAU * grampo((tEst - .17) / ((corpo.mortal - 130) / CFG.gravidade - .17), 0, 1)); pose(c, id, nova, E, pano()); }
    c.restore();
  }
  function desenharCume() { // platô pintado, com a bandeira e a pedra
    const y = TOPO + 8, fim = FASE === 6, b = bordaX(y), t = fim && est === 'cume' ? tempoCume : 0, q = pedraFim || { x: 186, y: y - 38, a: 0 }, corda = (...p) => { c.beginPath(); p.forEach((a, i) => i ? c.lineTo(...a) : c.moveTo(...a)); c.strokeStyle = '#2a1626'; c.lineWidth = 5.4; c.stroke(); c.strokeStyle = '#d9a648'; c.lineWidth = 3; c.stroke(); c.setLineDash([3, 4]); c.strokeStyle = '#8a5a1e'; c.lineWidth = 1; c.stroke(); c.setLineDash([]); };
    if (fim) { // a roda gira, a pedra desce, a plataforma sobe com os outros
      const py = lerp(y + 620, y + 6, plat), g = plat * 5 + (t > 2 && t < 3.4 ? (t - 2) * .4 : 0), R = 62; c.save(); c.translate(338, y - 74); c.rotate(-g); peca(c, 'roda', -R, -R, R * 2, R * 2); c.restore();
      const mx = b + 10; corda([330, y - 74 - R * .86], [mx + 4, y - 104], [50, y - 92], [50, py - 6]);
      if (plat > 0) peca(c, 'v8', -40, py - 12, 180, 96);
      peca(c, 'mastro', mx - 8, y - 112, 104, 114);
    }
    if (fim && q.y > y - 20) desenharPedraFim(q);
    const L = 414 - b + 16; peca(c, 'laje', b - 16, y - 24, L, L * PEDRAS.laje[3] / PEDRAS.laje[2]);
    if (fim) { if (q.y <= y - 20) desenharPedraFim(q); } else { peca(c, 'mastro', 282, y - 124, 118, 130); peca(c, 'pedra', 262, y - 58, 88, 65); }
  }
  const desenharPedraFim = q => { if (q.y > TOPO + 800) return; c.save(); c.translate(q.x, q.y); c.rotate(q.a); elipse(c, 0, 0, 40, 32); c.save(); c.clip(); peca(c, 'pedra', -44, -34, 88, 74); c.restore(); c.strokeStyle = '#2a1a26'; c.lineWidth = 2.6; c.stroke(); c.restore(); };
  const comemora = () => tempoCume > 13 || FASE < 6 && tempoCume % 7 > 4.4;
  function noPlato(x, y, f, e = 1) { if (Corpo.ok(quem())) { corpo.f = f; c.save(); c.translate(x, y); sombraPe(c, 52); c.restore(); return corpoNoChao(x, y - (quem() === 'monge' && comemora() ? 3 + Math.sin(agora * 2) * 3 : 0), est === 'cume' && comemora() ? GRITA : ORGULHO, agora); } if (temPose(quem())) { const s = Math.sin(agora * 1.8) * .01; c.save(); c.translate(x, y); sombraPe(c, 52); if (quem() === 'monge' && est === 'cume' && comemora()) c.translate(0, Math.sin(agora * 2) * 3); c.scale(f, e + s); pose(c, quem(), est === 'cume' && comemora() ? GRITA : ORGULHO, ESC_M * .96, pano()); c.restore(); return; } c.save(); c.translate(x, y); sombraPe(c, 52 * e); if (quem() === 'monge') c.translate(0, -7 + Math.sin(agora * 2) * 2); c.scale(f * (VIRADO[quem()] ? -1 : 1), 1); if (!macacoPerto(c, quem(), agora, 112 * e, pano())) macaco(c, quem(), (agora * 6 | 0) % 8, pano()); c.restore(); }
  function saltinho(k, x0, y0, x1, y1, f) { if (Corpo.ok(quem())) { const b = eu(), x = lerp(x0, x1, k), y = lerp(y0, y1, k) - Math.sin(k * Math.PI) * 52 - 126 * k; b.zera(); b.prende = 1; b.alvo = [[k < .4 ? Gestos.SALTO : Gestos.ALCANCE, 1]]; b.pressa = 1.3; c.save(); c.translate(x, y); c.scale(ESC_M * corpo.fv, ESC_M); b.lugar('pedra', x, y, ESC_M, corpo.fv); b.ate(agora); b.desenha(c, pano()); c.restore(); return; } c.save(); c.translate(lerp(x0, x1, k), lerp(y0, y1, k) - Math.sin(k * Math.PI) * 52 - 126 * k); figura(k < .2 ? 18 : k < .5 ? 19 : 22 + (k * 6 | 0) % 4, f); c.restore(); }
  const CHEGANDO = [[.7, PUXA], [1.1, APOIA], [1.55, LEVANTA], [2, ORGULHO], [2.35, BATE], [4.4, GRITA]], CHEGANDO2 = [[.7, PUXA], [1.1, APOIA], [1.55, LEVANTA], [1.9, ORGULHO], [2.8, BATE], [4.4, GRITA]]; // sobe na borda, levanta e comemora; só o Garagista bate o pé rápido e treme no grito
  function macacoSobeNoTopo(t) {
    const G = quem() === 'garagista', i = naLista(G ? CHEGANDO : CHEGANDO2, t), y = TOPO + 8, k = grampo((t - 1.1) / .8, 0, 1), sai = i === PUXA ? grampo((t - .3) / .4, 0, 1) * 10 : 0, g = G && i === GRITA ? Math.sin(t * 38) * (salvo.calmo ? 0 : 1.1) * Math.max(0, 3.4 - t) : 0, p = G && i === BATE ? Math.sin(grampo((t - 2) / .35, 0, 1) * Math.PI) * 7 : quem() === 'monge' && i === GRITA ? 4 + Math.sin(t * 2.4) * 3 : 0;
    if (Corpo.ok(quem())) { const x = lerp(m.x, 210, k * k * (3 - 2 * k)); if (i !== PUXA) { c.save(); c.translate(x, y); sombraPe(c, 52); c.restore(); } return corpoNoChao(x + g, y - sai - (G ? 0 : p), i, t); }
    c.save(); c.translate(lerp(m.x, 210, k * k * (3 - 2 * k)) + g, y - sai - p); if (i !== PUXA) sombraPe(c, 52); const s = Math.sin(t * 9) * .008; c.scale(1, 1 + s); pose(c, quem(), i, ESC_M * .96, pano()); c.restore();
  }
  function macacoCume() { if (temPose(quem()) && tempoCume >= .3 && tempoCume < 4.4) return macacoSobeNoTopo(tempoCume); const t = tempoCume, k = grampo((t - .3) / .7, 0, 1), x = 210; if (t < .3) return desenharMacaco(); if (k < 1) return saltinho(k, m.x, m.y, x, TOPO + 8, x > m.x ? 1 : -1); noPlato(x, TOPO + 8, 1, 1 + .1 * Math.max(0, .3 - (t - 1)) * Math.sin(t * 30)); }
  function macacoFinal() { // salta para o platô, solta a pedra e espera os outros
    const t = tempoCume, k = grampo((t - .3) / .7, 0, 1), x = 252; if (t < .3) return desenharMacaco(); if (k < 1) return saltinho(k, m.x, m.y, x, TOPO + 8, 1); const emp = t > 2.6 && t < 3.6 ? Math.sin((t - 2.6) * Math.PI) * 24 : 0, sai = grampo((t - 4.6) / .8, 0, 1); const ab = abraco(), junta = ab ? grampo((t - TA) / .35, 0, 1) : 0; if (junta < 1) { c.save(); c.globalAlpha = 1 - junta ** 3; noPlato(lerp(x - emp + sai * 34, XA, junta), TOPO + 8, t < 1.6 ? 1 : -1); c.restore(); }
    const outros = MACACOS.filter(q => q.id !== quem() && livre(q, salvo)), py = lerp(TOPO + 628, TOPO + 14, plat); // chegam na plataforma e cada um salta para o seu lugar
    if (plat > 0 && junta < 1) outros.forEach((q, i) => { const n = outros.length - 1 - i, x0 = 14 + i * (n + i > 1 ? 19 : 44), x1 = [218, 172, 126, 74, 24][n], u = grampo((t - 7.6 - n * .28) / .5, 0, 1); c.save(); c.globalAlpha = 1 - junta ** 3; c.translate(lerp(lerp(x0, x1, u), XA, junta), lerp(py, n < 3 ? TOPO + 9 : py, u) - Math.sin(u * Math.PI) * 44 - Math.sin(junta * Math.PI) * 24); c.scale(VIRADO[q.id] ? -1 : 1, 1); macacoPerto(c, q.id, agora + i * .4, 66, pano()); c.restore(); });
    if (junta > .6) { // o abraço dos seis: aparece num pulinho e fica respirando
      const v = t - TA - .21, s = v < .5 ? 1 - Math.cos(v * 17) * Math.exp(-v * 11) : 1, r = Math.sin(t * 2.2) * .008, im = pintado('abraco', 0, pano()); c.save(); c.translate(XA, TOPO + 10); sombraPe(c, 330 * escA, .4); c.globalAlpha = grampo(v / .12, 0, 1); c.scale(escA * s * (1 - r), escA * s * (1 + r)); c.drawImage(im, -391, -746); Lencos.vivo(c, 'abraco', 0, 0, -391, -746, 834, 752, 834, 752, 0, 0, pano()); c.restore();
    }
  }
  const TA = 10, XA = 214, abraco = () => todosJuntos() && pronta(atlasDe('abraco')) && pronta(mascara('abraco')); // TA: quando os seis se abraçam. O desenho tem 834 x 752, com os pés do Marreta em 391

  // ---- Fogueira: escolher macaco, fases, oficina e ajustes ----
  let vendo = 0, giro = 0, desliza = 0;
  const FRUTINHA = '<svg class="ic" role="img" aria-label="com fruta"><use href="#fruta"/></svg>', ARRUELA = '<img class="ic" src="assets/ui/porca.webp" alt="Prestígio">';
  function fimAbertura() { ir('fogueira'); giro = vendo; $('#legenda').classList.remove('on'); $('#inicio').classList.add('on'); if (novos.length) ficha(novos.shift(), true); }
  function passar(d) { const v = grampo(vendo + d, 0, MACACOS.length - 1); if (v === vendo) return; giro -= desliza / 230; desliza = 0; vendo = v; Som.efeito('toque'); if (livre(MACACOS[v], salvo)) { salvo.macaco = MACACOS[v].id; salvar(); } placa(); }
  function placa() {
    const q = MACACOS[vendo], preso = !livre(q, salvo), f = completa() ? salvo.corrida?.f || 0 : salvo.fase; $('#qnome').textContent = preso ? '???' : q.nome; $('#qoficio').textContent = preso ? q.pede + (q.todos ? ` (${salvo.tops.filter(x => x !== q.id).length} de 5)` : '') : q.lema; $('#qantes').disabled = !vendo; $('#qdepois').disabled = vendo === MACACOS.length - 1;
    const b = $('#comecar'); b.disabled = preso; b.innerHTML = preso ? 'Ainda não chegou' : `Subir<small>${completa() ? 'Subida completa • ' : ''}Fase ${f + 1}: ${FASES[f].nome}</small>`; $('#saldo').innerHTML = `${ARRUELA}${milhar(salvo.prest)}${salvo.fruta ? FRUTINHA : ''}`;
  }
  $('#qantes').onclick = () => passar(-1); $('#qdepois').onclick = () => passar(1); $('#qual').onclick = () => { if (livre(MACACOS[vendo], salvo)) ficha(MACACOS[vendo]); };
  const painel = (titulo, html) => { $('#ptitulo').textContent = titulo; $('#pcorpo').innerHTML = html; $('#pcorpo').scrollTop = 0; $('#painel').hidden = false; retrato = null; icones = []; $('#pfechar').focus({ preventScroll: true }); };
  const fechar = () => { $('#painel').hidden = true; retrato = null; if (est === 'fogueira') { placa(); diario(); if (novos.length) ficha(novos.shift(), true); } };
  $('#pfechar').onclick = fechar; let retrato = null, icones = [];
  function ficha(q, novo) { painel(novo ? 'Chegou mais um!' : 'Garagismo', `<article class="ficha"><small>Garagismo <i>/</i> ${String(MACACOS.indexOf(q) + 1).padStart(2, '0')} <i>/</i> ${q.lema}</small><h3>${q.nome}</h3><b>${q.todos ? 'Lendário • ' : ''}${q.pede}</b>${q.texto.map(t => `<p>${t}</p>`).join('')}<canvas id="retrato" width="720" height="700" role="img" aria-label="${q.nome}"></canvas>${novo ? `<button class="grande" data-f="usar" data-v="${q.id}">Subir com ${q.nome}</button>` : ''}</article>`); retrato = [$('#retrato').getContext('2d'), q.id, 600]; if (novo) Som.efeito('medalha'); }
  function fases() {
    const estrela = n => MEDALHAS.map((m, i) => `<img src="assets/ui/${i < n ? 'porca' : 'apagada'}.webp" alt="" title="${m.nome}">`).join('');
    painel('Fases', FASES.map((f, i) => { const s = salvo.fases[i], aberta = !i || salvo.fases[i - 1].feita; return `<div class="linha ${!completa() && salvo.fase === i ? 'sel' : ''} ${aberta ? '' : 'fechada'}"><button data-f="fase" data-v="${i}" ${aberta ? '' : 'disabled'}><img class="mundo" src="assets/ui/f${i + 1}.webp" alt=""><b>${i + 1}. ${f.nome}</b><span>${milhar(i * 1000)} a ${milhar(i * 1000 + 1000)} m • modo ${f.modo.toLowerCase()}</span><span class="tempo">${s.t ? `${relogio(s.t)}${s.fr ? FRUTINHA : ''}${selo(s.l)}` : aberta ? 'Sem tempo ainda' : 'Termine a fase anterior'}</span><span class="meds" aria-label="${s.med} de 3 medalhas">${aberta ? estrela(s.med) : '<img class="cadeado" src="assets/ui/cadeado.webp" alt="Trancada">'}</span></button>${s.t ? `<button class="mini" data-f="desafiar" data-v="${i}">Desafiar</button>` : ''}</div>`; }).join('')
      + `<div class="linha ${completa() ? 'sel' : ''}"><button data-f="fase" data-v="7"><b>Subida completa</b><span>As sete fases seguidas, 0 a 7.000 m. Caiu, volta ao começo da fase e o relógio continua.</span><span class="tempo">${salvo.completa ? `Melhor: ${relogio(salvo.completa.t)}${salvo.completa.fr ? FRUTINHA : ''}${selo(salvo.completa.l)}` : ''}${salvo.corrida ? `${salvo.completa ? '<br>' : ''}Em andamento: fase ${salvo.corrida.f + 1}, ${relogio(salvo.corrida.t)}` : ''}</span></button>${salvo.completa ? '<button class="mini" data-f="desafiar" data-v="7">Desafiar</button>' : ''}</div>${salvo.corrida ? '<button class="solto" data-f="zerar">Recomeçar a subida completa do zero</button>' : ''}<h3>Medalhas de tempo</h3>${FASES.map((f, i) => `<p class="fina">${i + 1}. ${CFG.medalhas[i].map((t, k) => `${MEDALHAS[k].nome} ${relogio(t).slice(0, -2)}`).join(' • ')}</p>`).join('')}`);
  }
  function oficina(rolar = 0) {
    painel('Oficina', `<div class="vitrine"><canvas id="previa" width="520" height="500" aria-label="Seu macaco com o lenço"></canvas><p><span class="moeda">${ARRUELA}${milhar(salvo.prest)}</span>Cada 100 m rende 10. Fase nova e medalhas rendem mais.</p></div>
      <div class="peca"><span class="desenho">${FRUTINHA}</span><div><b>${FRUTA.nome}</b><p>${FRUTA.texto} O tempo sai marcado com a fruta.</p></div><button data-f="fruta" ${salvo.fruta || salvo.prest < FRUTA.preco ? 'disabled' : ''}>${salvo.fruta ? 'Na bolsa' : ARRUELA + FRUTA.preco}</button></div>`
      + LENCOS.map(r => { const tem = salvo.lencos.includes(r.id), usa = salvo.lenco === r.id; return `<div class="peca ${r.tipo === 'Lendário' ? 'lenda' : r.tipo === 'Raro' ? 'rara' : ''}"><canvas class="desenho" width="144" height="144" data-r="${r.id}"></canvas><div><b>${r.nome}</b><small>${r.tipo}</small><p>${r.texto}</p>${r.faz ? `<p class="faz"><img src="assets/ui/l-${r.id}.webp" alt="">${r.faz}</p>` : ''}</div><button data-f="${tem ? 'vestir' : 'comprar'}" data-v="${r.id}" aria-pressed="${usa}" ${usa || !tem && salvo.prest < r.preco ? 'disabled' : ''}>${tem ? usa ? 'Usando' : 'Usar' : ARRUELA + r.preco}</button></div>`; }).join(''));
    icones = [...document.querySelectorAll('[data-r]')].map(k => [k, k.getContext('2d'), k.dataset.r]);
    retrato = [$('#previa').getContext('2d'), quem(), 430]; $('#pcorpo').scrollTop = rolar;
  }
  function desenharRetrato() { const [x, id, alt] = retrato, w = x.canvas.width, h = x.canvas.height; Lencos.abrir(x, 1); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.translate(w * (.5 + (APOIO[id][1] - .5) * (VIRADO[id] ? -1 : 1) * alt / 480 * CELG / w), h * .94); sombraPe(x, w * .34, .3); x.scale(VIRADO[id] ? -1 : 1, 1); if (alt < 500 && Corpo.ok(id)) { const b = Corpo.boneco('retrato', id); x.translate(52, 0); x.scale(1.12, 1.12); Gestos.descanso(b, id, OLHA, agora, salvo.calmo); b.ate(agora); b.desenha(x, pano()); } else if (alt < 500 && temPose(id)) { x.translate(52, 0); x.scale(1, 1 + Math.sin(agora * 1.7) * .011); pose(x, id, OLHA, 1.12, pano()); } else macacoPerto(x, id, agora, alt, pano()); Lencos.particulas(x);
    const v = icones.length && $('#pcorpo').getBoundingClientRect(); for (const [k, q, l] of icones) { const r = k.getBoundingClientRect(); if (r.bottom > v.top && r.top < v.bottom) Lencos.icone(q, l, k.width); } } // só os que aparecem na tela
  function ajustes() {
    painel('Ajustes', `<div class="ops">${OPS}</div><h3>Como jogar</h3><p><b>Pular:</b> puxe o dedo para baixo e solte, como um estilingue. Quanto mais puxar, mais longe ele vai. Puxou para a esquerda, ele salta para a direita. Para cancelar, volte o dedo ao começo e solte.</p><p><b>Agarrar:</b> no ar, toque quando o macaco passar pela pedra. Na mira, as pedras que ele alcança ficam acesas.</p><p><b>Verde</b> segura sempre. <b>Amarela</b> quebra em pouco tempo e depois nasce de novo. <b>Vermelha</b> tem espinho.</p><p><b>Obstáculos:</b> da fase 2 em diante, algumas pedras têm surpresa. Se a mão soltar, toque logo para segurar de novo. Na fase 5, o vento empurra o salto e o risco de giz já mostra o desvio.</p><p><b>Névoa:</b> começa a subir aos 100 m de cada fase e espera na pedra dos 500 m.</p>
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
    comprar(v) { const r = LENCOS.find(r => r.id === v); if (salvo.lencos.includes(v) || salvo.prest < r.preco) return; salvo.prest -= r.preco; salvo.lencos.push(v); Som.efeito('medalha'); FAZ.vestir(v); },
    vestir(v) { if (!salvo.lencos.includes(v)) return; salvo.lenco = v; Som.efeito('toque'); salvar(); oficina($('#pcorpo').scrollTop); Lencos.limpar(); agitar(16); },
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
    cv.width = Math.round(lw * S / e); cv.height = Math.round(h * S / e); S = cv.width / W; limparCaches(); medirFogueira(); if (est !== 'fogueira' && est !== 'abertura') camY = m.y - H * CFG.alturaMao;
  }
  let antes = 0, manual = false;
  function laco(t) { const dt = Math.min(.05, (t - antes) / 1000 || 0); antes = t; Corpo.ritmo(dt); if (!manual) { if (!pausado) atualizar(dt); else Lencos.passo(0, salvo.calmo); desenhar(); if (retrato) desenharRetrato(); } requestAnimationFrame(laco); }
  const px = e => (e.clientX - palco.getBoundingClientRect().left) * W / palco.clientWidth, py = e => (e.clientY - palco.getBoundingClientRect().top) * W / palco.clientWidth, botao = e => e.target.closest?.('button,#pausa,#painel,#cartao');
  addEventListener('pointerdown', e => { if (botao(e) || (e.pointerType === 'mouse' && e.button)) return; e.preventDefault(); Som.iniciar(); baixar(px(e), e.pointerId, py(e)); }, { passive: false });
  addEventListener('pointermove', e => mover(px(e), e.pointerId, py(e)));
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
  document.fonts?.ready.then(medirFogueira); $('#placa').addEventListener('load', medirFogueira);
  let tm; addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(medir, 120); });
  { const d = /^([0-7])\.(\d{3,7})\.([a-z]+)$/.exec(new URLSearchParams(location.search).get('desafio') || ''); if (d) { salvo.desafio = { f: +d[1], t: d[2] / 10, q: MACACOS.some(m => m.id === d[3]) ? d[3] : 'garagista' }; if (d[1] === '7') salvo.modo = 'completa'; else if (d[1] === '0' || salvo.fases[d[1] - 1].feita) { salvo.modo = 'fase'; salvo.fase = +d[1]; } salvar(); try { history.replaceState(null, '', location.pathname); } catch (e) {} } }
  Perigos.ligar({ get m() { return m; }, get est() { return est; }, get presa() { return presa; }, get tEst() { return tEst; }, get mundo() { return mundo; }, get agora() { return agora; }, get camY() { return camY; }, get H() { return H; }, get calmo() { return salvo.calmo; },
    lenco: comLenco, dica: lembrar, derrubar, efeito: n => Som.efeito(n), empurra(v) { corpo.vth += v; }, faisca(x, y) { for (let i = 0; i < n_(8); i++) solta(x, y - 4, rr(-120, 120), rr(-170, -30), 520, .5, rr(1.5, 3), '#ffb03a'); }, penas(x, y) { folhas(x, y, 9, '#a8683a'); },
    esbarrao(d) { pancada(3); embalo((d || 1) * 500, 0, 1); if (d) { m.vx = m.vx * .55 + d * 30; susto = 1; } else { corpo.vth += 1.2; susto = 1; } } });
  Perigos.preparar(); if (salvo.fase || completa()) trocarFase(completa() ? salvo.corrida?.f || 0 : salvo.fase);
  atlasDe(quem(), 2); mascara(quem(), 2);
  medir(); ops(); fogueira(); $('#inicio').classList.remove('on'); ir('abertura'); giro = vendo; veu = 1; setTimeout(() => est === 'abertura' && $('#legenda').classList.add('on'), 3000); requestAnimationFrame(laco);
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
  return {
    relampago() { raio = 1; raioX = 20 + Math.random() * 90; raioS = Math.random() * 1e6; },
    // Só para os testes automáticos
    _: { calcularMira, forca, puxar(q, d, id = 1) { // para os testes: põe o dedo onde dá a carga q e a mira d
        const p = grampo((q - CFG.cargaInicio) / (CFG.cargaMax - CFG.cargaInicio), .001, 1), a = d / CFG.arrasteMax * CFG.anguloMax * Math.PI / 180, L = CFG.puxadaMorta + p * (CFG.puxadaMax - CFG.puxadaMorta); baixar(200, id, 300); mover(200 - Math.sin(a) * L, id, 300 + Math.cos(a) * L); }, manual(v) { manual = v; }, passo(dt) { atualizar(dt); }, desenhar, baixar, mover, soltar, comecar, trocarFase, fogueira, cair, vencer, ficha: i => ficha(MACACOS[i]), oficina, livreEm: livre, codigo, usarCodigo, ganhar, limpar, pular() { if (est === 'abertura') fimAbertura(); }, fechar, get e() { return { est, tEst, m, presa, camY, H, carga, toque, salvo, tempoCume, crono, mundo, gasto, base, comFruta, usouFruta, segura, vendo, novos, arraste, get nevoa() { return nevoa; }, set nevoa(v) { nevoa = v; }, set tempoCume(v) { tempoCume = v; }, corpo, parts, tFrase }; },
      ir(id) { chegar(); presa = AGARRAS[id]; m.x = presa.x; m.y = presa.y; camY = m.y - H * CFG.alturaMao; setorVisto = setorMax = setorDe(presa.m); presa.ob === 'seca' && (presa.calor = 0); segura = presa; veu = 0; ir('preso'); } },
  };
})();
