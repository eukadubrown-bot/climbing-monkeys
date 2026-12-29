// Confere os obstáculos das fases 2 a 7 e a função de cada lenço: node testes/perigos.js [url]
const { chromium } = require('playwright'), url = process.argv[2] || 'http://localhost:8123/';
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 743 } }); let erros = 0; p.on('pageerror', e => { erros++; console.log('ERRO JS', e.message); }); await p.goto(url);
  const r = await p.evaluate(() => {
    const J = Jogo._, DT = 1 / 60, res = {}, ok = (n, v) => res[n] = !!v, e = () => J.e, S = J.e.salvo; J.manual(true); J.pular();
    const anda = s => { for (let t = 0; t < s; t += DT) J.passo(DT); }, ate = (f, s) => { let t = 0; while (!f() && t < s) { J.passo(DT); t += DT; } return t; }, em = (f, ob, lenco = 'origem') => { S.lenco = lenco; J.trocarFase(f); const h = AGARRAS.find(h => h.ob === ob); J.ir(h.id); return h; }, solto = () => e().est === 'ar', toca = () => { J.baixar(200, 9); J.soltar(9); };
    for (let f = 1; f < 7; f++) { J.trocarFase(f); const O = OBSTACULOS[f]; ok(`fase ${f + 1}: todo obstáculo está numa pedra verde e parada`, Object.entries(O).every(([k, l]) => k === 'gaviao' || k === 'placa' || l.every(v => AGARRAS.some(h => h.rota && h.tipo === 'verde' && !h.amp && h.m === (v[0] ?? v))))); }
    let h = em(4, 'molhada'); let t = ate(solto, 9); ok(`molhada escorrega em ${t.toFixed(1)} s`, Math.abs(t - CFG.tempoMolhada) < .1); anda(.35); toca(); ok('0,35 s depois ainda dá para segurar de novo', e().est === 'preso' && e().presa === h);
    em(4, 'molhada', 'chuva'); anda(8); ok('Lenço de Chuva não escorrega', e().est === 'preso');
    em(2, 'seca'); t = ate(solto, 9); ok(`pedra quente cansa em ${t.toFixed(1)} s`, Math.abs(t - CFG.tempoSeca) < .1); em(2, 'seca', 'cachoeira'); anda(9); ok('Lenço da Cachoeira aguenta o calor', e().est === 'preso');
    h = em(3, 'jato'); t = ate(solto, 9); ok('vapor solta a mão', t < 6.5); anda(.3); toca(); anda(.6); ok('o mesmo sopro não derruba duas vezes', e().est === 'preso'); em(3, 'jato', 'cachoeira'); anda(9); ok('Lenço da Cachoeira aguenta o vapor', e().est === 'preso');
    em(5, 'martelo'); t = ate(solto, 9); ok('martelo solta a mão', t < 5.2);
    h = em(5, 'caranguejo'); Perigos.agarrou(h); ok('caranguejo perto belisca', solto()); J.ir(h.id); Perigos._.car.find(k => k.h === h).x = -h.w; Perigos.agarrou(h); ok('caranguejo longe vira de barriga', e().est === 'preso' && Perigos._.car.find(k => k.h === h).est === 'virado');
    h = em(1, 'roldana'); const y = h.y; anda(4); ok('roldana desce e leva o macaco', Math.abs(h.y - y - CFG.roldanaDesce) < .5 && e().m.y === h.y); J.baixar(200, 1); anda(.5); J.soltar(1); anda(1.2); ok('e volta quando ele sai', h.y < y + 1);
    J.trocarFase(2); S.lenco = 'cachoeira'; J.ir(AGARRAS.find(h => h.rota && h.m >= 130 && !h.ob).id); t = ate(solto, 9); ok(`gavião acerta quem fica parado (${t.toFixed(1)} s)`, t > 3 && t < 5); J.ir(AGARRAS.find(h => h.rota && h.m >= 130 && !h.ob).id); ate(() => Perigos._.gav?.fase === 'mergulha', 9); J.e.m.x += 80; anda(1); ok('quem sai do lugar escapa', e().est === 'preso');
    S.lenco = 'origem'; J.trocarFase(4); J.ir(AGARRAS.find(h => h.rota && h.m > 200 && !h.ob).id); let v = 0; for (let k = 0; k < 480; k++) v = Math.max(v, Math.abs(Perigos.vento(k / 60))); ok('venta na fase 5', v > 100); J.trocarFase(0); ok('não venta na fase 1', !Perigos.vento(6));
    const am = l => { S.lenco = l; J.trocarFase(0); J.ir(AGARRAS.find(h => h.tipo === 'amarela').id); return ate(solto, 9); }; ok('Lenço de Musgo: amarela dura mais', am('musgo') > am('origem') * 1.3);
    const cg = l => { S.lenco = l; J.ir(0); J.baixar(200, 1); anda(.4); const c = e().carga; J.soltar(1); return c; }; ok('Lenço do Trovão carrega mais rápido', cg('trovao') > cg('origem') * 1.3);
    const pega = l => { S.lenco = l; J.ir(0); J.baixar(200, 1); anda(.4); J.soltar(1); const a = AGARRAS[1]; e().m.vx = e().m.vy = 0; e().m.x = a.x; e().m.y = a.y + CFG.alcanceY + 6; toca(); return e().est === 'preso'; }; ok('Lenço de Carvão alcança mais longe', pega('carvao') && !pega('origem'));
    const dois = l => { S.lenco = l; J.ir(0); J.baixar(200, 1); anda(.3); J.soltar(1); ate(() => e().m.vy > 20, 3); toca(); const um = e().m.vy < 0; ate(() => e().m.vy > 20, 3); toca(); return [um, e().m.vy < 0]; }; ok('Lenço da Alvorada: um segundo salto, uma vez só', dois('alvorada').join() === 'true,false' && dois('origem').join() === 'false,false');
    const nv = l => { S.lenco = l; J.trocarFase(0); J.ir(AGARRAS.find(h => h.m === 140).id); anda(.5); return e().nevoa; }; ok('Lenço da Estação atrasa a névoa', nv('estacao') === null && nv('origem') !== null);
    const g = l => { S.lenco = l; J.trocarFase(0); S.fases[0] = { t: 0, fr: false, med: 3, feita: true, l: 'origem' }; J.ir(0); const a = S.ganho; J.vencer(); return S.ganho - a; }; ok('Lenço de Feira rende mais', g('feira') === 125 && g('origem') === 100); g('trovao'); ok('recorde guarda o lenço', S.fases[0].l === 'trovao' && J.limpar(JSON.parse(JSON.stringify(S))).fases[0].l === 'trovao' && J.limpar({ fases: [{ l: '<b>' }] }).fases[0].l === 'origem');
    return res;
  });
  for (const [k, v] of Object.entries(r)) { if (!v) erros++; console.log(v ? 'ok  ' : 'FALHA', k); } await b.close(); console.log(erros ? erros + ' falha(s)' : 'TUDO CERTO'); process.exit(erros ? 1 : 0);
})();
