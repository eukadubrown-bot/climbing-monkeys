// Prova que a parede é justa: node testes/rota.js [fase de 1 a 7; sem nada, confere todas]
const fs = require('fs'), vm = require('vm'), path = require('path');
const ler = f => fs.readFileSync(path.join(__dirname, '../js', f), 'utf8');
const c = { module: {} }; vm.createContext(c);
vm.runInContext(ler('config.js') + ler('rotas.js') + ler('parede.js') + ';this.CFG=CFG', c);
const { AGARRAS, montarFase, impulso, passoFisica, alcanca, pontoDaMao, PASSO } = c.module.exports, CFG = c.CFG;
let erros = 0; const falha = t => { erros++; console.log('ERRO', t); };

// Tempo (s) em que a mão alcança o alvo
function janela(x0, y0, carga, arr, alvo) {
  const i = impulso(carga, arr), o = { x: x0, y: y0, vx: i.vx, vy: i.vy }; let n = 0, melhor = 0;
  for (let t = 0; t < 2.2; t += PASSO) { passoFisica(o); if (o.vy > 0 && o.y > alvo.y + CFG.alcanceY) break; if (alcanca(alvo, o.x, o.y)) melhor = Math.max(melhor, ++n); else n = 0; }
  return melhor * PASSO;
}
function conferir(F) { montarFase(F); console.log(`FASE ${F + 1}`);
// Quantas combinações de carga e mira dão pelo menos 0,2 s para tocar
const memo = new Map();
function folga(de, para) {
  const k = de.id * 1000 + para.id; if (!memo.has(k)) memo.set(k, calcula(de, para)); return memo.get(k);
}
function calcula(de, para) {
  let ok = 0, tot = 0, max = 0;
  for (const x0 of [pontoDaMao(de, 0), de.x, pontoDaMao(de, 999)])
    for (let carga = .14; carga <= .8; carga += .03) for (let d = -85; d <= 85; d += 8.5) {
      const j = janela(x0, de.y, carga, d, para); tot++; if (j >= .2) ok++; max = Math.max(max, j); }
  return { pct: ok / tot * 100, max };
}
const verdes = AGARRAS.filter(h => h.rota);
const linhas = [];
for (let i = 1; i < verdes.length; i++) {
  const A = verdes[i - 1], B = verdes[i], fs = [];
  for (const p of A.amp ? [-A.amp, 0, A.amp] : [0]) for (const q of B.amp ? [-B.amp, 0, B.amp] : [0]) fs.push(calcula({ ...A, x: A.x0 + p }, { ...B, x: B.x0 + q }));
  const f = fs.reduce((a, b) => a.pct < b.pct ? a : b); // pior posição das pedras móveis
  linhas.push({ de: verdes[i - 1].m, para: verdes[i].m, ...f });
  if (f.pct < 4) falha(`verde ${verdes[i - 1].m} -> ${verdes[i].m}: folga de só ${f.pct.toFixed(1)}%`);
}
for (let s = 0; s < 10; s++) {
  const l = linhas.filter(l => l.de >= s * 100 && l.de < s * 100 + 100);
  if (process.argv[2]) console.log(`estágio ${s + 1}: ${l.length} saltos, folga média ${(l.reduce((a, b) => a + b.pct, 0) / l.length).toFixed(1)}%, menor ${Math.min(...l.map(a => a.pct)).toFixed(1)}%`);
}
// Áreas de contato nunca se sobrepõem
for (const a of AGARRAS) for (const b of AGARRAS) if (a.id < b.id
  && Math.abs(a.y - b.y) < 2 * CFG.alcanceY && Math.abs(a.x0 - b.x0) < (a.w + b.w) / 2 + a.amp + b.amp + 2 * CFG.alcanceX) falha(`sobreposição ${a.tipo} ${a.m} x ${b.tipo} ${b.m}`);
// Cada amarela economiza pelo menos um salto
const seguras = AGARRAS.filter(h => h.tipo !== 'vermelha');
const liga = { get: a => seguras.filter(b => b.y < seguras.find(h => h.id === a).y && seguras.find(h => h.id === a).y - b.y < 300 && folga(seguras.find(h => h.id === a), b).pct >= 1.2) };
const passos = (de, ate, usa) => { let f = [de], n = 0; const v = new Set(); while (f.length && n < 12) { if (f.includes(ate)) return n; n++;
  f = f.flatMap(a => liga.get(a.id)).filter(b => !v.has(b.id) && (b.rota || usa) && v.add(b.id)); } return 99; };
for (const y of seguras.filter(h => h.tipo === 'amarela' && !h.rota)) {
  let ganho = 0;
  for (const a of verdes.filter(v => v.m < y.m && y.m - v.m < 40)) for (const b of verdes.filter(v => v.m > y.m && v.m - y.m < 40))
    ganho = Math.max(ganho, passos(a, b, false) - passos(a, b, true));
  if (ganho < 1) falha(`amarela ${y.m} não economiza salto`);
}
console.log(`${verdes.length} na rota, ${verdes.filter(h => h.amp).length} móveis, ${verdes.filter(h => h.tipo === 'amarela').length} que racham, última em ${verdes.at(-1).m} m`);
}
for (const F of process.argv[2] ? [+process.argv[2] - 1] : [0, 1, 2, 3, 4, 5, 6]) conferir(F);
console.log(erros ? `${erros} erro(s)` : 'TUDO CERTO');
process.exit(erros ? 1 : 0);
