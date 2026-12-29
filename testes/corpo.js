// Corpo em movimento e perdões de toque: node testes/corpo.js [url]
const { chromium } = require('playwright'), url = process.argv[2] || 'http://localhost:8123/';
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })).newPage(); let erros = 0;
  p.on('pageerror', e => { erros++; console.log('ERRO JS', e.message); }); await p.goto(url);
  const r = await p.evaluate(async () => {
    const J = Jogo._, DT = 1 / 60, res = {}, ok = (n, v) => res[n] = v, e = () => J.e; J.manual(true); for (const q of MACACOS) for (const g of [0, 2]) { atlasDe(q.id, g); mascara(q.id, g); } await Promise.all(Object.values(PINT).map(i => i.decode()));
    const S = e().salvo; Object.assign(S, { recorde: 7000, cumes: 9, tops: MACACOS.map(q => q.id), calmo: false }); J.pular(); J.fechar(); const quadro = () => { J.passo(DT); J.desenhar(); };
    ok('os seis corpos carregam', MACACOS.every(q => Corpo.ok(q.id)));
    // Um roteiro com quase todas as poses: nenhuma junta pode saltar de um quadro para o outro
    for (const q of MACACOS) {
      S.macaco = q.id; J.ir(AGARRAS.find(h => h.m === 110).id); let pior = 0, onde = '', nan = false, solta = 0, antes = null; const b = Corpo.boneco('subida', q.id);
      const olha = nome => { quadro(); const k = b.J.map(j => [...j]); nan ||= k.flat().some(isNaN); if (antes) k.forEach((j, i) => { const d = Math.hypot(j[0] - k[0][0] - antes[i][0] + antes[0][0], j[1] - k[0][1] - antes[i][1] + antes[0][1]) * ESC_M; if (d > pior) { pior = d; onde = nome; } }); antes = k; if (e().est === 'preso' && e().tEst > .3) solta = Math.max(solta, Math.abs(b.J[6][1])); };
      const n = (k, nome) => { for (let i = 0; i < k; i++) olha(nome); }; n(80, 'parado'); for (let i = 1; i < 14; i++) { J.puxar(.12 + i * .045, 40); n(1, 'carga'); } J.soltar(1); n(26, 'salto'); const h = AGARRAS.find(h => h.m === 120); e().m.x = h.x; e().m.y = h.y; J.baixar(1, 2); J.soltar(2); n(60, 'pegada'); J.puxar(.4, -30); n(6, 'carga'); J.soltar(1); n(90, 'queda');
      ok(`${q.id}: nenhuma troca aos saltos (pior ${pior.toFixed(1)} px, ${onde})`, !nan && pior < 28); ok(`${q.id}: a mão não larga a pedra`, solta < .5); while (e().est !== 'fogueira') J.passo(DT);
    }
    S.macaco = 'garagista'; const g = AGARRAS.find(h => h.m === 110), alvo = AGARRAS.find(h => h.m === 120), ar = (x, y, vx, vy) => { J.ir(g.id); J.puxar(.3, 0); J.soltar(1); for (let i = 0; i < 12; i++) J.passo(DT); Object.assign(e().m, { x, y, vx, vy }); };
    const quando = () => { for (let i = 1; i < 30; i++) { J.passo(DT); if (e().est === 'preso') return i * DT; } return 9; };
    ar(alvo.x, alvo.y + CFG.alcanceY + 25, 0, -330); J.baixar(1, 3); J.soltar(3); const t1 = quando(); ok(`toque um pouco cedo ainda agarra (${t1.toFixed(2)} s)`, e().est === 'preso' && t1 <= CFG.toqueAntes + DT);
    ar(alvo.x, alvo.y + CFG.alcanceY + 110, 0, -420); J.baixar(1, 3); J.soltar(3); quando(); ok('toque cedo demais não agarra', e().est !== 'preso');
    ar(alvo.x + alvo.w / 2 + CFG.alcanceX + CFG.quina - 1, alvo.y, 0, 0); J.baixar(1, 3); ok('a ponta dos dedos na quina ainda agarra', e().est === 'preso');
    const am = AGARRAS.find(h => h.tipo === 'amarela'); const quebra = espera => { J.ir(am.id); while (e().est === 'preso' && e().gasto < tq - .1) J.passo(DT); J.puxar(.6, 0); while (e().est === 'preso') J.passo(DT); for (let i = 0; i < espera; i++) J.passo(DT); J.soltar(1); return e().m.vy; }; const tq = CFG.tempoAmarela;
    ok('a pedra quebrou com o dedo puxado: soltar logo ainda salta', quebra(3) < -300); ok('e soltar tarde não salta', quebra(12) > -100);
    ar(200, -9000, 0, 0); const o = { x: 200, y: 0, vx: 0, vy: 0 }; for (let i = 0; i < 400; i++) passoFisica(o); ok('a queda tem velocidade máxima', o.vy === CFG.velQuedaMax);
    const v = { x: 200, y: 0, vx: 0, vy: -500 }; let sobe = 0, desce = 0; while (v.vy < 0) { passoFisica(v); sobe++; } while (v.y < 0) { passoFisica(v); desce++; } ok('desce mais depressa do que sobe', desce < sobe);
    J.fogueira(); S.macaco = 'marreta'; for (let i = 0; i < 200; i++) quadro(); Corpo.desligar(); quadro(); J.ir(g.id); for (let i = 0; i < 20; i++) quadro(); ok('sem placa de vídeo, volta aos quadros prontos', !Corpo.ok('marreta') && e().est === 'preso'); return res;
  });
  for (const [k, v] of Object.entries(r)) { console.log(v ? 'ok  ' : 'ERRO', k); if (!v) erros++; } console.log(erros ? `${erros} ERRO(S)` : 'TUDO CERTO'); await b.close(); process.exit(erros ? 1 : 0);
})();
