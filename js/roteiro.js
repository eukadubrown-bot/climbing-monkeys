// Todo o texto da história (roteiro do Kadu). Para mudar uma frase, é só editar aqui.
const FASES = [
  { nome: 'O serviço', modo: 'Lídio', abre: 'Me deram uma pedra, um cabo e uma ordem de serviço. O cabo já veio remendado.', fecha: 'Oficina da Vila, dizia a placa. Embaixo, a lápis: traga a pedra.', est: [
    ['Pé da Serra', 'Não lembro de ter aceitado o serviço. Mas a mão já sabe onde pegar.'],
    ['Água Corrente', 'A água caiu a noite inteira. De manhã, ninguém chamou de fracasso.'],
    ['Pedreira', 'Trouxe ferramenta pra consertar a montanha. Apertei o cabo do martelo.'],
    ['Garganta da Chuva', 'A chuva apagou meu nome da ordem de serviço. O prazo resistiu.'],
    ['Obra Inacabada', 'Alguém fez uma escada até aqui. Faltou combinar com o resto do mundo.'],
    ['Oficina do Trovão', 'Pedi um sinal. Veio um barulho. Vou anotar como barulho.'],
    ['Dentes de Gelo', 'No gelo, encontrei a marca de outra mão. Coube justo na minha.'],
    ['Turno da Noite', 'As estrelas estão no mesmo lugar. Eu também, se olhar de longe.'],
    ['Mar de Nuvens', 'A névoa lá de baixo tem cheiro de máquina quente. Estranho pra uma nuvem.'],
    ['Primeira Luz', 'No último degrau, achei uma placa. A letra era a mesma da ordem de serviço.']] },
  { nome: 'A oficina da vila', modo: 'Jônio', abre: 'A vila acordou cedo. Alguém já tinha colocado café pra mais um.', fecha: 'A planta terminava na feira. O ferreiro tinha ficado com a última página.', est: [
    ['Pomareiro', 'Me deram uma fruta e perguntaram se eu sabia o nome. Eu sabia a cor.'],
    ['Rua de Terra', 'Perguntei onde era a oficina. A senhora apontou com uma colher.'],
    ['Banco da Sombra', 'O banco tinha espaço pra dois. Era a primeira coisa da montanha feita na medida.'],
    ['Cabo Remendado', 'O mecânico trocou o nó por outro. O dele não tinha nó dentro do nó.'],
    ['Pane da Roldana', 'Ele olhou a pedra e pediu pra eu não puxar. Esperei. A pedra também.'],
    ['Mesa do Almoço', 'O prato veio sem cobrança. Deixei um Prestígio e me devolveram com sobremesa.'],
    ['Planta Dobrável', 'O desenho tinha uma plataforma, dois cabos e uma seta. A seta apontava pra baixo.'],
    ['Trilho do Pomar', 'O trilho passava entre as árvores. Uma delas cresceu por dentro dele.'],
    ['Estação Vazia', 'A estação tinha horário de chegada. O horário de saída era um risco de lápis.'],
    ['Fim da Rua', 'No verso da planta, o endereço do ferreiro. Ao lado, um desenho de uma viola.']] },
  { nome: 'O peso da peça', modo: 'Mixolídio', abre: 'O chão ficou dourado. O cabo ficou mais pesado. O sol não assinou acordo.', fecha: 'O ferreiro reconheceu o encaixe. Mandou procurar a caldeira, depois das ruínas.', est: [
    ['Estrada Dourada', 'O primeiro quilômetro de estrada era reto. A montanha não recebeu o desenho.'],
    ['Porteira', 'Empurrei a porteira. Estava escrito puxe. Pelo menos a madeira não discutiu.'],
    ['Poço do Meio', 'O dono do poço encheu minha cuia antes de perguntar pra onde eu ia.'],
    ['Feira do Sol', 'Na feira, o Prestígio comprava um avental. A pedra não tinha comprador.'],
    ['Roda de Viola', 'O violeiro tocou três notas. A quarta eu completei batendo no cabo.'],
    ['Barraca do Ferro', 'O ferreiro não quis ver meu recibo. Pediu pra olhar a parte de baixo da pedra.'],
    ['Encaixe Antigo', 'Ele achou a marca do próprio punção. Disse que aquela peça era um contrapeso.'],
    ['Peso Certo', 'A peça pesava o que precisava. O erro, segundo ele, estava lá em cima.'],
    ['Mapa no Couro', 'Ele desenhou uma caldeira no couro. Fiz um círculo no lugar onde eu estava.'],
    ['Sombra Comprida', 'Atrás da feira, a mata já tinha escurecido. Guardei a viola que ganhei emprestada.']] },
  { nome: 'A máquina acordada', modo: 'Dórico', abre: 'A mata fez silêncio. De dentro dela, saiu um chiado que eu já conhecia.', fecha: 'A caldeira devolve a pedra. A planta da obra estava guardada mais adiante.', est: [
    ['Mata Fechada', 'A entrada tinha uma placa de silêncio. As cigarras não trabalhavam ali.'],
    ['Luz de Inseto', 'Pensei que era uma lanterna. O vaga-lume mudou de ideia e levou a luz.'],
    ['Muro Esquecido', 'A parede tinha três remendos. Em cada um, a caligrafia de um pedreiro.'],
    ['Tubo no Musgo', 'Encostei a mão num cano. Estava quente de um lado e coberto de musgo do outro.'],
    ['Sala das Válvulas', 'A válvula tinha escrito aberto. A outra também. Nenhuma sabia por quê.'],
    ['Vapor no Escuro', 'Quando a pedra escorregou, o cano soprou. O nevoeiro tinha endereço.'],
    ['Roda Dentada', 'A roda dava voltas sem sair do lugar. Conheço pelo menos mais um serviço assim.'],
    ['Turno Sem Fim', 'O relógio bateu seis. Não havia ponteiro pra dizer se era manhã ou tarde.'],
    ['Armário Velho', 'Dentro do armário, um manual sem capa. Na capa, provavelmente, a parte útil.'],
    ['Saída da Mata', 'Uma seta riscava o manual em direção ao mar. Dobrei sem apagar a seta.']] },
  { nome: 'A página que faltava', modo: 'Eólio', abre: 'A chuva chegou junto comigo. Pelo menos trouxe companhia.', fecha: 'Achei a página. A oficina do alto ainda tinha o encaixe que faltava.', est: [
    ['Folha Molhada', 'Uma folha caiu no meu ombro. Deixei lá. O lenço já estava ocupado.'],
    ['Estante de Sal', 'O sal tinha comido as dobradiças. Os nomes na madeira ainda estavam lá.'],
    ['Cais de Corda', 'Alguém amarrou três cordas juntas. Nenhuma delas era grande o suficiente.'],
    ['Bilhete no Prego', 'O bilhete dizia: a plataforma é pra todo mundo. O prego era de outro tamanho.'],
    ['Maré Comprida', 'O mar levou um prego da minha caixa. Deixou um pedaço de madeira no lugar.'],
    ['Porta sem Teto', 'Havia uma porta no barraco sem teto. O sujeito que entrou fechou atrás de si.'],
    ['Caixa de Zinco', 'Encontrei a caixa do primeiro operário. Dentro: um parafuso, uma foto e a página.'],
    ['Projeto de Juntos', 'As assinaturas ocupavam mais espaço que o desenho. Virei a página com cuidado.'],
    ['Linha para Cima', 'Na planta, a pedra descia e a plataforma subia. Tirei a ordem do bolso.'],
    ['Última Chuva', 'Guardei a página no lenço. A subida seguinte cheirava a ferro quente.']] },
  { nome: 'O conserto', modo: 'Frígio', abre: 'O orçamento da última oficina era um punhado de peças. Pus tudo na bancada.', fecha: 'Levei a trava e o desenho. O Encarregado já tinha carimbado a entrega.', est: [
    ['Terra em Brasa', 'O chão esquentou tanto que comecei a economizar passo. Descobri que dava.'],
    ['Templo da Forja', 'O templo tinha um altar de ferro. Usei a bancada do lado, que era mais baixa.'],
    ['Martelo Emprestado', 'O martelo estava bom. A etiqueta dizia devolver. Fiz a primeira martelada.'],
    ['Trava Torta', 'A trava não entrava no encaixe. O desenho era reto. A peça tinha opinião.'],
    ['Medida de Dedo', 'Medi três vezes. Na quarta, usei meu dedo. Era a medida que faltava.'],
    ['Ferro Vermelho', 'O ferro ficou vermelho. Esperei esfriar. O serviço não aprendeu a esperar.'],
    ['Peça que Sobra', 'Sobrou uma arruela. Pela primeira vez, não achei motivo pra inventar um uso.'],
    ['Orçamento', 'A lista tinha oito peças. Consertei com cinco e duas de outro serviço.'],
    ['Carimbo Final', 'O Encarregado deixou um carimbo: entregue. Não havia campo pra consertado.'],
    ['Fenda do Alto', 'A montanha abriu no meio. A estação estava de pé do outro lado, por pouco.']] },
  { nome: 'A última estação', modo: 'Lócrio', abre: 'A última estação estava fora de prumo. Pelo menos agora eu tinha a planta.', fecha: 'A plataforma subiu. Deixei a ordem no banco. O serviço estava feito.', est: [
    ['Pedra no Vazio', 'Joguei um pedrisco pra medir a distância. Ainda estou esperando o barulho.'],
    ['Trilho Partido', 'O trilho acabava no meio do nada. A ferrugem continuava depois dele.'],
    ['Estação Torta', 'O teto pendia pra um lado. A placa de nível pendia pro outro.'],
    ['Parafuso no Ar', 'A arruela que sobrou da forja encaixou aqui. Fiz as pazes com ela.'],
    ['Pino de Retorno', 'O pino da trava estava gasto de tanto mandar a pedra de volta.'],
    ['Última Medida', 'A mão tremia. Apoiei o cotovelo. O encaixe parou de se mexer na minha vista.'],
    ['Dois Cabos', 'Engatei o segundo cabo. O primeiro ficou frouxo, o que me pareceu educado.'],
    ['Papel do Chefe', 'O papel mandava deixar a pedra no alto. A planta mandava abrir a trava.'],
    ['Antes do Cume', 'A pedra não precisava de mim lá em cima. A plataforma lá embaixo, sim.'],
    ['Travamento', 'Soltei o pino. De baixo veio o barulho do primeiro degrau em movimento.']] },
];
const FOGUEIRA = {
  comum: ['O chão continua lá. Cumpre bem o próprio serviço.', 'Caí com a ferramenta na mão. Já é alguma coisa.', 'Vou esperar a poeira assentar. Depois eu vejo o resto.', 'A pedra chegou primeiro. Não vou competir com ela.', 'Revisei o salto. A parte do meio foi bonita.', 'Tirei o pó do lenço. Sobrou um pedaço de montanha.', 'O corpo pediu um minuto. A ordem não veio com relógio.', 'Voltei pelo caminho mais curto. Não recomendo o método.', 'A fogueira ainda estava acesa. Alguém juntou lenha.', 'Deixei uma marca na pedra. Da próxima vez, sei onde não pegar.'],
  espinho: ['O espinho fez o que prometeu. Não gostei do contrato.', 'Na próxima, olho a cor antes de olhar a distância.', 'Um espinho entrou no orçamento. Saiu no joelho.', 'A agarra estava inteira na teoria. A prática pediu outra.'],
  pedra: ['A pedra amarela avisou. Eu estava ocupado pulando.', 'A rocha desmanchou. O cabo do martelo continua firme.', 'Botei fé numa rachadura. A rachadura não precisava da minha fé.', 'A montanha soltou uma peça. Não era a hora prevista.', 'Tentei apertar uma pedra com o dedo. A pedra ganhou.', 'A rachadura ficou maior. Minha pressa não ajudou.'],
  nevoa: ['A caldeira me alcançou. Deve estar em dia com o próprio prazo.', 'O vapor cobriu a agarra. Esperei demais pra escolher outra.', 'Saí da névoa com o lenço úmido e o mesmo serviço.', 'A máquina trabalhou mais rápido que eu. Hoje.', 'Nem toda nuvem vem do céu. Essa vem com barulho.', 'O caminho desapareceu atrás de mim. Sobrou a fogueira.', 'O relógio da caldeira não sabe quanto tempo leva respirar.', 'O vapor passou. A brasa aqui embaixo não apagou.', 'O cano soprou. Eu devia ter ouvido na primeira vez.', 'A névoa fechou a oficina. Amanhã ela abre sem perguntar.'],
};
const RESGATE = ['Ainda tinha uma fruta na bolsa.', 'Um último salto por conta do pomar.', 'A fruta entrou no serviço. Obrigado, vila.', 'Voltei antes de chegar lá embaixo.', 'Usei a reserva. Agora vou de mão firme.'];
// Entidades do garagismo (documento do Kadu). setor: qual setor alcançar, em qualquer fase.
const MACACOS = [
  { id: 'garagista', nome: 'Garagista', lema: 'A Revolta', pede: 'Disponível desde o início', texto: ['Na base da montanha havia uma placa. “Toda tentativa de subida terminará exatamente aqui.”', 'Garagista subiu. Caiu de cara na terra, bem onde a placa tinha previsto.', 'Cuspiu um dente, pegou um pedaço de carvão e acrescentou uma linha.', '“Horário de funcionamento das seis às seis. Aos domingos também.”'] },
  { id: 'faisca', nome: 'Faísca', lema: 'A Criação', setor: 3, pede: 'Alcance o setor 3', texto: ['A cada queda, Faísca desenhava na parede a curva do salto que tinha errado. Um dia, acabou o carvão.', 'Deu uns passos pra trás. Onde os riscos se cruzavam, viu um caminho que nunca tinha tentado.', 'Foi por ali que chegou à cachoeira. Até hoje, quem passa por baixo dela sai com uma orelha preta.'] },
  { id: 'gambiarra', nome: 'Gambiarra', lema: 'A Improvisação', setor: 5, pede: 'Alcance o setor 5', texto: ['Gambiarra chegou à garganta da chuva com dois metros de corda e um buraco de três.', 'Amarrou o mosquetão na ponta do rabo, tomou distância e se lançou. Do outro lado, ouviu alguém perguntar se aquilo era seguro.', '“Na volta eu descubro.”', 'Passou o resto da tarde procurando outro caminho pra descer.'] },
  { id: 'marreta', nome: 'Marreta', lema: 'A Persistência', setor: 7, pede: 'Alcance o setor 7', texto: ['Havia uma agarra que Marreta errava por um dedo. Depois de um mês, já dava pra reconhecer a queda dele pelo som.', 'Certa manhã, o vale ficou quieto. Lá em cima, pendurado por uma mão, Marreta olhava pra ponta dos dedos.', 'Na pedra, de tanto ele raspar a unha, tinha nascido um sulco.'] },
  { id: 'ferrugem', nome: 'Ferrugem', lema: 'A Experiência', cume: 1, pede: 'Chegue ao cume', texto: ['Quando era novo, Ferrugem dava um nó na corda a cada queda. Anos depois, a corda já mal dava a volta no ombro.', 'Um aprendiz perguntou quantas vezes ele tinha caído.', 'Ferrugem apalpou o primeiro nó e sorriu.', '“Aqui eu aprendi que pedra oca canta. Quer ouvir?”'] },
  { id: 'monge', nome: 'Monge', lema: 'A Transcendência', todos: 1, pede: 'Conquiste o cume com os outros cinco', texto: ['Dizem que o Monge foi o primeiro a escalar a montanha. Também dizem que foi ele quem a colocou ali.', 'Ninguém sabe quantas vezes caiu. Ninguém sabe quantas vezes chegou ao topo.', 'Um dia, os outros cinco o encontraram no cume. Garagista perguntou por que ele ainda subia.', 'O Monge sorriu. Deu um passo no vazio.', 'Quando chegaram à base, ele já tinha acendido a fogueira. Havia lugar para seis.'] },
];
const LENCOS = [ // a cor vazia é a da pintura original
  { id: 'origem', nome: 'Lenço de Origem', cor: '', mostra: '#c9282a', preco: 0, tipo: 'Comum', texto: 'Veio com o serviço. Ninguém achou a nota.' },
  { id: 'chuva', nome: 'Lenço de Chuva', cor: '#2f6fc4', preco: 80, tipo: 'Comum', texto: 'Secou no varal da garganta. Quase.', faz: 'A mão não escorrega na pedra molhada.' },
  { id: 'musgo', nome: 'Lenço de Musgo', cor: '#3f8a3a', preco: 80, tipo: 'Comum', texto: 'Passou uma noite no cano morno e não quis mais sair.', faz: 'A pedra amarela aguenta mais tempo.' },
  { id: 'feira', nome: 'Lenço de Feira', cor: '#f07a1e', preco: 100, tipo: 'Comum', texto: 'Comprado por um Prestígio e uma boa conversa.', faz: 'Rende um quarto a mais de Prestígio.' },
  { id: 'cachoeira', nome: 'Lenço da Cachoeira', cor: '#1fa8a4', preco: 160, tipo: 'Raro', texto: 'Tem uma orelha preta desenhada na ponta.', faz: 'Aguenta o vapor e a pedra quente.' },
  { id: 'trovao', nome: 'Lenço do Trovão', cor: '#7a48c8', preco: 180, tipo: 'Raro', texto: 'Anotado como barulho. Usado como pano.', faz: 'O salto mais forte vai mais alto.' },
  { id: 'carvao', nome: 'Lenço de Carvão', cor: '#3a3440', preco: 220, tipo: 'Raro', texto: 'Serve pra limpar a mão e pra sujar a placa.', faz: 'A mão alcança mais longe.' },
  { id: 'alvorada', nome: 'Lenço da Alvorada', cor: '#e85a98', preco: 320, tipo: 'Lendário', texto: 'Ficou no cume até o sol nascer.', faz: 'Um segundo salto por subida: toque no ar, longe das pedras, quando estiver caindo.' },
  { id: 'estacao', nome: 'Lenço da Estação', cor: '#f2b51e', preco: 400, tipo: 'Lendário', texto: 'Era a bandeira da última parada.', faz: 'A névoa acorda mais tarde e sobe mais devagar.' },
];
const FRUTA = { preco: 60, nome: 'Fruta garagista', texto: 'Na queda, devolve uma tentativa ao macaco. Uma por subida.' };
const MEDALHAS = [
  { nome: 'Turno Redondo', texto: 'Fechou o serviço no tempo. O relógio nem reclamou.', premio: 25 },
  { nome: 'Cabo Esticado', texto: 'Chegou antes de a oficina fechar.', premio: 50 },
  { nome: 'Sem Hora Extra', texto: 'A montanha ficou devendo uns minutos.', premio: 100 },
];
if (typeof module !== 'undefined') module.exports = { FASES, FOGUEIRA, RESGATE, MACACOS, LENCOS, MEDALHAS };
