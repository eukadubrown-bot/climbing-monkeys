// Joga de verdade no navegador: node testes/partida.js [url]   (precisa do Playwright e de um servidor local)
const { chromium } = require('playwright'), url = process.argv[2] || 'http://localhost:8123/', fotos = process.argv[3];
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true }); let erros = 0;
  p.on('pageerror', e => { erros++; console.log('ERRO JS', e.message); });
  await p.goto(url); await p.waitForTimeout(700);
  const r = await p.evaluate(() => {
    const J = Jogo._, DT = 1 / 60, res = {}, ok = (n, v) => res[n] = v; J.manual(true); const anda = s => { for (let t = 0; t < s; t += DT) J.passo(DT); }, e = () => J.e;
    // Procura carga e arraste que deixam a janela mais folgada, pela mesma física
    const plano = (x0, y0, alvo) => { let m = null; for (let q = .14; q <= .82; q += .02) for (let d = -85; d <= 85; d += 5) { const i = impulso(q, d), o = { x: x0, y: y0, vx: i.vx, vy: i.vy }; let n = 0, t0 = 0; for (let k = 0; k < 260; k++) { passoFisica(o); if (alcanca(alvo, o.x, o.y)) { if (!n) t0 = k; n++; } else if (n) break; } if (n && (!m || n > m.n)) m = { q, d, n, t: (t0 + n / 2) * PASSO }; } return m; };
    const salta = (q, d) => { J.baixar(200, 1); J.mover(200 + d, 1); while (J.e.carga < q) J.passo(DT); J.soltar(1); };
    const vai = alvo => { const m = e().m, pl = plano(m.x, m.y, alvo); if (!pl) return false; salta(pl.q, pl.d); for (let k = 0; k < 200; k++) { J.passo(DT); if (alcanca(alvo, e().m.x, e().m.y) && k * DT > pl.t - .05) { J.baixar(200, 2); J.soltar(2); break; } } return e().presa === alvo; };
    const comeca = () => { anda(.6); J.baixar(200, 9); J.soltar(9); anda(1.3); };
    const verdes = AGARRAS.filter(h => h.tipo === 'verde'); J.sorteio(() => 1);

    comeca(); ok('acorda na primeira agarra', e().est === 'preso' && e().presa === verdes[0]);
    J.baixar(200, 1); anda(.08); J.soltar(1); ok('toque curto mantém a posição', e().est === 'preso');
    salta(.8, 0); ok('sem arrastar, salto vertical', e().m.vx === 0 && e().est === 'ar'); J.passo(DT); J.baixar(200, 3); J.soltar(3); ok('toque antecipado não agarra a pedra de saída', e().est === 'ar');
    anda(3); ok('sem agarrar, cai e volta à fogueira', e().est === 'fogueira');
    J.baixar(200, 4); J.soltar(4); ok('toque cedo demais na fogueira não começa', e().est === 'fogueira');
    comeca(); ok('nada pendente depois do reinício', e().est === 'preso' && e().carga === 0 && !e().toque); anda(3); ok('parado, continua parado', e().est === 'preso' && e().m.y === 0);
    salta(.6, 60); ok('salto lateral', e().m.vx > 0); anda(4);
    // Passa pela verde sem tocar
    comeca(); salta(.8, 0); let passou = false; for (let k = 0; k < 90; k++) { J.passo(DT); passou = passou || alcanca(verdes[1], e().m.x, e().m.y); } ok('nunca agarra sozinho', passou && e().est !== 'preso'); anda(4);
    // Espinhos
    const esp = AGARRAS.find(h => h.tipo === 'vermelha' && h.m === 235), g = AGARRAS.find(h => h.m === 230);
    J.ir(g.id); let pl = plano(e().m.x, e().m.y, esp); salta(pl.q, pl.d); let cruzou = false; for (let k = 0; k * DT < pl.t; k++) J.passo(DT); cruzou = alcanca(esp, e().m.x, e().m.y); ok('cruza espinhos sem tocar', cruzou && e().est === 'ar'); J.baixar(1, 5); ok('tentar agarrar espinho derruba', e().est === 'queda'); let q = 0; while (e().est === 'queda' && q < 5) { J.passo(DT); q += DT; } ok(`queda leva ${q.toFixed(2)} s (até 1,5)`, q <= 1.5);
    // Amarelas
    const am = AGARRAS.find(h => h.tipo === 'amarela'), a0 = AGARRAS.find(h => h.m === 140);
    J.ir(a0.id); J.sorteio(() => .9); ok('amarela que resiste', vai(am) && (anda(5), e().est === 'preso'));
    J.ir(a0.id); J.sorteio(() => .1); vai(am); const romp = e().est; J.baixar(1, 6); anda(.2); const ainda = e().est; anda(.15); ok('amarela que rompe em 0,3 s, sem novo salto', romp === 'rompendo' && ainda === 'rompendo' && e().est === 'queda'); J.soltar(6); anda(3);
    // Queda no setor 10
    J.ir(AGARRAS.find(h => h.m === 942).id); salta(.5, 0); anda(5); ok('queda no setor 10 volta à base', e().est === 'fogueira'); comeca(); ok('altura zerada', e().m.y === 0 && document.querySelector('#setor').textContent === '01 / 10');
    // Rota só verde, do início ao fim, com toques
    let n = 0, t = 0; for (const h of verdes.slice(1)) { if (!vai(h)) { ok('parou em ' + h.m + ' m, estado ' + e().est, false); break; } n++; if (h !== verdes.at(-1)) anda(.35); } ok(`rota só verde: ${n} saltos até o cume`, e().est === 'cume');
    J.baixar(1, 7); J.soltar(7); anda(9.5); ok('vitória não reinicia sozinha', e().est === 'cume' && document.querySelector('#cume p').classList.contains('on')); anda(8);
    J.baixar(1, 8); anda(.1); J.soltar(8); ok('toque curto no cume não reinicia', e().est === 'cume'); J.baixar(1, 8); anda(1); J.soltar(8); ok('segurar e soltar volta à base', e().est === 'chegada'); anda(2); ok('nova subida limpa', e().est === 'preso' && e().m.y === 0);
    return res;
  });
  for (const [k, v] of Object.entries(r)) { if (!v) erros++; console.log(v ? 'ok  ' : 'FALHA', k); }
  await b.close(); console.log(erros ? erros + ' falha(s)' : 'TUDO CERTO'); process.exit(erros ? 1 : 0);
})();
