// Um jogador automático sobe cada fase inteira com toques. Quem pensa pouco escapa da névoa? E quem demora?
// node testes/equilibrio.js [url] [fase de 1 a 7; sem nada, todas]
const { chromium } = require('playwright'), url = process.argv[2] || 'http://localhost:8123/';
(async () => {
  const b = await chromium.launch(); let erros = 0;
  // [segundos pensando por salto, precisa chegar ao cume?]
  const fases = process.argv[3] ? [process.argv[3] - 1] : [0, 1, 2, 3, 4, 5, 6], casos = fases.flatMap(f => [[0.35, null], [1.5, true], [2.5, true], [3.5, null], [5, false]].map(([T, cume]) => [f, T, cume]));
  const lidar = async ([F, T, cume]) => {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } }); await p.goto(url); await p.waitForTimeout(200);
    const [alto, seg, soltas] = await p.evaluate(([F, T]) => {
      const J = Jogo._, DT = 1 / 60, e = () => J.e; J.manual(true); J.pular(); J.trocarFase(F);
    // Procura carga e arraste que deixam a janela mais folgada, pela mesma física
    const plano = (x0, y0, alvo, T = null) => { let m = null; for (let q = .14; q <= .82; q += .04) for (let d = -85; d <= 85; d += 8.5) { const i = impulso(q, d), de = Jogo._.e.presa, o = { x: T !== null && de ? x0 + xEm(de, T + q) - xEm(de, T) : x0, y: y0, vx: i.vx, vy: i.vy }; let n = 0, t0 = 0; for (let k = 0; k < 260; k++) { if (T !== null) o.vx += Perigos.vento(T + q + k * PASSO) * PASSO; passoFisica(o); if (alcanca(T === null ? alvo : { ...alvo, x: xEm(alvo, T + q + k * PASSO) }, o.x, o.y)) { if (!n) t0 = k; n++; } else if (n) break; } if (n && (!m || n > m.n)) m = { q, d, n, t: (t0 + n / 2) * PASSO }; } return m; };
    const salta = (q, d) => { J.baixar(200, 1); J.mover(200 - d, 1); while (J.e.carga < q && J.e.est === 'preso') J.passo(DT); if (J.e.est !== 'preso') { J.soltar(1); return false; } J.soltar(1); return true; };
    const vai = alvo => { const m = e().m, pl = plano(m.x, m.y, alvo, e().mundo); if (!pl) return false; if (!salta(pl.q, pl.d)) return false; for (let k = 0; k < 200; k++) { J.passo(DT); if (alcanca(alvo, e().m.x, e().m.y) && k * DT > pl.t - .05) { J.baixar(200, 2); J.soltar(2); break; } } return e().presa === alvo; };
      const rota = AGARRAS.filter(h => h.rota); J.ir(rota[0].id); let alto = 0;
      let soltas = 0; const segura = () => { for (let n = 0; e().est === 'ar' && n < 4; n++) { soltas++; for (let t = 0; t < .2; t += DT) J.passo(DT); J.baixar(200, 5); J.soltar(5); } return e().est === 'preso'; }; // um obstáculo soltou a mão: toca de novo, com 0,2 s de reação
      const quieto = s => { for (let t = 0; t < s; t += DT) { J.passo(DT); if (e().est !== 'preso' && !segura()) return false; } return true; };
      for (const h of rota.slice(1)) { const w = e().presa.tipo === 'amarela' ? Math.min(T, 1.1) : T; if (!quieto(w)) break;
        if (h.ob === 'jato' || h.ob === 'martelo') for (let t = 0; t < 4; t += DT) { const [p, k] = cicloDe(h, e().mundo + 1.2, CFG[h.ob === 'jato' ? 'vapor' : 'martelo']); if (p === 0 && k < .8) break; if (!quieto(DT * .5)) break; } // espera a hora boa
        for (let t = 0; t < 3 && Perigos._.bat.some(b => b.est !== 'dorme' && b.est !== 'foi' && Math.abs(b.y - e().m.y) < 200); t += DT) if (!quieto(DT * .5)) break;
        if (e().est !== 'preso' || !vai(h) && !(e().est === 'ar' && segura() && (e().presa === h || vai(h)))) break; alto = h.m; }
      return [alto, e().crono, soltas];
    }, [F, T]); await p.close();
    const ok = cume === null || (alto === 1000) === cume; if (!ok) erros++; console.log(ok ? 'ok  ' : 'FALHA', `fase ${F + 1}, pensando ${T} s por salto: chega a ${alto} m em ${seg.toFixed(0)} s, mão solta ${soltas}x`);
  };
  await Promise.all([0, 1, 2, 3].map(async () => { while (casos.length) await lidar(casos.shift()); }));
  await b.close(); process.exit(erros ? 1 : 0);
})();
