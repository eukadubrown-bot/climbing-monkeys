// Escolhe em que pedras ficam os obstáculos das fases 2 a 7 e grava js/obstaculos.js: node testes/obstaculos.js
// Só rode de novo se as paredes mudarem. A rota continua a mesma: aqui só se decide o que cada pedra verde tem de especial.
const fs = require('fs'), vm = require('vm'), path = require('path'), ler = f => fs.readFileSync(path.join(__dirname, '../js', f), 'utf8');
const c = { module: {} }; vm.createContext(c); vm.runInContext(ler('config.js') + ler('rotas.js') + ler('parede.js') + ';this.CFG=CFG', c);
const { AGARRAS, montarFase, impulso, passoFisica, alcanca, pontoDaMao, PASSO } = c.module.exports, CFG = c.CFG;
const semente = n => () => { n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// Quantos por estágio de 100 m
const RECEITA = [null, { roldana: 1.4 }, { seca: 1.6 }, { jato: 1, morcego: .9 }, { molhada: 1.7 }, { martelo: 1, caranguejo: .7 }, { roldana: .5, jato: .4, martelo: .4, molhada: .5, caranguejo: .3, morcego: .4 }];
const GAVIAO = [null, null, [130, 420, 760], null, [330, 690], null, [240, 640]]; // metros em que ele aparece
function folga(de, para) { // % de cargas e miras com pelo menos 0,2 s para tocar (como em rota.js)
  let ok = 0, tot = 0; for (const x0 of [pontoDaMao(de, 0), de.x, pontoDaMao(de, 999)]) for (let q = .14; q <= .8; q += .03) for (let d = -85; d <= 85; d += 8.5) {
    const i = impulso(q, d), o = { x: x0, y: de.y, vx: i.vx, vy: i.vy }; let n = 0, b = 0; for (let t = 0; t < 2.2; t += PASSO) { passoFisica(o); if (o.vy > 0 && o.y > para.y + CFG.alcanceY) break; if (alcanca(para, o.x, o.y)) b = Math.max(b, ++n); else n = 0; } tot++; if (b * PASSO >= .2) ok++; }
  return ok / tot * 100;
}
// Nenhuma outra pedra dentro deste retângulo
const vazio = (h, x0, x1, y0, y1) => !AGARRAS.some(a => a !== h && a.x0 + a.w / 2 + a.amp > x0 && a.x0 - a.w / 2 - a.amp < x1 && a.y + 25 > y0 && a.y - 5 < y1);
const SERVE = {
  molhada: () => true, seca: () => true,
  roldana: (h, i, R) => { const b = { ...h, y: h.y + CFG.roldanaDesce }, p = R[i + 1]; return [-p.amp, 0, p.amp].every(d => folga(b, { ...p, x: p.x0 + d }) >= 4.5) && !AGARRAS.some(a => a !== h && a.y > h.y && a.y - b.y < 2 * CFG.alcanceY + 4 && Math.abs(a.x0 - h.x0) < (a.w + h.w) / 2 + a.amp + 2 * CFG.alcanceX); },
  jato: h => h.x + h.w / 2 < 296 && vazio(h, h.x - h.w / 2, 400, h.y + 6, h.y + 72) ? 1 : h.x - h.w / 2 > 196 && vazio(h, 100, h.x + h.w / 2, h.y + 6, h.y + 72) ? -1 : 0, // 1 = cano à direita
  martelo: h => h.w >= 64 && vazio(h, h.x - h.w / 2, h.x + h.w / 2, h.y - 88, h.y - 8),
  caranguejo: h => h.w >= 60 && vazio(h, h.x - h.w / 2, h.x + h.w / 2, h.y - 46, h.y - 8),
  morcego: h => vazio(h, h.x - 40, h.x + 40, h.y + 20, h.y + 80),
};
const F = RECEITA.map((rec, f) => {
  if (!rec) return {}; montarFase(f); const r = semente(f * 733 + 5), R = AGARRAS.filter(h => h.rota), usada = new Set(), sai = {};
  for (const [tipo, n] of Object.entries(rec)) { const L = sai[tipo] = []; let falta = 0;
    for (let e = 0; e < 10; e++) { falta += n; for (let t = 0; t < 80 && falta > .5; t++) {
      const i = 1 + Math.floor(r() * (R.length - 3)), h = R[i]; if (h.m < e * 100 || h.m >= e * 100 + 100 || h.m < 55 || h.m > 955 || h.m === 500 || h.tipo !== 'verde' || h.amp || R[i - 1].tipo !== 'verde' || R[i - 1].amp) continue;
      if ([i - 1, i, i + 1].some(k => usada.has(k))) continue; const s = SERVE[tipo](h, i, R); if (!s) continue;
      usada.add(i); L.push(tipo === 'jato' ? [h.m, s] : h.m); falta--; } }
    L.sort((a, b) => (a[0] ?? a) - (b[0] ?? b)); }
  if (GAVIAO[f]) sai.gaviao = GAVIAO[f];
  const um = Math.min(...Object.entries(sai).filter(([k]) => k !== 'morcego' && k !== 'gaviao').flatMap(([, l]) => l.map(a => a[0] ?? a))); sai.placa = R[R.findIndex(h => h.m === um) - 1].m; // o aviso fica na pedra anterior à primeira
  return sai;
});
fs.writeFileSync(path.join(__dirname, '../js/obstaculos.js'), '// Gerado por testes/obstaculos.js. Por fase, em metros: qual pedra da rota tem cada obstáculo (jato: [metros, 1 = cano à direita, -1 = à esquerda])\nconst OBSTACULOS = [\n' + F.map(o => '  ' + JSON.stringify(o)).join(',\n') + ',\n];\n');
F.forEach((o, i) => i && console.log(`fase ${i + 1}:`, Object.entries(o).map(([k, l]) => `${k} ${Array.isArray(l) ? l.length : l + ' m'}`).join(', ')));
