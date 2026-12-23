// Trilha em fá lídio (fá sol lá SI dó ré mi) e sons do jogo, tudo sintetizado: não há arquivos de áudio.
const Som = (() => {
  let ac, mestre, gMus, gSom, rev, eco, ruido, canais = {}, musica = true, sons = true, relogio, compasso = 0, proximo = 0, setor = 0;
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  const BAR = 60 / 54 * 4; // 54 bpm, compasso de 4

  // Dois compassos por acorde, sempre sobre o pedal de fá. O si natural é a cor do modo.
  const ACORDES = [
    [53, 57, 60, 64], [55, 59, 62, 65], [52, 57, 60, 67], [53, 59, 60, 64],
    [50, 57, 60, 65], [52, 55, 59, 62], [55, 59, 62, 69], [53, 57, 59, 64],
  ];
  // Flauta: [compasso no ciclo de 16, tempo, nota, duração em tempos]
  const FLAUTA = [
    [1, 0, 72, 1.5], [1, 1.5, 71, .5], [1, 2, 69, 3],
    [3, 0, 71, 2], [3, 2, 74, 1], [3, 3, 72, 3.5],
    [6, 0, 76, 1.5], [6, 1.5, 74, .5], [6, 2, 71, 1], [6, 3, 72, 3.5],
    [9, 1, 69, 1], [9, 2, 71, 1], [9, 3, 72, 1], [10, 0, 76, 3],
    [11, 0, 74, 1], [11, 1, 71, 3.5],
    [13, 0, 77, 1.5], [13, 1.5, 76, .5], [13, 2, 74, 1], [13, 3, 71, 2], [14, 1, 69, 4],
  ];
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
  function tambor(m, t, v) { const g = ganho(0); env(g, t, .008, v, 1.9); g.connect(gMus); g.connect(ganho(.35, rev)); const o = osc('sine', hz(m), t, 2.1, g); o.frequency.setValueAtTime(hz(m) * 1.35, t); o.frequency.exponentialRampToValueAtTime(hz(m), t + .07); }

  function escreverCompasso(n, t) {
    const c = n % 16, T = BAR / 4, ac4 = ACORDES[c >> 1], volta = n / 16 | 0;
    if (c % 2 === 0) { pad(41, t, BAR * 2, .11); if (c % 4 === 0) pad(48, t, BAR * 2, .07); ac4.forEach((m, i) => pad(m, t + i * .18, BAR * 2, .062)); }
    tambor(41, t, .15); if (c % 2) tambor(48, t + T * 2.5, .09);
    // A flauta descansa uma volta a cada três; a kalimba muda de contorno
    if (volta % 3 !== 2) for (const [b, q, m, d] of FLAUTA) if (b === c) flauta(m, t + q * T, d * T, .105);
    KALIMBA[(n + volta) % 4].forEach((k, i) => { if (k >= 0) sino(ac4[k] + 12, t + i * T / 2 + Math.random() * .015, .075 + (i % 4 ? 0 : .02)); });
    if (c % 4 === 3) sino([83, 88, 84, 81][(n >> 2) % 4], t + T * 3, .03, true);
  }
  function agendar() {
    if (ac.state !== 'running' && ac.state !== undefined) return;
    if (proximo < ac.currentTime - .5) proximo = ac.currentTime + .1;
    while (proximo < ac.currentTime + 1.2) { escreverCompasso(compasso++, proximo); proximo += BAR; }
  }

  // ---- Ambientes por setor: vento [frequência, volume], água, chuva e eventos ----
  const AMB = [
    { v: [330, .02], ev: 'passaro' }, { v: [300, .015], agua: .11, ev: 'gota' }, { v: [420, .045], ev: 'corrente' },
    { v: [300, .03], agua: .03, chuva: .05, ev: 'gota' }, { v: [560, .06], ev: 'pedra' }, { v: [260, .055], chuva: .012, ev: 'trovao' },
    { v: [1150, .035], ev: 'gelo' }, { v: [240, .018], ev: 'respiro' }, { v: [190, .085], ev: null }, { v: [420, .02], ev: 'passaro' },
  ];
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
      if (setor === 9 && Math.random() > (amb.pos - 9) * 1.3) return; // os pássaros voltam aos poucos
      if (e) EV[e]();
    }
  }
  function nota(tipo, f0, f1, dur, v, t = ac.currentTime, a = .01) { const g = ganho(0, gSom); env(g, t, a, v, dur); const o = osc(tipo, f0, t, dur + a + .05, g); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.connect(ganho(.25, eco)); }
  function estalo(v, f, dur, t = ac.currentTime, tipo = 'bandpass', q = 1) { const s = ac.createBufferSource(), g = ganho(0, gSom); s.buffer = ruido; env(g, t, .002, v, dur); s.connect(filtro(tipo, f, q, g)); s.start(t, Math.random() * 2); s.stop(t + dur + .05); }
  const EV = {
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
    toque() { nota('sine', 520, 660, .08, .06); },
  };
  return {
    iniciar() {
      if (ac) { if (ac.state !== 'running') ac.resume(); return; }
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} // iPhone no modo silencioso
      montar(new A()); ac.resume(); proximo = ac.currentTime + .15; agendar(); relogio = setInterval(agendar, 250);
    },
    pausar(p) { if (ac) p ? ac.suspend() : ac.resume(); },
    efeito(n) { if (ac && sons && ac.state === 'running') EF[n](); },
    ambiente, setor(s) { setor = s; },
    ligar(m, s) { musica = m; sons = s; if (ac) { liso(gMus.gain, m ? CFG.volumeMusica : 0, .15); liso(gSom.gain, s ? CFG.volumeSons : 0, .05); } },
    // Usado nos testes: escreve n compassos em um contexto offline
    _teste(ctx, n) { montar(ctx); for (let i = 0; i < n; i++) escreverCompasso(i, .1 + i * BAR); return BAR; }, _ef: EF,
  };
})();
