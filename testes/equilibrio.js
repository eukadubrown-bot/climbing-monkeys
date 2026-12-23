// Quem pensa pouco por salto escapa da névoa? E quem demora? node testes/equilibrio.js [url]
const { chromium } = require('playwright'), url = process.argv[2] || 'http://localhost:8123/';
(async () => {
  const b = await chromium.launch(); let erros = 0;
  // [segundos pensando por salto, precisa chegar ao cume?]
  await Promise.all([[1.5, true], [2.5, true], [3.5, null], [5, false]].map(async ([T, cume]) => {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } }); await p.goto(url); await p.waitForTimeout(500);
    const [alto, seg] = await p.evaluate(T => {
      const J = Jogo._, DT = 1 / 60, e = () => J.e; J.manual(true);
    // Procura carga e arraste que deixam a janela mais folgada, pela mesma física
    const plano = (x0, y0, alvo, T = null) => { let m = null; for (let q = .14; q <= .82; q += .04) for (let d = -85; d <= 85; d += 8.5) { const i = impulso(q, d), o = { x: x0, y: y0, vx: i.vx, vy: i.vy }; let n = 0, t0 = 0; for (let k = 0; k < 260; k++) { passoFisica(o); if (alcanca(T === null ? alvo : { ...alvo, x: xEm(alvo, T + q + k * PASSO) }, o.x, o.y)) { if (!n) t0 = k; n++; } else if (n) break; } if (n && (!m || n > m.n)) m = { q, d, n, t: (t0 + n / 2) * PASSO }; } return m; };
    const salta = (q, d) => { J.baixar(200, 1); J.mover(200 + d, 1); while (J.e.carga < q && J.e.est === 'preso') J.passo(DT); J.soltar(1); };
    const vai = alvo => { const m = e().m, pl = plano(m.x, m.y, alvo, e().mundo); if (!pl) return false; salta(pl.q, pl.d); for (let k = 0; k < 200; k++) { J.passo(DT); if (alcanca(alvo, e().m.x, e().m.y) && k * DT > pl.t - .05) { J.baixar(200, 2); J.soltar(2); break; } } return e().presa === alvo; };
      const rota = AGARRAS.filter(h => h.rota); J.ir(rota[0].id); let alto = 0;
      for (const h of rota.slice(1)) { const w = e().presa.tipo === 'amarela' ? Math.min(T, 1.1) : T; for (let t = 0; t < w && e().est === 'preso'; t += DT) J.passo(DT); if (e().est !== 'preso' || !vai(h)) break; alto = h.m; }
      return [alto, e().crono];
    }, T);
    const ok = cume === null || (alto === 1000) === cume; if (!ok) erros++; console.log(ok ? 'ok  ' : 'FALHA', `pensando ${T} s por salto: chega a ${alto} m em ${seg.toFixed(0)} s`);
  }));
  await b.close(); process.exit(erros ? 1 : 0);
})();
