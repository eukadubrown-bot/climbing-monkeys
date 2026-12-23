// Desenha as paredes das fases 2 a 7 e confere cada salto pela física do jogo: node testes/gerar.js
// Só rode de novo se mudar o salto ou quiser paredes novas: o resultado fica em js/rotas.js.
const fs = require('fs'), vm = require('vm'), path = require('path'), ler = f => fs.readFileSync(path.join(__dirname, '../js', f), 'utf8');
const c = { module: {} }; vm.createContext(c); vm.runInContext(ler('config.js') + 'const ROTAS=[];' + ler('parede.js') + ';this.CFG=CFG', c);
const { impulso, passoFisica, pontoDaMao, PASSO } = c.module.exports, CFG = c.CFG, P = CFG.pxPorMetro;
const semente = n => () => { n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// Dificuldade: [passo médio em m, largura no início, no fim, móveis, que racham, espinhos, atalhos] por fase
const RECEITA = [null, [9.8, 100, 72, .9, .3, .8, 1.3], [10.2, 98, 68, 1.3, .5, 1.2, 1.2], [10.4, 96, 66, 1.7, .8, 1.5, 1.2], [10.6, 94, 64, 2, 1, 1.8, 1.1], [10.8, 92, 62, 2.3, 1.3, 2.1, 1.1], [11, 90, 60, 2.6, 1.6, 2.3, 1]];
// trajetórias prontas para medir rápido
const TRAJ = []; for (let q = .14; q <= .8; q += .044) for (let d = -85; d <= 85; d += 10.625) { const i = impulso(q, d), pts = []; const o = { x: 0, y: 0, vx: i.vx, vy: i.vy }; for (let t = 0; t < 1.9; t += PASSO * 2) { o.vy += CFG.gravidade * PASSO * 2; o.x += o.vx * PASSO * 2; o.y += o.vy * PASSO * 2; pts.push(o.x, o.y); } TRAJ.push(pts); }
function folga(ax, ay, aw, bx, by, bw) { let ok = 0, tot = 0; for (const x0 of [ax - aw / 2 + 12, ax, ax + aw / 2 - 12]) for (const t of TRAJ) { tot++; let n = 0, m = 0; for (let k = 0; k < t.length; k += 2) { let x = x0 + t[k]; x = Math.max(14, Math.min(386, x)); if (Math.abs(ay + t[k + 1] - by) <= CFG.alcanceY && Math.abs(x - bx) <= bw / 2 + CFG.alcanceX) { if (++n > m) m = n; } else n = 0; } if (m * PASSO * 2 >= .2) ok++; } return ok / tot * 100; }
const pior = (a, b) => { let f = 1e9; for (const p of a.amp ? [-a.amp, 0, a.amp] : [0]) for (const q of b.amp ? [-b.amp, 0, b.amp] : [0]) f = Math.min(f, folga(a.x + p, -a.m * P, a.w, b.x + q, -b.m * P, b.w)); return f; };
const folgaMelhor = (a, b) => folga(a.x, -a.m * P, a.w, b.x, -b.m * P, b.w);
const bate = (a, b) => Math.abs(a.m - b.m) * P < 2 * CFG.alcanceY && Math.abs(a.x - b.x) < (a.w + b.w) / 2 + a.amp + b.amp + 2 * CFG.alcanceX;
function fase(f) {
  const [passo, w0, w1, pMov, pRacha, pEsp, pAta] = RECEITA[f], r = semente(f * 1009 + 77), entre = (a, b) => a + r() * (b - a), rota = [{ t: 0, m: 0, x: 200, w: 130, amp: 0, per: 1 }], larg = m => Math.round(w0 + (w1 - w0) * m / 1000 + entre(-4, 4));
  const minX = w => 112 + w / 2, maxX = w => 388 - w / 2; let lado = 1, seguidas = 0;
  while (rota.at(-1).m < 1000) {
    const a = rota.at(-1); let melhor = null;
    for (let tent = 0; tent < 60 && !melhor; tent++) {
      let m = Math.round(a.m + entre(passo - 2.6, passo + 2.2)); if (a.m < 500 && m > 493) m = 500; if (m > 992) m = 1000;
      if (m - a.m < 5.2 || m - a.m > 13.4) { if (m === 500 || m === 1000) m = Math.round(a.m + (m - a.m) / 2); if (m - a.m < 5.2) { rota.pop(); break; } }
      const desc = m === 500 || m === 1000, w = m === 1000 ? 130 : m === 500 ? 110 : larg(m); if (r() < .72) lado = -lado; let x = m === 1000 ? 200 : Math.round(a.x + lado * entre(45, 150)); x = Math.max(minX(w), Math.min(maxX(w), x)) | 0;
      const h = { t: 0, m, x, w, amp: 0, per: 1 }, k = m / 1000, fora = desc || m > 975 || m < 24;
      if (!fora && a.t === 0 && !a.amp && r() < pMov * passo / 100 * 1.5) { h.amp = Math.round(entre(18, 24 + f * 1.6)); h.per = +(5.2 - k * .5 - f * .08 + entre(-.2, .2)).toFixed(1); if (x - h.amp - w / 2 < 104 || x + h.amp + w / 2 > 396) h.amp = 0, h.per = 1; }
      if (!fora && !h.amp && a.t === 0 && r() < pRacha * passo / 100 * 1.5) h.t = 1;
      if (pior(a, h) >= 7.5 - f * .35 && !rota.slice(-3).some(b => bate(b, h))) melhor = h;
    }
    if (melhor) rota.push(melhor); else if (++seguidas > 400) throw Error('travou'); else if (rota.length > 2) rota.pop();
  }
  const extra = [], livre = h => ![...rota, ...extra].some(b => bate(b, h)) && h.x - h.w / 2 > 104 && h.x + h.w / 2 < 394;
  for (let e = 0; e < 10; e++) {
    let n = Math.floor(pAta + r()); for (let t = 0; t < 40 && n > 0; t++) { // atalho amarelo: pula pelo menos uma pedra da rota
      const i = rota.findIndex(h => h.m >= e * 100 + entre(2, 80)), a = rota[i], b = rota[i + 3]; if (!b || b.m > 975 || b.m - a.m > 33 || a.m < 40) continue; if (folgaMelhor(a, rota[i + 2]) >= 1.1 || folgaMelhor(rota[i + 1], b) >= 1.1) continue; const m = Math.round((a.m + b.m) / 2 + entre(-1, 1)), w = Math.max(56, larg(m) - 14), h = { t: 2, m, x: Math.round((a.x + b.x) / 2 + entre(-70, 70)), w, amp: 0, per: 1 };
      if (livre(h) && !extra.some(q => q.t === 2 && Math.abs(q.m - m) < 25) && pior(a, h) >= 2 && pior(h, b) >= 2) { extra.push(h); n--; }
    }
    n = Math.floor(pEsp + r()); for (let t = 0; t < 60 && n > 0; t++) { const m = Math.round(e * 100 + entre(6, 96)), h = { t: 3, m, x: Math.round(entre(130, 370)), w: Math.round(entre(54, 68)), amp: 0, per: 1 }; if (m > 20 && m < 960 && livre(h) && !extra.some(q => q.t === 3 && Math.abs(q.m - m) < 12)) { extra.push(h); n--; } }
  }
  return [...rota, ...extra].sort((a, b) => a.m - b.m).map(h => h.amp ? [h.t, h.m, h.x, h.w, h.amp, h.per] : [h.t, h.m, h.x, h.w]);
}
const REPROVADAS = { 1: [363], 2: [266,630], 3: [878], 4: [755], 5: [537], 6: [746] }; // atalhos que rota.js mostrou não economizarem salto
const R = [1, 2, 3, 4, 5, 6].map(f => fase(f).filter(h => h[0] !== 2 || !REPROVADAS[f].includes(h[1])));
fs.writeFileSync(path.join(__dirname, '../js/rotas.js'), '// Gerado por testes/gerar.js: fases 2 a 7. Cada agarra: [tipo, metros, x, largura, amplitude, período]\n// tipo: 0 verde da rota, 1 amarela da rota, 2 amarela de atalho, 3 espinho\nconst ROTAS = [\n' + R.map(r => '  ' + JSON.stringify(r)).join(',\n') + ',\n];\n');
R.forEach((r, i) => console.log(`fase ${i + 2}: ${r.filter(h => h[0] < 2).length} na rota, ${r.filter(h => h[4]).length} móveis, ${r.filter(h => h[0] === 1).length} que racham, ${r.filter(h => h[0] === 2).length} atalhos, ${r.filter(h => h[0] === 3).length} espinhos`));
