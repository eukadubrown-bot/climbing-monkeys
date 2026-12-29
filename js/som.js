// Trilha e sons do jogo, tudo sintetizado: não há arquivos de áudio.
// A nota de base é sempre fá. A cada fase o modo escurece uma nota: lídio, jônio, mixolídio, dórico, eólio, frígio, lócrio.
const Som = (() => {
  let ac, mestre, gMus, gSom, rev, eco, ruido, canais = {}, musica = true, sons = true, relogio, compasso = 0, proximo = 0, setor = 0;
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  const BAR = 60 / 54 * 4; // 54 bpm, compasso de 4

  // Notas em graus da escala: 0 = fá. O mesmo grau muda de cor conforme o modo da fase.
  const MODOS = (() => { const l = [[0, 2, 4, 6, 7, 9, 11]]; for (const g of [3, 6, 2, 5, 1, 4]) { const n = [...l.at(-1)]; n[g]--; l.push(n); } return l; })();
  const grau = (g, f, base = 53) => base + 12 * Math.floor(g / 7) + MODOS[f][((g % 7) + 7) % 7];
  // Oito acordes de dois compassos; melodias em [compasso no ciclo de 16, tempo, grau a partir do fá médio, duração em tempos]
  const MUSICA = [
    { lead: 'flauta', ac: [[0, 2, 4, 6], [1, 3, 5, 7], [-1, 2, 4, 8], [0, 3, 4, 6], [-2, 2, 4, 7], [-1, 1, 3, 5], [1, 3, 5, 9], [0, 2, 3, 6]],
      mel: [[1, 0, 4, 1.5], [1, 1.5, 3, .5], [1, 2, 2, 3], [3, 0, 3, 2], [3, 2, 5, 1], [3, 3, 4, 3.5], [6, 0, 6, 1.5], [6, 1.5, 5, .5], [6, 2, 3, 1], [6, 3, 4, 3.5], [9, 1, 2, 1], [9, 2, 3, 1], [9, 3, 4, 1], [10, 0, 6, 3], [11, 0, 5, 1], [11, 1, 3, 3.5], [13, 0, 7, 1.5], [13, 1.5, 6, .5], [13, 2, 5, 1], [13, 3, 3, 2], [14, 1, 2, 4]] },
    { lead: 'sanfona', ac: [[0, 2, 4, 8], [3, 5, 7, 9], [0, 2, 4, 6], [1, 4, 6, 8], [-2, 2, 4, 7], [3, 5, 7, 8], [1, 3, 5, 7], [-3, 1, 3, 6]],
      mel: [[0, 2, 2, 1], [0, 3, 3, 1], [1, 0, 4, 2], [1, 2, 2, 2], [2, 2, 5, 1], [2, 3, 4, 1], [3, 0, 3, 3], [5, 0, 4, 1], [5, 1, 6, 1], [5, 2, 7, 2.5], [7, 0, 6, 1], [7, 1, 4, 1], [7, 2, 1, 2.5], [8, 2, 2, 1], [8, 3, 4, 1], [9, 0, 7, 2.5], [10, 2, 5, 1], [10, 3, 7, 1], [11, 0, 5, 1.5], [11, 2, 3, 2], [13, 0, 1, 1], [13, 1, 3, 1], [13, 2, 5, 2], [14, 2, 4, 1], [14, 3, 3, 1], [15, 0, 1, 3]] },
    { lead: 'viola', ac: [[0, 2, 4, 7], [-1, 1, 3, 8], [3, 5, 7, 9], [0, 2, 4, 6], [-1, 3, 5, 8], [0, 4, 7, 9], [3, 5, 7, 10], [0, 2, 4, 8]],
      mel: [[0, 0, 4, 1], [0, 1, 5, .5], [0, 1.5, 6, 1], [0, 2.5, 5, .5], [0, 3, 4, 2], [2, 0, 3, 1], [2, 1, 4, .5], [2, 1.5, 3, .5], [2, 2, 1, 2], [4, 1, 5, .5], [4, 1.5, 7, 1.5], [4, 3, 6, 1], [5, 0, 5, 3], [6, 2, 4, .5], [6, 2.5, 3, .5], [6, 3, 2, 1], [7, 0, 0, 3], [9, 0, 6, 1], [9, 1, 6, .5], [9, 1.5, 5, .5], [9, 2, 3, 2], [10, 2, 4, 1], [10, 3, 7, 1], [11, 0, 6, .5], [11, .5, 5, .5], [11, 1, 4, 3], [13, 0, 5, .5], [13, .5, 4, .5], [13, 1, 3, 1], [13, 2, 5, 1.5], [14, 0, 4, .5], [14, .5, 2, .5], [14, 1, 0, 4]] },
    { lead: 'flauta', grave: 1, ac: [[0, 2, 4, 6], [3, 5, 7, 9], [0, 2, 4, 8], [3, 5, 7, 8], [2, 4, 6, 9], [-1, 1, 3, 5], [3, 5, 7, 9], [0, 4, 6, 9]],
      mel: [[1, 0, 2, 2], [1, 2, 4, 2], [2, 1, 5, 1.5], [2, 2.5, 4, .5], [2, 3, 3, 3], [5, 0, 7, 1.5], [5, 1.5, 6, .5], [5, 2, 5, 3], [7, 0, 5, 1], [7, 1, 4, 1], [7, 2, 2, 2.5], [9, 1, 4, 1], [9, 2, 6, 2], [10, 1, 5, 2], [10, 3, 3, 3], [12, 2, 5, 1], [12, 3, 7, 1], [13, 0, 5, 3], [14, 2, 4, 1], [14, 3, 2, 1], [15, 0, 0, 3.5]] },
    { lead: 'sanfona', grave: 1, ac: [[0, 2, 4, 8], [-2, 2, 4, 7], [-1, 1, 3, 6], [0, 2, 4, 7], [3, 5, 7, 9], [-2, 0, 2, 6], [-1, 1, 3, 8], [0, 2, 4, 9]],
      mel: [[0, 2, 4, 2], [1, 0, 5, 1], [1, 1, 4, 3], [2, 2, 2, 2], [3, 0, 3, 1], [3, 1, 2, 3], [5, 0, 6, 1.5], [5, 1.5, 5, .5], [5, 2, 3, 3], [7, 0, 4, 1], [7, 1, 2, 3], [8, 2, 7, 2], [9, 0, 6, 1], [9, 1, 5, 3], [11, 0, 4, 1], [11, 1, 2, 1], [11, 2, 0, 2.5], [13, 0, 1, 1], [13, 1, 3, 1], [13, 2, 6, 2], [14, 2, 4, 6]] },
    { lead: 'ney', ac: [[0, 2, 4, 7], [1, 3, 5, 7], [0, 4, 7, 9], [-1, 1, 3, 5], [1, 3, 5, 8], [0, 2, 4, 6], [-1, 1, 3, 8], [0, 1, 4, 7]],
      mel: [[0, 2, 0, 1], [0, 3, 1, .5], [0, 3.5, 2, .5], [1, 0, 1, 3], [2, 2, 3, 1], [2, 3, 2, 1], [3, 0, 1, 1], [3, 1, 0, 3], [5, 0, 4, 1.5], [5, 1.5, 5, .5], [5, 2, 4, 2.5], [7, 0, 3, 1], [7, 1, 2, .5], [7, 1.5, 1, 3], [9, 0, 7, 2], [9, 2, 8, .5], [9, 2.5, 7, 2], [10, 2, 5, 1], [10, 3, 4, 3], [12, 2, 3, 1], [12, 3, 2, 1], [13, 0, 1, 3], [14, 2, 1, 1], [14, 3, 0, 5]] },
    { lead: 'vidro', ac: [[0, 2, 4, 6], [1, 3, 5, 8], [0, 2, 6, 9], [-1, 1, 3, 5], [-3, -1, 1, 4], [0, 2, 4, 7], [1, 3, 5, 7], [0, 2, 4, 6]],
      mel: [[1, 0, 4, 3], [2, 2, 3, 2], [3, 0, 2, 4], [5, 0, 6, 2], [5, 2, 4, 3], [7, 0, 5, 2], [7, 2, 3, 3], [9, 0, 4, 1.5], [9, 2, 6, 1.5], [10, 0, 8, 4], [11, 1, 5, 3], [13, 0, 3, 2], [13, 2, 1, 3], [14, 2, 2, 5]] },
  ];
  let fase = 0, proxima = 0;
  // Kalimba: contorno por compasso, em índices do acorde (−1 = silêncio), em colcheias
  const KALIMBA = [[0, -1, 2, -1, 3, -1, 1, -1], [-1, -1, 3, -1, -1, 2, -1, -1], [1, -1, -1, 3, -1, 2, -1, -1], [-1, 0, -1, -1, 2, -1, -1, 3]];

  function env(g, t, a, pico, d) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(pico, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function osc(tipo, f, t, dur, destino) { const o = ac.createOscillator(); o.type = tipo; o.frequency.value = f; o.connect(destino); o.start(t); o.stop(t + dur); return o; }
  const ganho = (v, d) => { const g = ac.createGain(); g.gain.value = v; if (d) g.connect(d); return g; };
  function filtro(tipo, f, q, d) { const b = ac.createBiquadFilter(); b.type = tipo; b.frequency.value = f; b.Q.value = q; b.connect(d); return b; }

  function montar(ctx) {
    ac = ctx;
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(ac.destination);
    mestre = ganho(1, comp); gMus = ganho(musica ? CFG.volumeMusica : 0, mestre); gSom = ganho(sons ? CFG.volumeSons : 0, mestre);
    const sr = ac.sampleRate, n = sr * 4 | 0, ir = ac.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { const k = .55 - .45 * i / n; lp += ((Math.random() * 2 - 1) - lp) * k; d[i] = lp * (1 - i / n) ** 3.2; } }
    rev = ac.createConvolver(); rev.buffer = ir; const volta = ganho(1.1); rev.connect(volta); volta.connect(gMus);
    eco = ac.createDelay(2); eco.delayTime.value = BAR / 4 * .75; const fb = ganho(.36), ef = filtro('lowpass', 1800, .3, fb); eco.connect(ef); fb.connect(eco); fb.connect(gMus); fb.connect(rev);
    ruido = ac.createBuffer(1, sr * 3, sr); { const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    // Ambientes contínuos
    const canal = (tipo, f, q) => { const s = ac.createBufferSource(); s.buffer = ruido; s.loop = true; const g = ganho(0, gSom), b = filtro(tipo, f, q, g); s.connect(b); s.start(0, Math.random() * 2); return { g, b }; };
    canais = { vento: canal('bandpass', 400, .9), agua: canal('lowpass', 900, .3), chuva: canal('highpass', 2600, .2), fogo: canal('bandpass', 240, .6), queda: canal('bandpass', 500, .7) };
  }

  // ---- Música ----
  function pad(m, t, dur, v) {
    const g = ganho(0), f = filtro('lowpass', 620, .4, g); g.connect(gMus); const s = ganho(.55, rev); g.connect(s);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 2.6); g.gain.setValueAtTime(v, t + dur - 1); g.gain.linearRampToValueAtTime(0, t + dur + 3.2);
    for (const det of [-5, 5]) osc('triangle', hz(m), t, dur + 3.3, f).detune.value = det;
    osc('sine', hz(m), t, dur + 3.3, f);
  }
  function flauta(m, t, dur, v) {
    const g = ganho(0); g.connect(ganho(.7, gMus)); g.connect(ganho(.8, rev));
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .16); g.gain.linearRampToValueAtTime(v * .75, t + dur * .7); g.gain.linearRampToValueAtTime(0, t + dur + .25);
    const vib = ac.createOscillator(), vg = ganho(0); vib.frequency.value = 4.7; vib.connect(vg); vg.gain.setValueAtTime(0, t + .3); vg.gain.linearRampToValueAtTime(9, t + 1.1); vib.start(t); vib.stop(t + dur + .3);
    const a = osc('sine', hz(m), t, dur + .3, g), b = osc('triangle', hz(m), t, dur + .3, ganho(.22, g)), c = osc('sine', hz(m) * 2, t, dur + .3, ganho(.08, g));
    for (const o of [a, b, c]) { vg.connect(o.detune); o.detune.setValueAtTime(-28, t); o.detune.linearRampToValueAtTime(0, t + .14); }
    const s = ac.createBufferSource(); s.buffer = ruido; s.loop = true; s.connect(filtro('bandpass', hz(m) * 2, 3, ganho(.12, g))); s.start(t, m % 3); s.stop(t + dur + .3);
  }
  function sino(m, t, v, longo) {
    const g = ganho(0); env(g, t, .004, v, longo ? 3.4 : 1.5); g.connect(gMus); g.connect(ganho(.6, rev)); g.connect(ganho(.3, eco));
    osc('sine', hz(m), t, 3.6, g);
    const h = ganho(0, g); env(h, t, .002, .35, longo ? .9 : .16); osc('sine', hz(m) * (longo ? 2.76 : 3.01), t, 1.2, h);
  }
  function sanfona(m, t, dur, v) { // fole suave: duas palhetas quase afinadas
    const g = ganho(0), f = filtro('lowpass', 1500, .5, g); g.connect(ganho(.55, gMus)); g.connect(ganho(.6, rev)); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .2); g.gain.linearRampToValueAtTime(v * .7, t + dur * .8); g.gain.linearRampToValueAtTime(0, t + dur + .3);
    for (const [d, k] of [[-6, .34], [6, .34]]) osc('sawtooth', hz(m), t, dur + .35, ganho(k, f)).detune.value = d; osc('triangle', hz(m), t, dur + .35, ganho(.5, f));
  }
  function viola(m, t, dur, v) { // corda dupla dedilhada, com um arrasto curto antes da nota
    for (const [k, d, a] of [[0, 0, 1], [12, 4, .35], [0, -5, .6]]) { const g = ganho(0), f = filtro('lowpass', 3200, .8, g); g.connect(ganho(.8, gMus)); g.connect(ganho(.4, rev)); const t0 = t + (k ? .012 : 0); env(g, t0, .003, v * a * 1.25, 1.1 + dur * .5); f.frequency.setValueAtTime(3400, t0); f.frequency.exponentialRampToValueAtTime(600, t0 + .5); const o = osc('sawtooth', hz(m + k), t0, 2 + dur * .5, f); o.detune.setValueAtTime(d - 60, t0); o.detune.linearRampToValueAtTime(d, t0 + .05); }
  }
  function ney(m, t, dur, v) { // sopro de cana, escorrega para dentro da nota
    const g = ganho(0), f = filtro('lowpass', 1300, 1.2, g); g.connect(ganho(.55, gMus)); g.connect(ganho(.9, rev)); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .22); g.gain.linearRampToValueAtTime(v * .8, t + dur * .7); g.gain.linearRampToValueAtTime(0, t + dur + .3);
    const vib = ac.createOscillator(), vg = ganho(0); vib.frequency.value = 5.1; vib.connect(vg); vg.gain.setValueAtTime(0, t + .4); vg.gain.linearRampToValueAtTime(14, t + 1.3); vib.start(t); vib.stop(t + dur + .35);
    for (const [q, k] of [[1, .8], [3, .16], [5, .05]]) { const o = osc('sine', hz(m) * q, t, dur + .35, ganho(k, f)); vg.connect(o.detune); o.detune.setValueAtTime(-90, t); o.detune.linearRampToValueAtTime(0, t + .2); }
  }
  function vidro(m, t, dur, v) { const g = ganho(0); g.connect(ganho(.5, gMus)); g.connect(ganho(1, rev)); g.connect(ganho(.3, eco)); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .5); g.gain.linearRampToValueAtTime(0, t + dur + .9); for (const [q, d, k] of [[1, -4, .6], [1, 5, .6], [2, 0, .16]]) osc('sine', hz(m) * q, t, dur + 1, ganho(k, g)).detune.value = d; }
  const LEAD = { flauta, sanfona, viola, ney, vidro };
  function tambor(m, t, v) { const g = ganho(0); env(g, t, .008, v, 1.9); g.connect(gMus); g.connect(ganho(.35, rev)); const o = osc('sine', hz(m), t, 2.1, g); o.frequency.setValueAtTime(hz(m) * 1.35, t); o.frequency.exponentialRampToValueAtTime(hz(m), t + .07); }

  function partitura(n, f) { // só as notas de um compasso: serve à música e ao teste dos modos
    const c = n % 16, M = MUSICA[f], ac4 = M.ac[c >> 1].map(g => grau(g, f)), volta = n / 16 | 0, l = [];
    if (c % 2 === 0) { l.push(['pad', 41, 0, .11, 0]); if (c % 4 === 0) l.push(['pad', f === 6 ? grau(2, f, 41) : 48, 0, .07, 0]); ac4.forEach((m, i) => l.push(['pad', m, 0, .062, i * .18])); }
    l.push(['tambor', 41, 0, f === 5 ? .2 : .15]); if (f === 5) { l.push(['tambor', 41, 1.5, .1]); l.push(['tambor', 53, 3, .06]); } if (c % 2) l.push(['tambor', f === 6 ? 41 : 48, 2.5, .09]);
    if (volta % 3 !== 2) for (const [b, q, g, d] of M.mel) if (b === c) l.push([M.lead, grau(g, f, M.grave ? 53 : 65), q, .105, d]);
    KALIMBA[(n + volta) % 4].forEach((k, i) => { if (k >= 0 && !(f === 6 && i % 4)) l.push(['sino', ac4[k] + 12, i / 2, f === 5 ? .05 : .075 + (i % 4 ? 0 : .02)]); });
    if (c % 4 === 3) l.push(['longo', grau([10, 13, 11, 9][(n >> 2) % 4], f, 65), 3, .03]); return l;
  }
  function escreverCompasso(n, t) {
    const T = BAR / 4; for (const [q, m, b, v, d] of partitura(n, fase)) { const x = t + b * T; if (q === 'pad') pad(m, x + d, BAR * 2, v); else if (q === 'tambor') tambor(m, x, v); else if (q === 'sino') sino(m, x + Math.random() * .015, v); else if (q === 'longo') sino(m, x, v, true); else LEAD[q](m, x, d * T, v); }
  }
  function agendar() {
    if (ac.state !== 'running' && ac.state !== undefined) return;
    if (proximo < ac.currentTime - .5) proximo = ac.currentTime + .1;
    while (proximo < ac.currentTime + 1.2) { if (fase !== proxima) { fase = proxima; compasso = compasso + 1 & ~1; compasso -= compasso % 16; } // o modo novo entra no próximo compasso
      escreverCompasso(compasso++, proximo); proximo += BAR; }
  }

  // ---- Ambientes por setor: vento [frequência, volume], água, chuva e eventos ----
  const AMBS = [[
    { v: [330, .02], ev: 'passaro' }, { v: [300, .015], agua: .11, ev: 'gota' }, { v: [420, .045], ev: 'corrente' },
    { v: [300, .03], agua: .03, chuva: .05, ev: 'gota' }, { v: [560, .06], ev: 'pedra' }, { v: [260, .055], chuva: .012, ev: 'trovao' },
    { v: [1150, .035], ev: 'gelo' }, { v: [240, .018], ev: 'respiro' }, { v: [190, .085], ev: null }, { v: [420, .02], ev: 'passaro' }],
    ['passaro', 'galinha', 'folha', 'nylon', 'corrente', 'louca', 'folha', 'passaro', 'corrente', 'nylon'].map((ev, i) => ({ v: [380 + i * 12, .016], ev })),
    ['cigarra', 'cigarra', 'gota', 'louca', 'nylon', 'martelo', 'corrente', 'martelo', 'folha', 'cigarra'].map((ev, i) => ({ v: [520, .03 + (i % 3) * .008], ev })),
    ['folha', 'grilo', 'gota', 'gota', 'valvula', 'vapor', 'corrente', 'relogio', 'valvula', 'grilo'].map((ev, i) => ({ v: [230, .02], agua: i === 9 ? .05 : 0, ev })),
    ['folha', 'gota', 'onda', 'corrente', 'onda', 'gota', 'louca', 'folha', 'onda', 'trovao'].map((ev, i) => ({ v: [320, .035], chuva: [0, .03, 0, .035, 0, .05, 0, 0, .03, .05][i], agua: [.02, .03, .06, .04, .08, .03, .02, .03, .05, .04][i], ev })),
    ['brasa', 'martelo', 'martelo', 'corrente', 'martelo', 'brasa', 'pedra', 'martelo', 'martelo', 'pedra'].map((ev, i) => ({ v: [150 + i * 6, .06], ev })),
    ['pedra', 'corrente', 'respiro', 'corrente', 'valvula', 'respiro', 'nylon', 'folha', 'pedra', 'corrente'].map((ev, i) => ({ v: [210 + i * 30, .055 - i * .003], ev })),
  ]; let AMB = AMBS[0];
  let amb = { pos: 0, fogueira: 1, quieto: 0, queda: 0 }, tEvento = 0;
  const liso = (p, v, k = .4) => p.setTargetAtTime(v, ac.currentTime, k);
  function ambiente(o, dt) {
    Object.assign(amb, o); if (!ac) return;
    const i = Math.min(9, amb.pos | 0), j = Math.min(9, i + 1), k = Math.max(0, (amb.pos - i) * 10 - 9), mix = f => f(AMB[i]) * (1 - k) + f(AMB[j]) * k;
    const viva = amb.fogueira ? .25 : 1, q = 1 - amb.quieto, sopro = .8 + .35 * Math.sin(ac.currentTime * .43) + .2 * Math.sin(ac.currentTime * 1.1);
    liso(canais.vento.b.frequency, mix(a => a.v[0]) * (.85 + .2 * sopro)); liso(canais.vento.g.gain, mix(a => a.v[1]) * sopro * viva * q);
    liso(canais.agua.g.gain, mix(a => a.agua || 0) * viva * q); liso(canais.chuva.g.gain, mix(a => a.chuva || 0) * viva * q);
    liso(canais.fogo.g.gain, amb.fogueira ? .05 : 0); liso(canais.queda.g.gain, amb.queda * .5, .08); liso(canais.queda.b.frequency, 300 + amb.queda * 1100, .08);
    if ((tEvento -= dt) < 0) {
      tEvento = 2.5 + Math.random() * 5;
      if (amb.quieto) return;
      if (amb.fogueira) { tEvento = .15 + Math.random() * .9; estalo(.02 + Math.random() * .04, 1800 + Math.random() * 2500, .02); return; }
      const e = AMB[k > Math.random() ? j : i].ev;
      if (setor === 9 && fase === 0 && Math.random() > (amb.pos - 9) * 1.3) return; // os pássaros voltam aos poucos
      if (e) EV[e]();
    }
  }
  function nota(tipo, f0, f1, dur, v, t = ac.currentTime, a = .01) { const g = ganho(0, gSom); env(g, t, a, v, dur); const o = osc(tipo, f0, t, dur + a + .05, g); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.connect(ganho(.25, eco)); }
  function estalo(v, f, dur, t = ac.currentTime, tipo = 'bandpass', q = 1) { const s = ac.createBufferSource(), g = ganho(0, gSom); s.buffer = ruido; env(g, t, .002, v, dur); s.connect(filtro(tipo, f, q, g)); s.start(t, Math.random() * 2); s.stop(t + dur + .05); }
  const seq = (n, passo, f) => { const t = ac.currentTime; for (let i = 0; i < n; i++) f(t + i * passo, i); };
  const EV = {
    galinha() { seq(3 + Math.random() * 3, .19, (t, i) => nota('triangle', 520 - i * 14, 390, .07, .018, t)); },
    folha() { seq(6, .07, t => estalo(.02, 3800 + Math.random() * 2000, .07, t, 'bandpass', .8)); },
    nylon() { const f = hz(grau([0, 2, 4, 7][Math.random() * 4 | 0], fase)); nota('triangle', f, f, 1.1, .03); },
    louca() { seq(2 + Math.random() * 2, .16, () => nota('sine', 2300 + Math.random() * 1300, 2250, .13, .012)); },
    martelo() { seq(3, .52, (t, i) => { nota('triangle', 1240, 1180, .35, .022 - i * .004, t); estalo(.04, 2600, .02, t); }); },
    cigarra() { seq(26, .045, (t, i) => estalo(.012 * Math.sin((i + 1) / 27 * Math.PI), 5200, .022, t, 'bandpass', 7)); },
    grilo() { seq(9, .065, (t, i) => i % 3 < 2 && nota('sine', 4300, 4250, .03, .010, t)); },
    valvula() { nota('triangle', 330, 210, .3, .03); estalo(.05, 1500, .12, ac.currentTime + .2); },
    vapor() { estalo(.07, 4200, 1.2, ac.currentTime, 'highpass', .4); },
    relogio() { seq(4, .9, (t, i) => estalo(.05, i % 2 ? 1700 : 2300, .02, t, 'bandpass', 9)); },
    onda() { tEvento = 5; const t = ac.currentTime; estalo(.05, 500, 2.2, t, 'lowpass', .4); estalo(.035, 1500, 1.8, t + .9, 'bandpass', .4); },
    brasa() { seq(7, .13, t => estalo(.03 + Math.random() * .04, 1500 + Math.random() * 2600, .02, t)); },
    passaro() { const t = ac.currentTime, b = 2100 + Math.random() * 1100; for (let i = 0, n = 2 + Math.random() * 4; i < n; i++) nota('sine', b * (1 + (i % 2) * .16), b * (1.2 - (i % 2) * .1), .09, .022, t + i * .14); },
    gota() { nota('sine', 900 + Math.random() * 500, 1700, .06, .04); },
    corrente() { const t = ac.currentTime; for (let i = 0; i < 4; i++) nota('sawtooth', 300 + i * 25, 340 + i * 35, .16, .007, t + i * .13, .05); estalo(.02, 3200, .12, t + .5, 'bandpass', 9); },
    pedra() { const t = ac.currentTime; for (let i = 0; i < 4; i++) estalo(.09 / (i + 1), 900 - i * 90, .05, t + i * (.24 - i * .03), 'bandpass', 4); },
    trovao() { Jogo.relampago?.(); const t = ac.currentTime + 1.4 + Math.random(); estalo(.42, 120, 2.8, t, 'lowpass', .5); estalo(.2, 240, .9, t + .3, 'lowpass', .5); tEvento = 6 + Math.random() * 6; },
    gelo() { nota('sine', 2600 + Math.random() * 900, 2500, .9, .012); },
    respiro() { const t = ac.currentTime; tEvento = 3.4; estalo(0.05, 700, 1.0, t, 'bandpass', .8); estalo(.035, 480, 1.3, t + 1.3, 'bandpass', .8); },
  };
  const abaixar = () => { const g = gMus.gain, t = ac.currentTime; if (!musica) return; g.cancelScheduledValues(t); g.setTargetAtTime(CFG.volumeMusica * .6, t, .03); g.setTargetAtTime(CFG.volumeMusica, t + .22, .4); };
  const EF = {
    verde() { abaixar(); nota('sine', 190, 80, .13, .5); estalo(.34, 1100, .05); for (let i = 0; i < 4; i++) estalo(.1, 3600 + Math.random() * 2500, .06, ac.currentTime + .03 + i * .035, 'bandpass', 1.4); },
    amarela() { abaixar(); nota('sine', 230, 110, .1, .45); estalo(.3, 1700, .045); for (let i = 0; i < 3; i++) estalo(.08, 2600, .02, ac.currentTime + .08 + i * .06, 'bandpass', 4); },
    rompe() { abaixar(); estalo(.7, 1500, .06); estalo(.5, 700, .16, ac.currentTime + .05); for (let i = 0; i < 7; i++) estalo(.16, 900 + Math.random() * 900, .04, ac.currentTime + .12 + i * .07, 'bandpass', 4); },
    espinho() { abaixar(); estalo(.8, 2300, .03); estalo(.55, 1200, .05, ac.currentTime + .045, 'bandpass', 3); nota('triangle', 420, 140, .1, .25); },
    racha() { estalo(.3, 1900, .035); estalo(.14, 900, .05, ac.currentTime + .04, 'bandpass', 4); },
    nevoa() { abaixar(); estalo(.3, 260, 1.8, ac.currentTime, 'lowpass', .6); nota('sine', 98, 87, 1.6, .16, ac.currentTime, .4); },
    vazio() { estalo(.12, 1500, .07, ac.currentTime, 'bandpass', 1); },
    salto() { estalo(.13, 700, .22, ac.currentTime, 'bandpass', .7); nota('sine', 150, 260, .12, .08); },
    pedrinha() { for (let i = 0; i < 9; i++) estalo(.16 * .86 ** i, 1500 - i * 60, .03, ac.currentTime + i * i * .012 + i * .16, 'bandpass', 5); },
    fruta() { abaixar(); seq(4, .1, (t, i) => { const f = hz(grau([0, 2, 4, 7][i], fase, 77)); nota('sine', f, f, .4, .1, t); }); estalo(.2, 1400, .05); },
    medalha() { abaixar(); seq(5, .13, (t, i) => { const f = hz(grau([0, 4, 7, 9, 11][i], fase, 65)); nota('triangle', f, f, .8, .09, t); }); },
    trava() { abaixar(); estalo(.6, 1100, .05); nota('triangle', 240, 130, .22, .3); nota('sine', 1500, 1420, .5, .04); },
    chia() { estalo(.05, 5200, .7, ac.currentTime, 'highpass', .4); },
    vapor() { estalo(.16, 3600, .95, ac.currentTime, 'highpass', .4); estalo(.12, 700, .5, ac.currentTime, 'bandpass', .6); },
    martelada() { abaixar(); nota('sine', 130, 52, .2, .4); nota('triangle', 1320, 1220, .4, .05); estalo(.4, 1900, .05); },
    respingo() { for (let i = 0; i < 4; i++) nota('sine', 700 + Math.random() * 500, 1500, .05, .05, ac.currentTime + i * .05); estalo(.09, 2400, .14); },
    polia() { estalo(.035, 1300, .03, ac.currentTime, 'bandpass', 8); },
    vento() { estalo(.13, 620, 3, ac.currentTime, 'bandpass', .7); estalo(.05, 1700, 2.4, ac.currentTime + .5, 'bandpass', .8); },
    gaviao() { const t = ac.currentTime; nota('sawtooth', 2500, 1650, .5, .022, t); nota('sine', 2550, 1700, .55, .05, t); },
    morcego() { seq(5, .055, t => nota('sine', 3600 + Math.random() * 900, 3000, .035, .025, t)); },
    belisca() { for (const d of [0, .09]) estalo(.3, 3100, .03, ac.currentTime + d, 'bandpass', 5); nota('triangle', 640, 420, .09, .1); },
    mola() { nota('triangle', 260, 760, .22, .1); estalo(.14, 2100, .05); },
    maquina() { abaixar(); nota('sine', 74, 58, 1.8, .34, ac.currentTime, .2); seq(4, .32, (t, i) => estalo(.2, 420 - i * 30, .12, t, 'bandpass', 2)); estalo(.09, 3000, 1.4, ac.currentTime + .9, 'highpass', .4); },
    toque() { nota('sine', 520, 660, .08, .06); },
  };
  // Um som leve para cada lenço; no salto, só um toque curto dele
  const sopro = (v, f, a, dur, t = ac.currentTime, tipo = 'bandpass', q = .7) => { const s = ac.createBufferSource(), g = ganho(0, gSom); s.buffer = ruido; s.loop = true; env(g, t, a, v, dur); s.connect(filtro(tipo, f, q, g)); s.start(t, Math.random() * 2); s.stop(t + a + dur + .05); };
  const canta = (graus, passo, tipo, v, dur, base = 77) => seq(graus.length, passo, (t, i) => { const f = hz(grau(graus[i], fase, base)); nota(tipo, f, f, dur, v, t); });
  const PANO = {
    origem(s) { seq(s ? 1 : 2, .14, t => sopro(.07, 620, .03, .12, t)); },
    chuva(s) { seq(s ? 2 : 6, .11, (t, i) => { const f = 700 + Math.random() * 700; nota('sine', f, f * 1.7, .05, .035, t + Math.random() * .05); }); if (!s) sopro(.022, 3600, .3, .9, undefined, 'highpass', .3); },
    musgo(s) { const t = ac.currentTime, ploc = (x, f, v) => { nota('sine', f, f * 2.3, .07, v, x); sopro(v * .5, 420, .015, .09, x, 'lowpass', 2); }; if (s) return ploc(t, 190, .035); seq(3, .27, (x, i) => ploc(x + Math.random() * .08, 170 + i * 45 + Math.random() * 40, .045)); }, // gosma
    feira(s) { seq(s ? 2 : 6, .085, (t, i) => { const f = 2500 + (i * 7 % 4) * 330 + Math.random() * 90, x = t + Math.random() * .03; nota('sine', f, f * .995, .28, .016, x, .003); nota('triangle', f * 1.51, f * 1.5, .1, .006, x, .003); }); }, // porcas tilintando
    cachoeira(s) { sopro(s ? .05 : .075, 900, s ? .05 : .35, s ? .3 : 1.3); if (!s) { sopro(.03, 2800, .4, 1.1); seq(4, .19, t => nota('sine', 500 + Math.random() * 400, 1100, .06, .022, t + .2)); } },
    trovao(s) { const t = ac.currentTime; seq(s ? 5 : 11, .028, x => estalo(.03 + Math.random() * .05, 3200 + Math.random() * 3000, .014, x + Math.random() * .02)); nota('sawtooth', 130, 70, s ? .09 : .16, .012, t); if (!s) { sopro(.2, 130, .06, 1.5, t + .22, 'lowpass', .5); sopro(.09, 210, .05, .6, t + .5, 'lowpass', .5); } },
    carvao(s) { seq(s ? 4 : 9, .075, t => estalo(.03 + Math.random() * .05, 1300 + Math.random() * 2600, .018, t + Math.random() * .05)); sopro(s ? .03 : .05, 300, .15, s ? .25 : .8, undefined, 'lowpass', .5); },
    alvorada(s) { if (s) return canta([4, 7], .07, 'sine', .035, .5); canta([0, 2, 4, 7, 9], .16, 'sine', .04, 1.2); },
    estacao(s) { const t = ac.currentTime; if (s) return seq(2, .09, x => sopro(.045, 2400, .01, .07, x, 'highpass', .4)); for (const f of [622, 740, 932]) for (const [d, l] of [[0, .16], [.3, .55]]) nota('triangle', f, f * .985, l, .013, t + d, .05); sopro(.02, 2600, .05, .7, t + .28); seq(2, .42, x => nota('sine', 1865, 1860, .7, .022, x + 1.05)); },
  };
  return {
    pano(id, salto) { if (ac && sons && ac.state === 'running') PANO[id](salto); }, _panos: PANO,
    iniciar() {
      if (ac) { if (ac.state !== 'running') ac.resume(); return; }
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} // iPhone no modo silencioso
      montar(new A()); ac.resume(); proximo = ac.currentTime + .15; agendar(); relogio = setInterval(agendar, 250);
    },
    pausar(p) { if (ac) p ? ac.suspend() : ac.resume(); },
    efeito(n) { if (ac && sons && ac.state === 'running') EF[n](); },
    ambiente, setor(s) { setor = s; }, fase(f) { proxima = f; AMB = AMBS[f]; if (!ac) fase = f; },
    ligar(m, s) { musica = m; sons = s; if (ac) { liso(gMus.gain, m ? CFG.volumeMusica : 0, .15); liso(gSom.gain, s ? CFG.volumeSons : 0, .05); } },
    // Usado nos testes: escreve n compassos em um contexto offline
    _partitura: partitura, _teste(ctx, n, f = 0) { fase = f; montar(ctx); for (let i = 0; i < n; i++) escreverCompasso(i, .1 + i * BAR); return BAR; }, _ef: EF,
  };
})();
