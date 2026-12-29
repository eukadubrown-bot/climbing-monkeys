// O que o corpo faz em cada situação. As molas de js/corpo.js cuidam de emendar um gesto no outro.
// Cada função só diz a pose desejada (b.alvo, com mistura), os movimentos por cima dela (b.mais, em radianos por osso) e onde ele se apoia.
const Gestos = (() => {
  const C = Corpo, { sin, max, min, PI } = Math, NOVA = 7; // poses de js/poses.js começam na 7
  const PENDURA = 0, PISCA = 1, CARGA = 2, SALTO = 3, ALCANCE = 4, QUEDA = 5, PEGADA = 6;
  const sobe = (a, b, v) => { const k = grampo((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); }, sino = q => q > 0 && q < 1 ? sin(q * PI) ** 2 : 0;
  function vivo(b, t, f = 1, rabo = 1) { // respiração, rabo e lenço nunca param
    const m = b.mais; b.estica[C.TRONCO] += sin(t * 1.9) * .014 * f; m[C.CABECA] += sin(t * 1.9 - .5) * .025 * f; m[C.RABO1] += sin(t * 1.35) * .1 * rabo * f; m[C.RABO2] += sin(t * 1.35 - 1) * .24 * rabo * f;
    m[C.PANO1] += sin(t * 2.3) * .06 * f; m[C.PANO2] += sin(t * 2.3 - 1.1) * .17 * f;
  }
  const pisca = t => { const u = t % 3.7; return u < .12 || u > 1.9 && u < 2 && (t / 3.7 | 0) % 3 === 1; };

  // ---- Na montanha ----
  function pendurado(b, e, t, f) { // cada poucos segundos, uma mania: olhar para cima, para baixo, balançar as pernas, encolher o corpo, chicotear o rabo
    const m = b.mais, n = t / 3.4 | 0, q = t / 3.4 - n, k = sino(q * 1.15) * f, que = hash(n, 41) * 6 | 0, z = t * 1.6; m[C.COXA_T] += sin(z) * .05 * f; m[C.PE_T] += sin(z - .7) * .1 * f; m[C.COXA_F] += sin(z + .9) * .05 * f; m[C.PE_F] += sin(z + .2) * .1 * f;
    if (e.toque) return; if (que === 1) { m[C.CABECA] -= .2 * k; b.estica[C.TRONCO] -= .03 * k; } if (que === 2) { m[C.CABECA] += .22 * k; m[C.TRONCO] -= .05 * k; }
    if (que === 3) { const p = sin(t * 7.5) * .34 * k; m[C.COXA_T] += p; m[C.PE_T] += sin(t * 7.5 - .8) * .5 * k; m[C.COXA_F] -= p; m[C.PE_F] -= sin(t * 7.5 - .8) * .5 * k; m[C.TRONCO] += p * .12; }
    if (que === 4) b.alvo.push([CARGA, .34 * k]); if (que === 5) { m[C.RABO1] += sin(t * 6) * .3 * k; m[C.RABO2] += sin(t * 6 - 1.1) * .7 * k; }
  }
  // e: est, tEst, m (mão), corpo, presa, p (força 0 a 1), nova (pose especial ou -1), solto (caindo abaixo da pedra), perto, calmo, giro (rotação do corpo na tela)
  function escalada(b, e, t) {
    b.zera(); b.prende = 1; const v = e.m, f = e.calmo ? .5 : 1, m = b.mais, U = 1 / ESC_M, vx = v.vx * (e.corpo.fv < 0 ? -1 : 1) * U, vy = v.vy * U, ar = e.est === 'ar' || e.est === 'queda'; vivo(b, t, f);
    if (ar) { const a = -e.giro, c = Math.cos(a), s = sin(a); b.vento = [vx * c - vy * s, vx * s + vy * c]; } // o ar, visto de quem está girando
    if (e.est === 'chegada') { b.alvo = [[e.tEst < e.chega ? ALCANCE : PENDURA, 1]]; b.vento = [0, e.tEst < e.chega ? -900 : 0]; return; }
    if (e.est === 'preso' || e.est === 'cume' || e.est === 'resgate') {
      const w = e.corpo.vth; m[C.TRONCO] -= w * .04; m[C.COXA_T] -= w * .09; m[C.COXA_F] -= w * .08; m[C.PE_T] -= w * .15; m[C.PE_F] -= w * .14; m[C.RABO1] -= w * .12; m[C.RABO2] -= w * .2; m[C.PANO1] -= w * .1; m[C.PANO2] -= w * .18; // o balanço chega depois nas pontas
      if (e.nova >= 0) { b.alvo = [[NOVA + e.nova, 1]]; b.pressa = .75; if (e.nova === VENTO) { b.prendeT = 1; const a = t * 11; m[C.PE_T] += sin(a) * .1 * f; m[C.PE_F] += sin(a - .8) * .12 * f; m[C.PANO2] += sin(t * 17) * .3 * f; } if (e.nova === TRIZ) { m[C.COXA_T] += sin(t * 9) * .16 * f; m[C.COXA_F] -= sin(t * 9 - .6) * .16 * f; m[C.BRACO_T] += sin(t * 8) * .14 * f; m[C.CABECA] += sin(t * 21) * .02 * f; } if (e.nova === CANSADO) { b.estica[C.TRONCO] += sin(t * 5) * .02 * f; m[C.BRACO_T] += sin(t * 1.6) * .09 * f; } return; }
      if (e.corpo.pegou && e.tEst < .26 && e.p < .1) { b.alvo = [[PEGADA, 1]]; b.pressa = 1.25; return; }
      b.prendeT = 1; const p = e.p, k = sobe(0, 1, p); b.alvo = [[PENDURA, 1 - k], [CARGA, k]]; if (p > .02) b.pressa = 1.3;
      if (p > .02) { m[C.CABECA] -= .1 * p; m[C.RABO2] += sin(t * 13) * .1 * p * f; if (p > .9) for (const q of [C.TRONCO, C.PE_T, C.PE_F]) m[q] += sin(t * 46 + q) * .012 * f; } else { pendurado(b, e, t, f); if (e.susto > .5) b.alvo.push([CARGA, .5]); else if (k < .1 && pisca(t)) b.pinta = PISCA; }
      return;
    }
    if (e.est === 'ar') {
      if (e.nova >= 0) { b.alvo = [[NOVA + e.nova, 1]]; b.espera = .06; b.pressa = 1.6; if (e.nova === MORTAL) { b.prende = 0; b.raiz = b.peito; b.vento = [0, 0]; } else { m[C.COXA_T] += sin(t * 15) * .22 * f; m[C.COXA_F] -= sin(t * 15) * .22 * f; m[C.BRACO_T] += sin(t * 17) * .16 * f; } return; }
      if (e.solto) return caindo(b, e, t, f);
      const alto = sobe(-330, -60, v.vy), desce = sobe(20, 420, v.vy); b.alvo = [[SALTO, 1 - alto], [ALCANCE, alto]]; b.pressa = e.tEst < .12 ? 1.7 : 1; // estica na subida, encolhe as pernas no alto e procura a pedra na descida
      const z = t * 5; m[C.COXA_T] += (sin(z) * .1 - desce * .28) * f * alto; m[C.PE_T] += (sin(z - .8) * .16 + desce * .3) * f * alto; m[C.COXA_F] -= (sin(z) * .12 + desce * .22) * f * alto; m[C.PE_F] += sin(z + 1) * .14 * f * alto; m[C.BRACO_T] += (sin(z * .8) * .1 + desce * .35) * alto * f; m[C.CABECA] += desce * .12; if (e.perto) { b.estica[C.MAO_F] = 1.07; b.estica[C.BRACO_F] = 1.05; }
      return;
    }
    caindo(b, e, t, f); b.prende = 0; b.raiz = b.peito; if (e.nova >= 0) { b.alvo = [[NOVA + e.nova, 1]]; b.espera = .05; b.pressa = 1.6; }
  }
  function caindo(b, e, t, f) { // esperneia: cada membro no seu ritmo
    const m = b.mais, z = t * 12; b.alvo = [[QUEDA, 1]]; b.pressa = .9; m[C.COXA_T] += sin(z) * .3 * f; m[C.PE_T] += sin(z - .9) * .45 * f; m[C.COXA_F] += sin(z + 2.7) * .28 * f; m[C.PE_F] += sin(z + 1.8) * .42 * f; m[C.BRACO_T] += sin(z * .9 + 1) * .34 * f; m[C.MAO_T] += sin(z * .9) * .5 * f; if (b.prende < 1 || e.est === 'queda') { m[C.BRACO_F] += sin(z * .9 + 3.4) * .3 * f; m[C.MAO_F] += sin(z * .9 + 2.4) * .45 * f; } m[C.CABECA] += sin(z * .5) * .06 * f;
  }

  // ---- No chão ----
  function descanso(b, id, i, t, calmo, senta) { // ao lado do fogo
    b.zera(); const f = calmo ? .4 : 1, m = b.mais; b.alvo = [[NOVA + i, 1]]; b.pressa = .62; b.pisa = id === 'monge' && i === CUTUCA ? 0 : 1; b.espera = .3; vivo(b, t, f);
    const n = t / 5 | 0, k = sino((t / 5 - n) * 1.3), lado = hash(n, 7) < .5 ? -1 : 1;
    if (i === OLHA || i === ENCARA) m[C.CABECA] += .1 * k * lado * f; if (i === MEDITA) { b.estica[C.TRONCO] += sin(t * 1.1) * .016 * f; m[C.BRACO_T] += sin(t * 1.1) * .03 * f; m[C.BRACO_F] -= sin(t * 1.1) * .03 * f; }
    if (i === SACODE) { const a = sin(t * 27) * f; m[C.TRONCO] += a * .05; m[C.CABECA] += sin(t * 27 - .9) * .12 * f; m[C.BRACO_F] += sin(t * 27 - .5) * .16 * f; m[C.MAO_F] += sin(t * 27 - 1.4) * .28 * f; m[C.RABO1] += sin(t * 27 - 1.2) * .16 * f; m[C.RABO2] += sin(t * 27 - 2) * .4 * f; m[C.PANO2] += sin(t * 27 - 2) * .3 * f; }
    if (i === CUTUCA) { if (id === 'garagista' || id === 'faisca') { m[C.BRACO_F] += sin(t * 3.2) * .08 * f; m[C.MAO_F] += sin(t * 3.2 - .7) * .14 * f; } else if (id === 'ferrugem') { b.estica[C.TRONCO] += sin(t * 1.2) * .03 * f; m[C.CABECA] -= max(0, sin(t * 1.2)) * .14 * f; } else if (id === 'marreta') { m[C.TRONCO] += (sin(t * 2.1) * .06 + .03) * f; m[C.BRACO_F] += sin(t * 2.1) * .07 * f; } else if (id === 'gambiarra') { m[C.MAO_T] += sin(t * 6) * .12 * f; m[C.MAO_F] += sin(t * 6 + 2) * .07 * f; m[C.CABECA] += sin(t * 1.5) * .05 * f; } }
    if (i === RISCA) { if (id === 'garagista') { m[C.MAO_T] += sin(t * 11) * .1 * f * (sin(t * 1.3) > -.3 ? 1 : 0); m[C.CABECA] += sin(t * 1.3) * .04 * f; } else if (id === 'marreta') { const a = sin(t * 2.4) * f; b.estica[C.MAO_F] += a * .05; b.estica[C.TRONCO] += a * .025; } else if (id === 'ferrugem') { b.estica[C.TRONCO] += sin(t * 1.2) * .025 * f; m[C.CABECA] += sin(t * 1.2 - .6) * .035 * f; } else { m[C.MAO_F] += sin(t * 4) * .1 * f; m[C.CABECA] -= .06 * f * k; } }
  }
  function topo(b, id, i, t, calmo) { // sobe na borda, levanta e comemora
    b.zera(); const f = calmo ? .4 : 1, m = b.mais; b.alvo = [[NOVA + i, 1]]; b.pressa = i === PUXA ? 1 : .8; b.pisa = i >= ORGULHO && id !== 'monge' ? 1 : 0; vivo(b, t, f);
    if (i === PUXA) { m[C.PE_T] += sin(t * 14) * .25 * f; m[C.PE_F] -= sin(t * 14) * .25 * f; }
    if (i === BATE) { const a = sin(t * 9) * f; if (id === 'garagista') { m[C.COXA_F] += a * .24; m[C.PE_F] += a * .2; m[C.BRACO_T] -= a * .14; m[C.BRACO_F] += a * .14; } else if (id !== 'monge') { m[C.MAO_F] += sin(t * 7) * .1 * f; m[C.MAO_T] -= sin(t * 7) * .08 * f; } }
    if (i === GRITA) { const a = sin(t * 7) * f; if (id === 'garagista') { m[C.BRACO_T] += a * .13; m[C.MAO_T] += sin(t * 7 - .8) * .2 * f; m[C.BRACO_F] -= a * .13; m[C.MAO_F] -= sin(t * 7 - .8) * .2 * f; b.estica[C.TRONCO] += Math.abs(a) * .05; m[C.CABECA] += sin(t * 14) * .03 * f; } else if (id === 'marreta') { b.estica[C.TRONCO] += a * .03; m[C.MAO_T] += a * .12; m[C.MAO_F] -= a * .12; } else { m[C.BRACO_F] += sin(t * 3) * .06 * f; m[C.BRACO_T] -= sin(t * 3) * .05 * f; m[C.CABECA] += sin(t * 2.2) * .05 * f; } }
  }
  return { escalada, descanso, topo, SALTO, ALCANCE };
})();
