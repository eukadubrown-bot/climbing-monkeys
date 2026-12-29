// Joga de verdade no navegador: node testes/partida.js [url]   (precisa do Playwright e de um servidor local)
const { chromium } = require('playwright'), url = process.argv[2] || 'http://localhost:8123/', fotos = process.argv[3];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, serviceWorkers: 'block' })).newPage(); let erros = 0;
  p.on('pageerror', e => { erros++; console.log('ERRO JS', e.message); });
  await p.goto(url); await p.evaluate(async () => { for (let i = 0; i < 10; i++) fundo(0, i); for (const f of ['pedras', 'parede1', 'parede2', 'rodas', 'chao']) imagem(f + '.webp'); atlasDe('garagista'); mascara('garagista'); await Promise.all(Object.values(PINT).map(i => i.decode())); });
  const r = await p.evaluate(() => {
    const J = Jogo._, DT = 1 / 60, res = {}, ok = (n, v) => res[n] = v; J.manual(true); const anda = s => { for (let t = 0; t < s; t += DT) J.passo(DT); }, e = () => J.e;
    // Procura carga e arraste que deixam a janela mais folgada, pela mesma física
    const plano = (x0, y0, alvo, T = null) => { let m = null; for (let q = .14; q <= .82; q += .02) for (let d = -85; d <= 85; d += 5) { const i = impulso(q, d), de = Jogo._.e.presa, o = { x: T !== null && de ? x0 + xEm(de, T + q) - xEm(de, T) : x0, y: y0, vx: i.vx, vy: i.vy }; let n = 0, t0 = 0; for (let k = 0; k < 260; k++) { if (T !== null) o.vx += Perigos.vento(T + q + k * PASSO) * PASSO; passoFisica(o); if (alcanca(T === null ? alvo : { ...alvo, x: xEm(alvo, T + q + k * PASSO) }, o.x, o.y)) { if (!n) t0 = k; n++; } else if (n) break; } if (n && (!m || n > m.n)) m = { q, d, n, t: (t0 + n / 2) * PASSO }; } return m; };
    const salta = (q, d) => { J.puxar(q, d); for (let t = 0; t < q && J.e.est === 'preso'; t += DT) J.passo(DT); J.soltar(1); }; // a puxada leva um tempinho, como a de uma pessoa
    const vai = alvo => { const m = e().m, pl = plano(m.x, m.y, alvo, e().mundo); if (!pl) return false; salta(pl.q, pl.d); for (let k = 0; k < 200; k++) { J.passo(DT); if (alcanca(alvo, e().m.x, e().m.y) && k * DT > pl.t - .05) { J.baixar(200, 2); J.soltar(2); break; } } return e().presa === alvo; };
    const comeca = () => { J.pular(); anda(.6); J.fechar(); J.comecar(); anda(1.3); };
    ok('começa na abertura', e().est === 'abertura');
    ok('os seis macacos têm as 18 poses novas', MACACOS.every(q => POSES[q.id]?.q.length === 18 && POSES[q.id].a.length === 18));
    const verdes = AGARRAS.filter(h => h.rota);

    comeca(); ok('acorda na primeira agarra', e().est === 'preso' && e().presa === verdes[0]);
    J.baixar(200, 1); anda(.08); J.soltar(1); ok('toque curto mantém a posição', e().est === 'preso');
    salta(.8, 0); ok('sem arrastar, salto vertical', e().m.vx === 0 && e().est === 'ar'); J.passo(DT); J.baixar(200, 3); J.soltar(3); ok('toque antecipado não agarra a pedra de saída', e().est === 'ar');
    anda(3); ok('sem agarrar, cai e volta à fogueira', e().est === 'fogueira');
    J.baixar(200, 4); J.soltar(4); ok('toque solto na fogueira não começa', e().est === 'fogueira');
    comeca(); ok('nada pendente depois do reinício', e().est === 'preso' && e().carga === 0 && !e().toque); anda(3); ok('parado, continua parado', e().est === 'preso' && e().m.y === 0);
    salta(.6, 60); ok('salto para a direita', e().m.vx > 0); anda(4);
    comeca(); J.baixar(200, 1); J.mover(140, 1); anda(.5); const guia = impulso(e().carga, e().arraste).vx; J.soltar(1); ok('mira espelhada: puxar para a esquerda lança para a direita, igual à guia', guia > 0 && Math.abs(e().m.vx - guia) < 1e-6); anda(4);
    comeca(); J.baixar(200, 1); J.mover(260, 1); anda(.5); J.soltar(1); ok('puxar para a direita lança para a esquerda', e().m.vx < 0); anda(4);
    const pux = (dx, dy, espera = 0) => { comeca(); J.baixar(200, 1, 300); J.mover(200 + dx, 1, 300 + dy); anda(espera); const v = Math.hypot(J.forca().vx, J.forca().vy); return e().carga ? v : 0; }, f1 = pux(0, 40), f2 = pux(0, 80), f3 = pux(0, 80, 2), f4 = pux(0, 400);
    ok('puxar mais dá mais força, e segurar não muda nada', f1 > 0 && f2 > f1 && f3 === f2 && Math.abs(f4 - CFG.velMax) < 1e-6);
    J.mover(200, 1, 340); ok('voltar o dedo diminui a força', Math.abs(J.forca().vy + f1) < 1e-6); J.mover(203, 1, 304); J.soltar(1); ok('voltar ao começo e soltar cancela', e().est === 'preso' && e().carga === 0);
    J.baixar(200, 1, e().H - 40); J.mover(200, 1, e().H - 40 - 60); ok('puxar para cima não salta', e().carga === 0); J.mover(138, 1, e().H - 40); ok('dedo perto da base da tela também chega à força máxima', Math.abs(Math.hypot(J.forca().vx, J.forca().vy) - CFG.velMax) < 1e-6); J.soltar(1); anda(4);
    // Mira: as pedras acesas são as mesmas que a mão alcança no salto de verdade
    let iguais = 0, casos = 0, acendeu = 0; for (const h of verdes.slice(0, 40)) for (const [q, d] of [[.3, 40], [.5, -60], [.7, 25], [.82, 0]]) {
      J.ir(h.id); anda(.2); J.puxar(q, d); anda(.1); const M = J.calcularMira(), previstas = [...M.acesas].map(a => a.id).sort().join(), n = M.P.length - 1; J.soltar(1);
      const tocadas = new Set(); for (let k = 0; k < n && e().est === 'ar'; k += 2) { J.passo(DT); for (const a of AGARRAS) if (a !== h && !a.quebrada && a.tipo !== 'vermelha' && alcanca(a, e().m.x, e().m.y)) tocadas.add(a.id); }
      casos++; if (previstas) acendeu++; if ([...tocadas].sort().join() === previstas) iguais++; } ok(`pedra acesa na mira é pedra que dá para agarrar (${iguais} de ${casos}, ${acendeu} com pedra acesa)`, iguais >= casos * .97 && acendeu > 40); comeca(); anda(.2); salta(.8, 0); anda(4);
    // Passa pela verde sem tocar
    comeca(); salta(.8, 0); let passou = false; for (let k = 0; k < 90; k++) { J.passo(DT); passou = passou || alcanca(verdes[1], e().m.x, e().m.y); } ok('nunca agarra sozinho', passou && e().est !== 'preso'); anda(4);
    // Espinhos
    const esp = AGARRAS.find(h => h.tipo === 'vermelha' && h.m === 235), g = AGARRAS.find(h => h.m === 230);
    J.ir(g.id); let pl = plano(e().m.x, e().m.y, esp); salta(pl.q, pl.d); let cruzou = false; for (let k = 0; k * DT < pl.t; k++) J.passo(DT); cruzou = alcanca(esp, e().m.x, e().m.y); ok('cruza espinhos sem tocar', cruzou && e().est === 'ar'); J.baixar(1, 5); ok('tentar agarrar espinho derruba', e().est === 'queda'); let q = 0; while (e().est === 'queda' && q < 5) { J.passo(DT); q += DT; } ok(`queda leva ${q.toFixed(2)} s (até 1,5)`, q <= 1.5);
    // Amarelas: sempre quebram, largam no ar e renascem
    const am = AGARRAS.find(h => h.tipo === 'amarela'), a0 = AGARRAS.find(h => h.m === 140);
    J.ir(a0.id); vai(am); anda(CFG.tempoAmarela - .3); ok('amarela aguenta quase até o fim do tempo', e().est === 'preso' && e().presa === am); anda(.4); ok('amarela quebra e larga no ar', e().est === 'ar' && am.quebrada);
    am.volta = .1; anda(.2); ok('amarela renasce', !am.quebrada); while (e().est !== 'fogueira') anda(.2);
    J.ir(a0.id); vai(am); salta(.5, 0); ok('dá para saltar dela antes de quebrar', e().est === 'ar'); anda(4);
    // Pedra móvel carrega o macaco
    const mv = AGARRAS.find(h => h.amp); J.ir(mv.id); const d0 = e().m.x - mv.x, x0 = e().m.x; anda(1.2); ok('pedra móvel leva o macaco junto', Math.abs(e().m.x - x0) > 3 && Math.abs(e().m.x - mv.x - d0) < .01);
    // Névoa
    J.ir(AGARRAS.find(h => h.m === 200).id); anda(1); const n0 = e().nevoa; anda(2); ok('névoa sobe', e().nevoa < n0); let esp_ = 0; while (e().est === 'preso' && esp_ < 90) { J.passo(DT); esp_ += DT; } ok(`névoa alcança quem para (${esp_.toFixed(0)} s aos 200 m)`, e().est === 'queda'); anda(2); ok('frase da névoa na fogueira', FOGUEIRA.nevoa.some(f => document.querySelector('#diario').textContent.includes(f)));
    J.ir(AGARRAS.find(h => h.m === 500 || h.m === 499)?.id); anda(60); ok('aos 500 m a névoa espera', e().est === 'preso');
    // Queda no setor 10
    J.ir(AGARRAS.find(h => h.m === 942).id); salta(.5, 0); anda(5); ok('queda no setor 10 volta à base', e().est === 'fogueira'); comeca(); ok('altura zerada', e().m.y === 0 && document.querySelector('#setor').textContent === '01 / 10');
    // Fruta: devolve à última pedra verde, uma vez por subida
    J.e.salvo.fruta = 1; const v3 = AGARRAS.find(h => h.m === 200); J.ir(v3.id); salta(.5, 0); anda(1.9); let k_ = 0; while (e().est !== 'preso' && k_ < 5) { J.passo(DT); k_ += DT; } ok('fruta devolve à pedra', e().est === 'preso' && e().presa === v3 && e().salvo.fruta === 0 && e().comFruta); salta(.5, 0); anda(5); ok('segunda queda volta à fogueira', e().est === 'fogueira');
    // Prestígio, compras e macacos
    // Os seis macacos chegam por setor, cume e "cume com os outros cinco"
    J.fechar(); const quais = o => { const r = J.limpar(o); return MACACOS.filter(q => J.livreEm(q, r)).map(q => q.id).join(); };
    ok('só o Garagista no começo', quais({}) === 'garagista'); ok('199 m ainda não é o setor 3', quais({ recorde: 199.9 }) === 'garagista'); ok('setor 3 traz Faísca', quais({ recorde: 200 }) === 'garagista,faisca'); ok('setor 5 traz Gambiarra', quais({ recorde: 400 }) === 'garagista,faisca,gambiarra');
    ok('setor 7 traz Marreta, cume traz Ferrugem', quais({ recorde: 600 }).endsWith('marreta') && quais({ recorde: 1000, cumes: 1 }).endsWith('ferrugem')); const cinco = ['garagista', 'faisca', 'gambiarra', 'marreta', 'ferrugem']; ok('Monge só com o cume dos cinco', !quais({ recorde: 1000, cumes: 9, tops: cinco.slice(1) }).includes('monge') && quais({ recorde: 1000, cumes: 9, tops: cinco }).endsWith('monge'));
    ok('quem chega aparece na fogueira', e().novos.length > 0 || !document.querySelector('#painel').hidden || e().salvo.recorde >= 600); while (!document.querySelector('#painel').hidden) J.fechar(); e().novos.length = 0;
    J.ganhar(500 - e().salvo.ganho); J.ganhar(500 - e().salvo.prest); e().salvo.ganho = 500; document.querySelector('#boficina').click(); const s0 = e().salvo.prest; document.querySelector('[data-v=chuva]').click(); ok('compra desconta e usa o lenço', e().salvo.prest === s0 - 80 && e().salvo.lenco === 'chuva'); document.querySelector('[data-f=fruta]').click(); document.querySelector('[data-f=fruta]').click(); ok('só uma fruta na bolsa', e().salvo.fruta === 1 && e().salvo.prest === s0 - 140); ok('comprar não perde o acumulado', e().salvo.ganho === 500); e().salvo.fruta = 0; J.fechar();
    const cod = J.codigo(); e().salvo.prest = 0; ok('código de cópia devolve o progresso', J.usarCodigo(cod) && e().salvo.prest === s0 - 140 && e().salvo.lencos.includes('chuva')); ok('código estragado é recusado', !J.usarCodigo('abc') && !J.usarCodigo('MONKEYS.' + btoa('{"fases":3}')) && e().salvo.prest === s0 - 140);
    const li = J.limpar({ fases: [{ t: '<b>', feita: 1 }], prest: -5, macaco: 'monge', lencos: ['x', 'musgo', 'musgo'], lenco: 'trovao', tops: ['x', 'monge', 'monge'] }); ok('dados estranhos são limpos', li.fases[0].t === 0 && li.prest === 0 && li.macaco === 'garagista' && li.lencos.join() === 'origem,musgo' && li.lenco === 'origem' && li.tops.join() === 'monge'); const an = J.limpar({ melhor: 300, cumes: 2, recorde: 1000, quedas: 9 }); ok('progresso da versão antiga continua', an.fases[0].t === 300 && an.fases[0].feita && an.quedas === 9);
    const rp = J.limpar({ fases: [], prest: 10, macaco: 'tico', roupas: ['bone', 'bone', 'capa', 'x'], veste: ['bone'] }); ok('roupa antiga volta como Prestígio, uma vez só', rp.prest === 490 && rp.macaco === 'garagista' && J.limpar(JSON.parse(JSON.stringify(rp))).prest === 490);

    // Subida completa: a queda não zera o relógio
    e().salvo.modo = 'completa'; J.fogueira(); comeca(); salta(.5, 0); anda(5); const c1 = e().salvo.corrida; ok('subida completa guarda o tempo depois da queda', e().est === 'fogueira' && c1 && c1.f === 0 && c1.t > .5); comeca(); ok('e continua dele', e().base === c1.t); e().salvo.modo = 'fase'; e().salvo.corrida = null; J.fogueira();
    // Rota principal, do início ao fim, com toques
    const g0 = e().salvo.ganho; J.ir(verdes[0].id); let n = 0; for (const h of verdes.slice(1)) { if (!vai(h)) { ok('parou em ' + h.m + ' m, estado ' + e().est, false); break; } n++; if (h !== verdes.at(-1)) anda(.35); } ok(`rota principal: ${n} saltos até o topo, em ${e().crono.toFixed(0)} s`, e().est === 'cume'); anda(3); ok('cartão do acampamento', !document.querySelector('#cartao').hidden && document.querySelector('#ctitulo').textContent === 'Fase 1 concluída'); ok('Prestígio da fase: 100 + 150 + 3 medalhas', e().salvo.ganho - g0 === 425); ok('fase 2 liberada', e().salvo.fase === 1 && e().salvo.fases[0].feita);
    return res;
  });
  // Cartão de desafio pelo link
  await p.goto(url + '?desafio=0.2001.gambiarra'); await p.evaluate(() => Jogo._.pular()); r['desafio pelo link'] = (await p.textContent('#diario')).includes('3:20,1'); await p.goto(url + '?desafio=0.<b>.x'); r['link estragado é ignorado'] = await p.evaluate(() => Jogo._.e.salvo.desafio.t === 200.1);
  for (const [k, v] of Object.entries(r)) { if (!v) erros++; console.log(v ? 'ok  ' : 'FALHA', k); }
  await b.close(); console.log(erros ? erros + ' falha(s)' : 'TUDO CERTO'); process.exit(erros ? 1 : 0);
})();
