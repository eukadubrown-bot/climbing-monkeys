// A parede fixa de 1.000 m. Cada agarra: [metros dentro do setor, centro x, largura].
// v = rota principal, a = amarela de atalho, e = espinhos.
// racha: metros da rota principal em que a pedra é amarela. mov: metros: [amplitude em px, período em s].
const SETORES = [
  { nome: 'Pé da Serra', frase: 'Não lembro de ter aceitado o serviço. Mas a mão já sabe onde pegar.',
    v: [[0,200,130],[9,215,130],[19,200,130],[29,315,105],[39,330,100],[49,230,100],[59,145,100],[69,175,95],[79,290,100],[90,335,95]] },
  { nome: 'Água Corrente', frase: 'A água caiu a noite inteira. De manhã, ninguém chamou de fracasso.',
    v: [[0,250,100],[10,140,95],[20,320,95],[30,160,95],[40,310,95],[50,150,90],[60,325,95],[70,170,95],[80,320,90],[90,165,90]],
    a: [[55,240,72],[85,245,70]] },
  { nome: 'Pedreira', frase: 'Trouxe ferramenta pra consertar a montanha. Apertei o cabo do martelo.',
    v: [[0,245,100],[10,135,84],[20,133,82],[30,138,82],[40,245,95],[50,340,84],[60,342,82],[70,338,82],[80,240,95],[90,150,90]],
    a: [[15,335,75],[28,334,72],[55,145,75],[68,143,72]],
    e: [[13,240,56],[24,240,56],[35,200,56],[56,240,56],[66,240,56]] },
  { nome: 'Garganta da Chuva', frase: 'Passei a manhã procurando uma pedra seca. Agora é de tarde.', mov: { 60: [24, 5] },
    v: [[0,290,95],[6,180,85],[20,300,90],[26,185,85],[40,310,90],[46,225,80],[60,140,90],[66,260,85],[80,330,90],[86,210,85]],
    a: [[43,110,64]],
    e: [[13,235,70],[33,245,64],[53,250,64],[73,205,70]] },
  { nome: 'Obra Inacabada', frase: 'Alguém fez uma escada até aqui. Faltou combinar com o resto do mundo.', racha: [49], mov: { 29: [24, 5], 69: [26, 4.8] },
    v: 'espelho',
    a: [[64,230,70]],
    e: [[34,285,64],[54,150,64],[85,275,64]] },
  { nome: 'Oficina do Trovão', frase: 'Pedi um sinal. Veio um barulho. Vou anotar como barulho.', racha: [44], mov: { 22: [28, 4.8], 66: [22, 4.6] },
    v: [[0,245,90],[11,350,80],[22,245,80],[33,130,80],[44,245,80],[55,350,80],[66,140,85],[77,245,80],[88,135,80]],
    a: [[38,335,70]],
    e: [[16,150,70],[60,245,66],[72,340,66],[83,330,70]] },
  { nome: 'Dentes de Gelo', frase: 'Minha mão treme. Ainda assim, foi ela que me trouxe.', racha: [50], mov: { 30: [26, 4.6], 80: [28, 4.6] },
    v: [[0,245,64],[10,330,58],[20,240,58],[30,150,58],[40,235,58],[50,325,56],[60,245,56],[70,155,56],[80,230,56],[90,320,58]],
    a: [[35,325,62]],
    e: [[15,150,64],[55,150,64],[65,335,64],[75,330,64]] },
  { nome: 'Turno da Noite', frase: 'As estrelas estão no mesmo lugar. Eu também, se olhar de longe.', racha: [40, 70], mov: { 20: [24, 4.4], 60: [24, 4.4] },
    v: [[0,170,80],[10,320,78],[20,165,78],[30,325,76],[40,165,76],[50,320,76],[60,170,74],[70,325,74],[80,165,74],[90,320,76]],
    a: [[35,245,60]],
    e: [[5,245,56],[15,245,56],[25,245,56],[45,245,56],[55,245,56],[65,245,56],[75,245,56],[85,245,56]] },
  { nome: 'Mar de Nuvens', frase: 'Daqui não se vê o chão. Sei de cor onde fica cada pedra.', racha: [32, 63], mov: { 18: [28, 4.4], 49: [28, 4.2], 74: [18, 4.2] },
    v: [[0,245,74],[12,135,68],[18,245,64],[32,340,64],[43,150,66],[49,250,60],[63,245,58],[74,345,60],[85,145,64],[92,240,62]],
    a: [[78,245,64]],
    e: [[25,245,62],[37,245,62],[56,335,62],[69,150,62]] },
  { nome: 'Primeira Luz', frase: 'Já consigo ver o fim. Estou demorando de propósito.', racha: [42], mov: { 20: [30, 4.4], 52: [24, 4.4] },
    v: [[0,245,95],[10,330,90],[20,230,90],[31,140,90],[42,230,95],[52,330,90],[61,230,95],[71,295,100],'inverso'],
    a: [[26,325,68]],
    e: [[36,330,66],[56,150,66]] },
];

const AGARRAS = (() => {
  const lista = [], base = SETORES[0].v;
  SETORES.forEach((s, i) => {
    let v = s.v === 'espelho' ? base.map(([m, x, w]) => [m, 490 - x, w]) : s.v;
    // As três últimas verdes são as três primeiras, de trás para a frente. O cume é a primeira pedra.
    v = v.flatMap(h => h === 'inverso' ? base.slice(0, 3).reverse().map(([m, x, w]) => [100 - m, x, w]) : [h]);
    for (const [tipo, hs] of [['verde', v], ['amarela', s.a || []], ['vermelha', s.e || []]])
      for (const [m, x, w] of hs) {
        const alt = i * 100 + m, rota = tipo === 'verde', mv = rota && s.mov?.[m];
        // Encolhe com a altura; as três últimas repetem as três primeiras no tamanho original
        const k = tipo === 'vermelha' || alt > 975 ? 1 : 1 - (1 - CFG.larguraFinal) * alt / 1000;
        lista.push({ tipo: rota && s.racha?.includes(m) ? 'amarela' : tipo, rota, m: alt, x, x0: x, w: Math.max(Math.min(w, CFG.larguraMinima), Math.round(w * k)), y: -alt * CFG.pxPorMetro, amp: mv ? mv[0] : 0, per: mv ? mv[1] : 1 });
      }
  });
  lista.sort((a, b) => a.m - b.m);
  lista.forEach((h, i) => h.id = i);
  return lista;
})();

const setorDe = m => Math.min(9, Math.max(0, Math.floor(m / 100 + 1e-6)));

// As pedras móveis seguem sempre o mesmo ciclo, contado do início da tentativa
const xEm = (h, t) => h.amp ? h.x0 + h.amp * Math.sin(t * Math.PI * 2 / h.per + h.m) : h.x0;

// ---- Física ----
const PASSO = 1 / 120;
function impulso(carga, arraste) {
  const p = Math.min(1, Math.max(0, (carga - CFG.cargaInicio) / (CFG.cargaMax - CFG.cargaInicio)));
  const v = CFG.velMin + (CFG.velMax - CFG.velMin) * p;
  const a = Math.max(-1, Math.min(1, arraste / CFG.arrasteMax)) * CFG.anguloMax * Math.PI / 180;
  return { vx: Math.sin(a) * v, vy: -Math.cos(a) * v, p, a };
}
function passoFisica(o) {
  o.vy += CFG.gravidade * PASSO;
  o.x += o.vx * PASSO; o.y += o.vy * PASSO;
  if (o.x < 14) { o.x = 14; o.vx = 0; }
  if (o.x > CFG.largura - 14) { o.x = CFG.largura - 14; o.vx = 0; }
}
const alcanca = (h, x, y) => Math.abs(y - h.y) <= CFG.alcanceY && Math.abs(x - h.x) <= h.w / 2 + CFG.alcanceX;
const pontoDaMao = (h, x) => Math.max(h.x - h.w / 2 + 12, Math.min(h.x + h.w / 2 - 12, x));

if (typeof module !== 'undefined') module.exports = { xEm, SETORES, AGARRAS, setorDe, impulso, passoFisica, alcanca, pontoDaMao, PASSO };
