// Corpo em movimento: as pinturas do Kadu ganham juntas e se dobram de verdade, a cada quadro da tela.
// Cada pintura tem uma malha (js/corpos.js). O esqueleto vai de uma pose à outra por molas, uma por osso, e a pintura
// acompanha; no meio do caminho, com as duas no mesmo lugar, a pintura velha cede para a nova. Rabo e lenço têm molas mais moles.
// O que ele faz em cada situação fica em js/gestos.js; os números, em CFG.corpo (js/config.js).
// Sem placa de vídeo disponível, ok(id) é falso e o jogo usa os quadros prontos de js/quadros.js, como antes.
const Corpo = (() => {
  // juntas: 0 pescoço, 1 quadril, 2 cabeça, 3 e 4 cotovelo e mão de trás, 5 e 6 da frente, 7 e 8 joelho e pé de trás, 9 e 10 da frente, 11 e 12 rabo, 13 e 14 lenço
  const OSSO = [[0, 1], [0, 2], [0, 3], [3, 4], [0, 5], [5, 6], [1, 7], [7, 8], [1, 9], [9, 10], [1, 11], [11, 12], [0, 13], [13, 14]], NO = 14, CHAO = 14, TX = 26;
  const TRONCO = 0, CABECA = 1, BRACO_T = 2, MAO_T = 3, BRACO_F = 4, MAO_F = 5, COXA_T = 6, PE_T = 7, COXA_F = 8, PE_F = 9, RABO1 = 10, RABO2 = 11, PANO1 = 12, PANO2 = 13;
  const PESO = [2, 1.2, 1.2, 1, 1.2, 1, 1, .8, 1, .8, .3, .1, .3, .1]; // quanto cada osso conta para decidir a hora de trocar de pintura
  const volta = a => a - TAU * Math.round(a / TAU), h_ = Math.hypot;

  // ---- Malhas ----
  const pronto = {};
  function poses(id) {
    if (pronto[id]) return pronto[id]; const l = CORPOS[id].map(([im, x, y, w, h, k, ox, oy, meia, n, dados, J], i) => {
      const b = Uint8Array.from(atob(dados), q => q.charCodeAt(0)), P = new Float32Array(n * 2), U = new Float32Array(n * 2), O = b.subarray(n * 4, n * 7), V = new Float32Array(n * 3), fat = i < 7 ? 1 : i < 13 ? .96 : i < 19 ? 1 : 1.08;
      for (let q = 0; q < n * 2; q++) { P[q] = (b[q * 2] + b[q * 2 + 1] * 256 - 64) / 2; U[q] = (P[q] / k + (q % 2 ? oy : ox)) * fat + (q % 2 ? 0 : meia); }
      for (let q = 0; q < n; q++) { V[q * 3] = b[n * 7 + q * 2] / 255; V[q * 3 + 1] = b[n * 7 + q * 2 + 1] / 255; V[q * 3 + 2] = Math.max(0, 1 - V[q * 3] - V[q * 3 + 1]); }
      const j = J.map(a => a ? [a[0] * fat + meia, a[1] * fat] : null), ang = [], len = []; OSSO.forEach(([a, c], q) => { if (!j[a] || !j[c]) { ang[q] = .5; len[q] = 0; return; } const X = j[c][0] - j[a][0], Y = j[c][1] - j[a][1]; ang[q] = Math.atan2(Y, X); len[q] = Math.max(1, h_(X, Y)); });
      return { im, x, y, w, h, k, fat, n, P, U, O, V, T: b.slice(n * 9), j, ang, len, raiz: j[0], o0: ox * fat + meia, o1: oy * fat, gira: 0 };
    });
    { // a cambalhota foi pintada de cabeça para baixo em alguns: vira a bolinha de pé, para ele se encolher a partir do voo
      const p = l[24], g = volta(l[4].ang[0] - p.ang[0]), [X, Y] = p.raiz, a = Math.cos(g), b = Math.sin(g), v = (x, y) => [X + (x - X) * a - (y - Y) * b, Y + (x - X) * b + (y - Y) * a]; p.gira = g; for (let i = 0; i < p.n; i++) [p.U[i * 2], p.U[i * 2 + 1]] = v(p.U[i * 2], p.U[i * 2 + 1]); p.j = p.j.map(q => q && v(...q)); p.raiz = p.j[0]; p.ang = p.ang.map(q => q + g);
    }
    return pronto[id] = l;
  }

  // ---- Placa de vídeo ----
  const LADO = 1024; let gl = null, tl = null, prog, loc, bufV, bufI, morto = false, livres = [], rasc = null, rx = null;
  const V = new Float32Array(256 * 4);
  function ligar() {
    if (gl || morto) return !!gl; try {
      tl = document.createElement('canvas'); tl.width = tl.height = LADO; const g = tl.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false }); if (!g) { morto = true; return false; }
      const sh = (t, s) => { const q = g.createShader(t); g.shaderSource(q, s); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(q)); return q; };
      prog = g.createProgram(); g.attachShader(prog, sh(g.VERTEX_SHADER, 'attribute vec4 p;varying vec2 u;void main(){u=p.zw;gl_Position=vec4(p.xy,0.,1.);}')); g.attachShader(prog, sh(g.FRAGMENT_SHADER, 'precision mediump float;varying vec2 u;uniform sampler2D t;uniform float a;void main(){gl_FragColor=texture2D(t,u)*a;}'));
      g.linkProgram(prog); if (!g.getProgramParameter(prog, g.LINK_STATUS)) throw Error('programa'); g.useProgram(prog); loc = { p: g.getAttribLocation(prog, 'p'), a: g.getUniformLocation(prog, 'a') };
      bufV = g.createBuffer(); bufI = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, bufV); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, bufI); g.enableVertexAttribArray(loc.p); g.vertexAttribPointer(loc.p, 4, g.FLOAT, false, 0, 0); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.clearColor(0, 0, 0, 0);
      tl.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; morto = true; livres = []; for (const b of Object.values(bonecos)) b.cam = []; }); tl.addEventListener('webglcontextrestored', () => { morto = false; });
      gl = g; [rasc, rx] = tela(64, 64, 1); return true;
    } catch (e) { gl = null; morto = true; return false; }
  }
  function textura() { if (livres.length) return livres.pop(); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; }
  function pintar(id, p, L, pano, mapa) { // a pintura da pose, com o lenço vivo, vira a pele da malha
    const w = p.w + 2 * TX, h = p.h + 2 * TX, im = pintado(id, p.im, pano), i = L.i < 7 ? BASE[L.i] : L.i - 7; if (!im) return; if (rasc.width !== w || rasc.height !== h) { rasc.width = w; rasc.height = h; } else { rx.setTransform(1, 0, 0, 1, 0, 0); rx.clearRect(0, 0, w, h); }
    rx.drawImage(im, p.x, p.y, p.w, p.h, TX, TX, p.w, p.h); Lencos.mapa = mapa; Lencos.vivo(rx, id, p.im, i, TX, TX, p.w, p.h, p.w, p.h, p.x, p.y, pano); Lencos.mapa = null;
    L.tex ||= textura(); L.w = w; L.h = h; gl.bindTexture(gl.TEXTURE_2D, L.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, rasc);
  }
  const BASE = [0, 10, 16, 19, 22, 28, 36]; // os quadros de js/quadros.js que são pinturas inteiras

  // ---- Boneco ----
  class Boneco {
    constructor(id) { this.id = id; this.P = poses(id); this.ang = new Float64Array(NO); this.va = new Float64Array(NO); this.len = new Float64Array(NO); this.vl = new Float64Array(NO); this.r = [0, 0]; this.vr = [0, 0]; this.mais = new Float64Array(NO); this.estica = new Float64Array(NO).fill(1); this.cam = []; this.J = Array.from({ length: 15 }, () => [0, 0]); this.t = -9; this.onde = ''; this.maoF = this.maoT = 0; this.zera(); }
    zera() { this.alvo = [[0, 1]]; this.pinta = -1; this.prende = 0; this.prendeT = 0; this.pressa = 1; this.espera = .24; this.raiz = null; this.mais.fill(0); this.estica.fill(1); this.vento = [0, 0]; this.pisa = 0; }
    meta(q) { // ângulo e tamanho de cada osso na mistura de poses pedida
      let a = this.P[this.alvo[0][0]].ang[q], l = this.P[this.alvo[0][0]].len[q], s = this.alvo[0][1]; for (let i = 1; i < this.alvo.length; i++) { const [p, w] = this.alvo[i]; if (w <= 0) continue; s += w; const k = w / s; a += volta(this.P[p].ang[q] - a) * k; l += (this.P[p].len[q] - l) * k; } return [a, l];
    }
    metaRaiz() { if (this.raiz) return this.raiz; let x = 0, y = 0, s = 0; for (const [p, w] of this.alvo) { x += this.P[p].raiz[0] * w; y += this.P[p].raiz[1] * w; s += w; } return [x / s, y / s]; }
    pousa() { for (let q = 0; q < NO; q++) { const [a, l] = this.meta(q); this.ang[q] = a + this.mais[q]; this.len[q] = l * this.estica[q]; this.va[q] = this.vl[q] = 0; } [this.r[0], this.r[1]] = this.metaRaiz(); this.vr[0] = this.vr[1] = 0; this.maoF = this.prende; this.maoT = this.prendeT; this.larga(); } // já começa na pose
    larga() { for (const L of this.cam) if (L.tex) livres.push(L.tex); this.cam = []; }
    lugar(nome, x, y, e, f = 1) { if (this.onde && this.onde !== nome) { this.r[0] += (this.ox - x) / e * f; this.r[1] += (this.oy - y) / e; } this.onde = nome; this.ox = x; this.oy = y; } // o ponto de apoio mudou (da pedra para o chão): o corpo continua onde estava
    embalo(vx, vy, k = 1) { const C = CFG.corpo; for (let q = 1; q < NO; q++) { const l = Math.max(40, this.len[q]), g = q >= RABO1 ? C.embaloMole : C.embalo; this.va[q] += grampo((Math.cos(this.ang[q]) * vy - Math.sin(this.ang[q]) * vx) / l * g * k, -14, 14); } } // braços, pernas, rabo e lenço seguem o impulso (unidades do desenho por segundo)
    ate(t) { // avança as molas até o instante t
      let d = t - this.t; if (d === 0) return; const novo = !(d > 0 && d < .4); this.t = t; if (novo) return this.pousa(); d = Math.min(d, .05); const C = CFG.corpo, n = Math.ceil(d * 120), h = d / n, M = [], R = this.metaRaiz(), P = this.pressa; this.dt = d;
      for (let q = 0; q < NO; q++) { const m = this.meta(q); m[0] += this.mais[q]; m[1] *= this.estica[q]; if (q >= RABO1) { // ar batendo no rabo e no lenço
        const v = h_(...this.vento), k = Math.min(1, v / C.arVel) * (q >= PANO1 ? C.arLenco : C.arRabo); if (k > .01) m[0] += grampo(volta(Math.atan2(-this.vento[1], -this.vento[0]) - m[0]), -1.5, 1.5) * k; } M.push(m); }
      for (let s = 0; s < n; s++) {
        for (let q = 0; q < NO; q++) { const [w0, z] = C.molas[q], w = w0 * (q >= RABO1 ? 1 : P), alvo = this.ang[q] + volta(M[q][0] - this.ang[q]); this.va[q] = (this.va[q] + (alvo - this.ang[q]) * w * w * h) / (1 + 2 * z * w * h); this.ang[q] += this.va[q] * h; this.vl[q] = (this.vl[q] + (M[q][1] - this.len[q]) * w * w * h) / (1 + 1.7 * w * h); this.len[q] += this.vl[q] * h; }
        for (let i = 0; i < 2; i++) { const w = C.raiz * P; this.vr[i] = (this.vr[i] + (R[i] - this.r[i]) * w * w * h) / (1 + 1.6 * w * h); this.r[i] += this.vr[i] * h; }
      }
      const vai = (a, b, s) => a + grampo(b - a, -s, s); this.maoF = vai(this.maoF, this.prende, d * 14); this.maoT = vai(this.maoT, this.prendeT, d * 6.5);
    }
    juntas() {
      const J = this.J, m = this.P[0].j[6][0]; J[0][0] = this.r[0]; J[0][1] = this.r[1]; for (let q = 0; q < NO; q++) { const [a, b] = OSSO[q]; J[b][0] = J[a][0] + Math.cos(this.ang[q]) * this.len[q]; J[b][1] = J[a][1] + Math.sin(this.ang[q]) * this.len[q]; }
      if (this.pisa) { let x = 0, y = 0, a = 0, b = 0, s = 0; for (const [p, w] of this.alvo) { const j = this.P[p].j; x += (j[8][0] + j[10][0]) / 2 * w; y += Math.max(j[8][1], j[10][1]) * w; s += w; } const dy = grampo(y / s - Math.max(J[8][1], J[10][1]), -26, 26) * this.pisa; for (const j of J) j[1] += dy; } // pés no chão enquanto o peito respira
      if (this.maoF > 0) { const dx = (m - J[6][0]) * this.maoF, dy = -J[6][1] * this.maoF; for (const j of J) { j[0] += dx; j[1] += dy; } if (this.maoF > .99) { this.r[0] = J[0][0]; this.r[1] = J[0][1]; this.vr[0] = this.vr[1] = 0; } } // pendurado pela mão da frente
      if (this.maoT > 0) { const k = this.maoT * this.maoT * (3 - 2 * this.maoT), dx = (-m - J[4][0]) * k, dy = -J[4][1] * k; J[4][0] += dx; J[4][1] += dy; J[3][0] += dx * .5; J[3][1] += dy * .5; } // a outra mão alcança a pedra
      return J;
    }
    dobra(p) { let s = 0; const a = this.P[p].ang; for (let q = 0; q < NO; q++) { const l = this.P[p].len[q]; if (l) s += (Math.abs(volta(a[q] - this.ang[q])) + Math.abs(Math.log(l / Math.max(8, this.len[q]))) * .8) * PESO[q]; } return s; } // quanto a pintura p precisaria se dobrar agora
    camadas() {
      let quer = this.pinta; if (quer < 0) { let m = -1; for (const [p, w] of this.alvo) if (w > m) { m = w; quer = p; } } const C = this.cam, topo = C.at(-1), d = this.dt || 0; this.dt = 0;
      if (!topo) C.push({ i: quer, k: 1 }); else if (topo.i !== quer) { this.fila = (this.fila || 0) + d; if (this.fila > this.espera || this.dobra(quer) <= this.dobra(topo.i) * CFG.corpo.cedo) { C.push({ i: quer, k: 0, v: 1 / (quer < 2 && topo.i < 2 ? .035 : CFG.corpo.fusao) }); this.fila = 0; if (C.length > 3) { const v = C.shift(); if (v.tex) livres.push(v.tex); } } } else this.fila = 0;
      for (const L of C) if (L.k < 1) L.k = Math.min(1, L.k + d * L.v); const t = C.at(-1); if (t.k >= 1) while (C.length > 1) { const v = C.shift(); if (v.tex) livres.push(v.tex); }
    }
    desenha(c, pano) { // c já está no ponto de apoio, com a escala do desenho
      const M = c.getTransform(), J = this.juntas(); this.camadas(); const D = this.cam.map(L => this.malha(L, J, M)); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const { X } of D) for (let i = 0; i < X.length; i += 2) { x0 = Math.min(x0, X[i]); x1 = Math.max(x1, X[i]); y0 = Math.min(y0, X[i + 1]); y1 = Math.max(y1, X[i + 1]); }
      x0 = Math.floor(x0); y0 = Math.floor(y0); const w = Math.ceil(x1 - x0) + 1, h = Math.ceil(y1 - y0) + 1, g = Math.min(1, LADO / w, LADO / h), gw = Math.max(1, w * g | 0), gh = Math.max(1, h * g | 0); if (!(w > 1 && h > 1)) return;
      const topo = this.cam.length - 1, fz = h_(M.c, M.d) / S_(c) / ESC_M; this.vez = !this.vez; this.cam.forEach((L, i) => { if (!L.tex || i === topo && !(leve && this.vez)) pintar(this.id, this.P[L.i], L, pano, i === topo ? { fz, onde: (a, b, o) => this.ponto(L, D[i].B, M, a, b, o > 1 ? PANO2 : PANO1) } : 0); });
      gl.viewport(0, LADO - gh, gw, gh); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, LADO - gh, gw, gh); gl.clear(gl.COLOR_BUFFER_BIT);
      this.cam.forEach((L, i) => { if (!L.tex) return; const p = this.P[L.i], X = D[i].X, acima = this.cam[i + 1]; for (let q = 0; q < p.n; q++) { V[q * 4] = (X[q * 2] - x0) / w * 2 - 1; V[q * 4 + 1] = 1 - (X[q * 2 + 1] - y0) / h * 2; V[q * 4 + 2] = (p.P[q * 2] + TX) / L.w; V[q * 4 + 3] = (p.P[q * 2 + 1] + TX) / L.h; }
        gl.bufferData(gl.ARRAY_BUFFER, V.subarray(0, p.n * 4), gl.DYNAMIC_DRAW); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, p.T, gl.DYNAMIC_DRAW); gl.bindTexture(gl.TEXTURE_2D, L.tex); gl.uniform1f(loc.a, entra(L.k) * (acima ? 1 - grampo((acima.k - .6) / .4, 0, 1) : 1)); gl.drawElements(gl.TRIANGLES, p.T.length, gl.UNSIGNED_BYTE, 0); });
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(tl, 0, 0, gw, gh, x0, y0, w, h); c.restore();
    }
    ossos(p, J) { // para onde cada osso da pintura foi: gira e estica no comprimento, sem engordar
      const B = []; for (let q = 0; q < NO; q++) { const [a, b] = OSSO[q]; if (!p.j[a] || !p.j[b]) { B.push(B[0]); continue; } const X = J[b][0] - J[a][0], Y = J[b][1] - J[a][1], L = h_(X, Y) || 1, l = p.len[q], s = grampo(L / l, .6, 1.6), g = Math.pow(s, -.25), A = Math.atan2(Y, X), a0 = p.ang[q], ca = Math.cos(A), sa = Math.sin(A), c0 = Math.cos(a0), s0 = Math.sin(a0);
        const m00 = ca * s * c0 + sa * g * s0, m01 = ca * s * s0 - sa * g * c0, m10 = sa * s * c0 - ca * g * s0, m11 = sa * s * s0 + ca * g * c0; B.push([m00, m01, m10, m11, J[a][0] - m00 * p.j[a][0] - m01 * p.j[a][1], J[a][1] - m10 * p.j[a][0] - m11 * p.j[a][1]]); }
      B.push([1, 0, 0, 1, 0, 0]); return B;
    }
    malha(L, J, M) { const p = this.P[L.i], B = this.ossos(p, J), X = new Float32Array(p.n * 2); for (let i = 0; i < p.n; i++) { const x = p.U[i * 2], y = p.U[i * 2 + 1]; let a = 0, b = 0; for (let q = 0; q < 3; q++) { const w = p.V[i * 3 + q]; if (!w) continue; const o = B[p.O[i * 3 + q]]; a += w * (o[0] * x + o[1] * y + o[4]); b += w * (o[2] * x + o[3] * y + o[5]); } X[i * 2] = M.a * a + M.c * b + M.e; X[i * 2 + 1] = M.b * a + M.d * b + M.f; } return { X, B }; }
    ponto(L, B, M, a, b, q) { const p = this.P[L.i], o = B[q], x = (a / p.k) * p.fat + p.o0, y = (b / p.k) * p.fat + p.o1, u = o[0] * x + o[1] * y + o[4], v = o[2] * x + o[3] * y + o[5]; return [M.a * u + M.c * v + M.e, M.b * u + M.d * v + M.f]; }
  }
  const entra = k => { k = Math.min(1, k / .6); return k * k * (3 - 2 * k); }; // a nova cobre a velha inteira antes de a velha sumir: ele nunca fica transparente
  const S_ = c => Lencos.escala || 1;
  let media = .016, leve = false; // aparelho lento: o lenço passa a ser repintado um quadro sim, outro não
  const ritmo = d => { if (d > 0 && d < .05) { media += (d - media) * .02; if (media > .024) leve = true; } };
  const bonecos = {}; // um por lugar: a escalada, cada um da fogueira, o retrato
  const boneco = (onde, id) => { const k = onde + id; return bonecos[k] ||= new Boneco(id); };
  let lida = false; // a placa de vídeo recusa pintura de outra origem: experimenta uma vez e, se não der, ficam os quadros prontos
  const podeLer = im => { if (lida) return true; try { const [, x] = tela(1, 1, 1); x.drawImage(im, 0, 0, 1, 1); x.getImageData(0, 0, 1, 1); return lida = true; } catch (e) { morto = true; gl = null; return false; } };
  const ok = id => !!CORPOS[id] && ligar() && pronta(atlasDe(id)) && pronta(mascara(id)) && temPose(id) && podeLer(atlasDe(id));
  return { ritmo, boneco, ok, bonecos, desligar() { morto = true; gl = null; }, TRONCO, CABECA, BRACO_T, MAO_T, BRACO_F, MAO_F, COXA_T, PE_T, COXA_F, PE_F, RABO1, RABO2, PANO1, PANO2, NO };
})();
