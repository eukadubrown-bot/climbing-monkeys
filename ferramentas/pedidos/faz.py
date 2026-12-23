import json
EST="""ESTILO (igual em todas as artes do jogo)
- Ilustração pintada à mão para jogo de celular, volumes bem marcados, contorno escuro arroxeado (#21142b), luz quente de fim de tarde.
- Estética "garagista": oficina de fundo de quintal no meio da mata, onde nada foi comprado pronto e tudo foi consertado. Madeira reaproveitada com veio e lasca, corda grossa, chapa enferrujada, parafuso que não combina com o outro, latão gasto, letreiro pintado à mão, risco de carvão, etiqueta de papel, remendo de pano vermelho.
- Clima calmo, artesanal e bem-humorado. Nada futurista, nada de metal polido, nada de aparência de aplicativo comum.
- Cores: madeira marrom, creme #fff3d3, vermelho do lenço #c92328, latão #e0a02c, verde musgo e roxo escuro #21142b."""
def fundo(c='#00FF00',n='verde'):return f"- Fundo totalmente transparente (PNG). Se não conseguir, use {n} liso {c}, sem degradê e sem brilho em volta."
G6="- Imagem horizontal de 1536 x 1024, grade invisível de 3 colunas x 2 linhas, um desenho por célula de 512 x 512.\n- Folga de pelo menos 25 px em volta de cada desenho. Nada pode encostar no vizinho nem sair da célula.\n- Sem linhas de grade, sem números, sem texto e sem sombra no chão."
def corpo(nome,arq):return f"""Use as imagens anexadas ({arq}) como referência EXATA do personagem {nome}. Rosto, pelo, roupa, acessórios, cores, proporções e traço devem ser os mesmos. É a continuação daquela folha de poses."""
REG=f"""REGRAS DA IMAGEM
{G6}
{fundo()}
- Mesmo tamanho de personagem nas 6 células: a cabeça tem sempre o mesmo tamanho.
- Corpo inteiro visível, com mãos e pés completos, cinco dedos, sem membros a mais.
- Personagem virado para a direita, lenço vermelho sempre presente.
- O rosto muda de verdade em cada pose, com expressão clara mesmo em tamanho pequeno."""
MAC={
'Garagista':dict(c1='bate o pé com força no chão, punhos fechados, começando a gritar',c2='braços abertos para o céu, cabeça para trás, grito de vitória',g1='cutuca o fogo com um graveto, olhar desafiador',g2='segura um pedaço de carvão e risca uma placa de madeira pequena, sorrindo de canto'),
'Faísca':dict(c1='agachado, riscando o chão com um pedaço de carvão, concentrado, língua de fora',c2='em pé, apontando orgulhoso para baixo, para o desenho que fez, sorriso aberto',g1='desenha no chão com um graveto, curioso',g2='olha para cima com ideia nova, dedo levantado, olhos brilhando'),
'Gambiarra':dict(c1='gira o mosquetão na ponta do rabo, confiante',c2='o mosquetão quase cai, ele segura no susto e disfarça com sorriso sem graça',g1='conserta um mosquetão velho com um arame, concentrado',g2='mostra a peça consertada, com um parafuso sobrando na outra mão, sem entender'),
'Marreta':dict(c1='bate uma mão na outra e levanta uma nuvem de magnésio branco',c2='mostra os dois muques, peito estufado, sorriso enorme',g1='alonga os dedos da mão, sério',g2='levanta uma pedra pesada com uma mão só, tranquilo'),
'Ferrugem':dict(c1='amarra mais um nó na corda do ombro, olhar de quem sabe das coisas',c2='sentado, olhos fechados, respirando fundo, sorriso leve de paz',g1='cochila sentado, cabeça caída para o lado, boca aberta',g2='bate de leve o nó do dedo numa pedra e encosta a orelha para ouvir'),
'Monge':dict(c1='pernas cruzadas, começando a flutuar um palmo acima do chão, mãos em meditação',c2='flutuando mais alto, braços abertos, auréola dourada acesa e brilhando',g1='levita um pouco acima do chão, olhos fechados, sereno',g2='abre um olho só e sorri, como quem sabe um segredo'),
}
def folhas(n):
    m=MAC[n];arq=f"folha de poses do {n}";R=corpo(n,arq);o=[]
    o.append((f"{n}: final de fase",f"{n}.png, a folha de 6 poses que você já fez",f"""{R}

POSES, EM ORDEM (esquerda para a direita, linha de cima e depois a de baixo)
1. Pendurado na borda do topo com as duas mãos na mesma altura, puxando o corpo: cotovelos dobrados, queixo já acima das mãos, cara de esforço. Não desenhe a borda.
2. Tronco já acima da borda, apoiado nos dois braços esticados, uma perna subindo para o lado. Não desenhe a borda.
3. Um joelho e as duas mãos no chão, se levantando, sorriso de alívio.
4. Em pé, relaxado, olhando para o horizonte à direita, orgulhoso.
5. Comemoração, começo: {m['c1']}.
6. Comemoração, auge: {m['c2']}.

{REG}
- Nas poses 3, 4, 5 e 6, os pés (ou o ponto mais baixo) ficam na mesma altura, a uns 40 px do fundo da célula.

{EST}"""))
    o.append((f"{n}: na fogueira",f"{n}.png, a folha de 6 poses",f"""{R}

POSES, EM ORDEM (esquerda para a direita, linha de cima e depois a de baixo)
1. Sentado no chão em posição de meditação de ioga, pernas cruzadas, mãos nos joelhos, coluna reta, olhos fechados, sereno.
2. Exatamente a pose 1, mas de olhos abertos olhando para a direita, para o fogo.
3. Sentado, {m['g1']}.
4. Sentado, {m['g2']}.
5. Em pé, voltando de uma queda: sacode a poeira do corpo com as mãos, pelo bagunçado, cara de "foi por pouco".
6. Se levantando e olhando para cima, para a montanha, decidido, uma mão ajeitando o lenço.

{REG}
- Todas as poses vistas em três quartos, viradas para a direita, onde está o fogo. Não desenhe a fogueira, mas pinte uma luz alaranjada vindo da direita.
- O ponto mais baixo do corpo fica na mesma altura em todas, a uns 40 px do fundo da célula{', menos na levitação' if n=='Monge' else ''}.

{EST}"""))
    o.append((f"{n}: escalada nova",f"{n}.png, a folha de 6 poses",f"""{R}

POSES, EM ORDEM (esquerda para a direita, linha de cima e depois a de baixo)
1. Cansado: pendurado só pela mão DIREITA da imagem, braço esticado para cima, sacudindo a outra mão ao lado do corpo, bufando, gota de suor.
2. Quase caiu: pendurado só pela ponta dos dedos da mão DIREITA da imagem, corpo balançando, pernas abertas, olhos arregalados, dentes cerrados.
3. Atingido: no ar, corpo dobrado para trás por uma pancada, olhos apertados, boca aberta de dor, lenço voando.
4. Vento forte: pendurado com as DUAS mãos na mesma altura, corpo inteiro, pelo e lenço empurrados para a esquerda, olhos semicerrados.
5. Escorregando: pendurado com as DUAS mãos, dedos deslizando, braços muito esticados, olhando assustado para as próprias mãos.
6. Cambalhota: corpo enrolado como uma bola no meio de um mortal, joelhos no peito, sorriso confiante.

{REG}
- Não desenhe pedra, vento nem objeto nenhum. Só o macaco.
- Nas poses 1, 2, 4 e 5 as mãos fechadas ficam perto do topo da célula, como se segurassem uma borda invisível.

{EST}"""))
    return o
TELA="""- Imagem vertical de 1024 x 1536, uma tela de celular inteira, sem moldura de aparelho e sem mão segurando.
- É o desenho final da tela, bonito e legível, com botões grandes para o polegar.
- Não coloque nada importante nos 90 px de cima e nos 70 px de baixo.
- Escreva os textos exatamente como estão na lista acima, em português, com os acentos. Não invente outros textos."""
def tela(t,ref,desc,txt):return (t,ref,f"""Redesenhe esta tela do meu jogo de celular "Climbing Monkeys". A imagem anexada da tela mostra o que existe hoje: mantenha as mesmas funções e a mesma posição geral, mas troque toda a aparência pela estética abaixo.

{desc}

TEXTOS EXATOS
{txt}

LETRAS
- Nada de fonte redonda de computador. Quero letra de letreiro pintado à mão ou entalhada em madeira nos títulos e botões, e uma letra simples e bem legível nos textos menores.

REGRAS DA IMAGEM
{TELA}

{EST}""")
def folha(t,ref,ini,itens,extra='',fd=None,g=G6):
    return (t,ref,f"""{ini}

DESENHOS, EM ORDEM (esquerda para a direita, linha de cima e depois a de baixo)
"""+"\n".join(f"{i+1}. {x}" for i,x in enumerate(itens))+f"""

REGRAS DA IMAGEM
{g}
{fd or fundo('#FF00FF','magenta')}
{extra}

{EST}""")
JOGO="2-escalada (tela de hoje), só para copiar o estilo da pintura"
r1=[("Placa do nome e selo beta","1-fogueira (tela de hoje)",f"""Crie o letreiro do meu jogo de celular "Climbing Monkeys" como uma placa de madeira. A imagem anexada é a tela inicial, para você ver onde ela vai ficar e copiar o estilo da pintura.

DOIS DESENHOS SEPARADOS NA MESMA IMAGEM
1. Em cima, ocupando uns 75% da altura: placa feita de três ou quatro tábuas velhas e tortas, pregadas umas nas outras, pendurada por duas cordas grossas com mosquetões. Nela está escrito, em duas linhas: CLIMBING / MONKEYS. Letras grandes, entalhadas na madeira e pintadas de creme, com tinta gasta. Detalhes: um remendo de lata parafusado, um pouco de musgo num canto e um lenço vermelho amarrado numa das cordas.
2. Embaixo, separado e sem encostar: plaquinha de chapa enferrujada, um pouco torta, com quatro parafusos diferentes, escrito BETA em letras pintadas à mão com estêncil.

REGRAS DA IMAGEM
- Imagem horizontal de 1536 x 1024.
- Escreva só CLIMBING MONKEYS e BETA, sem erro de letra. Precisa dar para ler bem pequeno, na largura de um celular.
- Visto de frente, sem perspectiva.
{fundo('#FF00FF','magenta')}

{EST}"""),
tela("Tela da fogueira","1-fogueira, a placa que você acabou de gerar e Garagista.png","COMO DEVE FICAR\n- Fundo: acampamento garagista numa saliência da montanha, com fogueira acesa, caixote de ferramentas, varal de lenços, montanha e pôr do sol atrás.\n- A placa de madeira do jogo pendurada no alto, com a plaquinha BETA parafusada no canto.\n- O macaco sentado em meditação ao lado do fogo.\n- O recado é um papel amassado pregado com prego. O nome do macaco é uma tabuleta com uma seta de cada lado. O botão principal é uma tábua grossa pintada de vermelho. Os três botões menores são plaquinhas penduradas.",
"- Placa: CLIMBING MONKEYS, BETA\n- Moedas, no canto de cima: 480\n- Recado: Me deram uma pedra, um cabo e uma ordem de serviço.\n- Tabuleta: Garagista, e embaixo, menor: A Revolta\n- Botão grande: Subir, e embaixo, menor: Fase 1: O serviço\n- Botões menores: Fases, Oficina, Ajustes"),
tela("Tela da escalada","2-escalada","COMO DEVE FICAR\n- A parede, as pedras e o macaco continuam como estão. O que muda é só o que fica por cima.\n- Os números do alto ficam numa régua fina de madeira com chapinhas de metal, discreta, para não atrapalhar o jogo.\n- O recado é uma ordem de serviço em papel, presa com fita ou grampo.\n- O botão de pausa é uma chapinha de metal.\n- A corda com mosquetão que sai da mão do macaco é a mira: mantenha.",
"- No alto: 01/10, 0:24,7 e 29 m\n- Recado, título: Pé da Serra\n- Recado, texto: Não lembro de ter aceitado o serviço. Mas a mão já sabe onde pegar."),
tela("Tela das fases","3-fases","COMO DEVE FICAR\n- Um mural de oficina de madeira, com sete ordens de serviço pregadas, uma por fase, em coluna.\n- Cada uma tem um desenho pequeno do seu mundo e lugar para três medalhas, que são arruelas de latão. Fases 1 e 2 abertas, com arruelas ganhas. A 3 é a atual, em destaque. As de 4 a 7 estão trancadas com um cadeado velho.",
"- Título: Fases\n- 1. O serviço\n- 2. A oficina da vila\n- 3. O peso da peça\n- 4. A máquina acordada\n- 5. A página que faltava\n- 6. O conserto\n- 7. A última estação"),
tela("Tela da oficina","4-oficina e Garagista.png","COMO DEVE FICAR\n- A bancada de uma oficina: painel de ferramentas ao fundo, o macaco em cima da bancada, e abaixo dele uma prateleira com os lenços à venda, dobrados ou pendurados em ganchos, um por linha.\n- Cada item tem o desenho do lenço, nome, função e uma etiqueta de papel com o preço. A moeda do jogo é uma arruela sextavada de latão.",
"- Título: Oficina\n- Saldo: 480\n- Fruta garagista, preço 60\n- Lenço de Origem, botão: Usando\n- Lenço de Chuva: Não escorrega em pedra molhada, botão: Usar\n- Lenço de Musgo: A pedra amarela dura mais, preço 80\n- Lenço de Feira: Rende mais Prestígio, preço 100"),
tela("Tela de fim de fase","5-fim-de-fase e Garagista.png","COMO DEVE FICAR\n- O macaco comemora no topo da montanha, com sol nascendo, bandeira vermelha remendada e nuvens embaixo.\n- Por cima, uma ordem de serviço grande em papel, com um carimbo vermelho torto, e três arruelas de latão como medalhas, duas ganhas.\n- O botão principal é a mesma tábua vermelha da tela inicial, e os outros dois são plaquinhas.",
"- Título: Fase 1 concluída\n- Carimbo: FEITO\n- Tempo: 3:51,0\n- Prêmio: +200 de Prestígio\n- Botão grande: Seguir\n- Botões menores: Fogueira, Desafiar amigo"),
folha("Peças soltas da interface","as cinco telas novas que você acabou de gerar","Crie as peças soltas da interface do meu jogo, iguais às das telas anexadas, para eu montar no código. Todas SEM TEXTO nenhum, porque o texto entra depois.",["Botão grande: tábua grossa pintada de vermelho, na horizontal, meio liso para receber texto.","Botão pequeno: plaquinha de madeira pendurada por dois pedaços de corda.","Papel de recado amassado, creme, preso com um prego, na horizontal.","Tabuleta larga de madeira para o nome do macaco, com uma seta de madeira separada de cada lado.","Painel grande de madeira, quase quadrado, com cantos de chapa parafusada e o centro liso.","Conjunto pequeno, separados entre si: arruela sextavada de latão (moeda), arruela apagada, cadeado velho, chapinha de pausa e chapinha de fechar com um X."],"- Vistas de frente, sem perspectiva.\n- Nas peças 1 a 5, os detalhes ficam só nas pontas e nos cantos, com o meio simples, para eu poder esticar.")]
r1+=folhas('Garagista')
A3="Crie uma folha de peças para o meu jogo de escalada. A tela anexada mostra o jogo, só para você copiar o estilo da pintura."
r2=[folha("Pedras das fases novas",JOGO,A3+" São apoios de pedra vistos de frente, saindo da parede, onde o macaco se pendura. A borda de cima é quase reta.",["Pedra larga e molhada, escura e brilhante, com água pingando.","Pedra pequena e molhada, igual à 1, mas com metade da largura.","Pedra larga e seca de sol forte, dourada e rachada, com capim seco.","Apoio de ferro de forja, com chapas rebitadas e a borda alaranjada de quente.","Apoio de trem: pedaço de trilho enferrujado sobre dormente de madeira, preso na rocha.","O mesmo apoio da 5 desabando: trilho torto, dormente partido, parafusos soltos."],"- Cada apoio ocupa uns 420 px de largura, menos o 2."),
folha("Mecanismos",JOGO,A3,["Roldana de ferro presa numa viga curta de madeira, vista de lado, com a corda saindo para baixo.","Plataforma de pedra com musgo pendurada por duas cordas que se juntam num gancho em cima.","Cano de cobre remendado saindo da parede, com a boca virada para a direita e uma válvula vermelha.","Martelo de forja erguido: braço de madeira e cabeça de ferro enorme, com engrenagem na base.","O mesmo martelo abaixado, no momento da batida.","Placa de aviso torta, de madeira, com o desenho de uma mão escorregando, sem texto."]),
folha("Efeitos",JOGO,A3+" São efeitos soltos, sem objetos.",["Jato de vapor começando: curto e fino, saindo da esquerda para a direita.","Jato de vapor no auge: longo, cheio e enrolado.","Vapor se desmanchando em nuvens pequenas.","Rajada de vento pintada em curvas claras, com folhas e um pedacinho de papel, para a direita.","Batida de martelo: estouro de faíscas laranja e poeira.","Respingo de água na pedra, com gotas grandes."],fd="- Fundo preto puro (#000000) em toda a imagem, sem transparência. Vou tirar o preto no código, para o vapor ficar leve."),
folha("Gavião",JOGO,"Crie a folha de animação de um gavião para o meu jogo. Ele é um pássaro da mata, marrom e creme, olhar bravo e um pouco cômico, com uma tira de couro e uma arruela de latão na perna. Sem sangue e sem violência.",["Voando, asas no alto.","Voando, asas na metade, abertas para os lados.","Voando, asas embaixo.","Planando, asas esticadas, olhando para a frente.","Mergulho: asas recolhidas, garras para a frente, bico aberto.","Atrapalhado depois de bater: penas voando, olhos tontos."],"- Visto de lado, voando para a direita, mesmo tamanho nas 6.",fd=fundo()),
folha("Caranguejo de ferro",JOGO,"Crie a folha de animação de um caranguejo feito de sucata: casco de chapa enferrujada, olhos de parafuso, garras de alicate, patas de vergalhão. Rabugento e simpático.",["Andando, passo 1.","Andando, passo 2.","Andando, passo 3.","Andando, passo 4.","Bravo: garras abertas para cima, vapor saindo do casco.","De barriga para cima, patas no ar, soltando uma mola."],"- Visto de frente, mesmo tamanho nas 6, patas na mesma altura nas 5 primeiras.",fd=fundo()),
folha("Morcegos",JOGO,"Crie a folha de animação de um morcego pequeno e redondo, roxo acinzentado, orelhas grandes, olhos amarelos, mais assustado do que assustador.",["Dormindo de cabeça para baixo, enrolado nas asas.","Acordando: um olho aberto.","Voando, asas no alto.","Voando, asas na metade.","Voando, asas embaixo.","Assustado, asas abertas, boca aberta."],"- Nas poses 3 a 6, voando para a direita e do mesmo tamanho.",fd=fundo()),
("Máquina do Encarregado","1-fogueira, só para copiar o estilo da pintura",f"""Crie a máquina perseguidora do meu jogo de escalada. Ela sobe a montanha atrás do macaco no final de cada fase e foi montada por um chefe que só pensa em prazo, o Encarregado. Ele não aparece.

A MÁQUINA
- Caldeira enorme de ferro remendado, vista de frente, larga, com cara sugerida pelas peças: dois faróis amarelos como olhos e a boca da fornalha com fogo dentro.
- De cada lado, um braço mecânico com garra que se agarra na rocha.
- Chaminés tortas, canos, válvulas, um relógio de ponto parado e um carimbo pendurado numa corrente. Ameaçadora, mas meio ridícula. Sem texto.

REGRAS DA IMAGEM
- Imagem horizontal de 1536 x 1024, com a máquina inteira ocupando quase toda a largura.
- Sem cenário, sem fumaça e sem sombra no chão.
{fundo()}

DEPOIS DESSA, gere uma segunda imagem idêntica, mudando só isto: fornalha bem aberta com fogo forte, faróis acesos e garras levantadas.

{EST}"""),
folha("Ícones de função dos lenços","4-oficina, só para copiar o estilo","Crie 8 emblemas para o meu jogo. Cada um é uma chapinha redonda de latão gasto, com um símbolo pintado à mão no centro.",["Chuva: uma gota e uma mão firme na pedra.","Musgo: um raminho de musgo segurando uma rachadura.","Feira: uma arruela de latão com duas menores atrás.","Cachoeira: ondas de água na frente de vapor.","Trovão: um raio.","Carvão: uma mão suja de carvão, dedos esticados.","Alvorada: sol nascendo com uma seta curva para cima.","Estação: um relógio de estação com névoa embaixo."],"- Todas do mesmo tamanho, vistas de frente, legíveis com 40 px na tela.",g="- Imagem horizontal de 1536 x 1024, grade invisível de 4 colunas x 2 linhas, um emblema por célula, centralizado, com folga em volta.\n- Sem linhas, sem números, sem texto e sem sombra."),
("Cenário do acampamento","1-fogueira (tela de hoje)",f"""Pinte o cenário da tela inicial do meu jogo de celular: um acampamento garagista numa saliência da montanha. A imagem anexada é a tela de hoje, para você manter a posição do chão e o clima. Quero só o cenário: sem macaco, sem botões, sem placa e sem texto.

O QUE TEM
- Saliência de pedra larga embaixo, vista de frente, onde o macaco vai sentar.
- À direita, sobre a pedra, uma fogueira APAGADA: só pedras em volta e lenha escura, SEM chama, SEM brasa e SEM fumaça. O fogo entra animado depois.
- Em volta: caixote de ferramentas, varal com lenços coloridos, lampião apagado, cordas, uma roda de ferro encostada e plantas da mata.
- Atrás: vale com névoa, cachoeira, um trilho antigo quebrado e a montanha alta no pôr do sol.

REGRAS DA IMAGEM
- Imagem vertical de 1024 x 1536.
- O centro, entre a metade e os três quartos da altura, fica livre para o macaco.
- O terço de cima fica mais calmo, só céu e montanha, para receber a placa do jogo.
- Os objetos ficam nos lados. Nada importante nos 100 px de cada borda.

{EST}"""),
folha("Chama da fogueira","1-fogueira, só para copiar o estilo do fogo","Crie 6 quadros de uma chama de fogueira pintada à mão, para animação em ciclo: o quadro 6 precisa emendar no 1.",["Chama média, ponta para a esquerda.","Chama subindo, mais alta.","Chama no auge, com duas pontas.","Chama com a ponta para a direita.","Chama baixando, pedaço de fogo se soltando em cima.","Chama baixa e larga."],"- Só a chama, sem lenha e sem pedras.\n- A base da chama fica no mesmo lugar e com a mesma largura nas 6, centralizada, a 40 px do fundo da célula.",fd="- Fundo preto puro (#000000) em toda a imagem, sem transparência."),
("Imagem do link","a placa pronta, com BETA, e as folhas de poses dos seis macacos",f"""Crie a imagem que aparece quando alguém recebe o link do meu jogo "Climbing Monkeys" no WhatsApp. Use a placa e os personagens anexados, sem mudar o desenho deles.

A CENA
- Parede da montanha ao pôr do sol. A placa de madeira CLIMBING MONKEYS no centro, grande, com a plaquinha BETA no canto.
- Os seis macacos pendurados nas bordas da placa e nas cordas, cada um com a sua personalidade.

REGRAS DA IMAGEM
- Imagem horizontal de 1536 x 1024.
- Tudo o que importa fica na faixa central, entre 110 px do topo e 110 px do fundo, porque vou cortar em cima e embaixo.
- Sem outro texto além de CLIMBING MONKEYS e BETA. Precisa funcionar bem pequena.

{EST}"""),
("Ícone do aplicativo","Garagista.png",f"""Crie o ícone do meu jogo para a tela do celular, com o macaco Garagista da imagem anexada, sem mudar o desenho dele.

- Rosto sorrindo de canto e uma mão agarrando a borda de uma tábua de madeira, bem de perto. Lenço vermelho aparecendo. Céu laranja de pôr do sol atrás.
- Imagem quadrada de 1024 x 1024, preenchida até as bordas, sem cantos arredondados, sem moldura e sem texto.
- Nada importante a menos de 100 px da borda. Precisa ser reconhecível bem pequeno.

{EST}""")]
r3=[]
for n in list(MAC)[1:]:r3+=folhas(n)
r3.append(("Abraço dos seis","as folhas de poses dos seis macacos",f"""Use as folhas anexadas como referência EXATA dos seis personagens: Garagista, Faísca, Gambiarra, Marreta, Ferrugem e Monge. Mesmos rostos, roupas, acessórios, cores e proporções.

A CENA
- Os seis juntos num abraço em grupo, em pé, de frente, comemorando o fim da subida. Marreta no meio, levantando os outros do chão. Garagista gritando. Faísca de braços para cima. Gambiarra pendurado pelo rabo no braço do Marreta. Ferrugem com a mão no ombro de alguém. Monge flutuando um pouco acima, sorrindo.

REGRAS DA IMAGEM
- Imagem horizontal de 1536 x 1024, todos inteiros, com folga em volta.
- São exatamente seis macacos. Cada um com duas mãos e dois pés.
- Sem cenário, sem texto e sem sombra no chão.
{fundo()}

{EST}"""))
D=[dict(n='Agora',d='Visual do jogo e Garagista. Gere estas dez, me mande, e eu testo no jogo antes de você fazer o resto.',p=r1),dict(n='Depois',d='Fases novas, bichos, fogueira e a imagem do link.',p=r2),dict(n='Por último',d='Os outros cinco macacos. Só gere depois que as três folhas do Garagista funcionarem no jogo.',p=r3)]
print([len(x['p']) for x in D],max(len(q[2]) for x in D for q in x['p']))
T=[('1-fogueira','Fogueira'),('2-escalada','Escalada'),('3-fases','Fases'),('4-oficina','Oficina'),('5-fim-de-fase','Fim de fase')]
J=json.dumps(D,ensure_ascii=False).replace('<','\\u003c')
open('index.html','w').write('''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Pedidos de arte</title>
<meta name="claude:search" content="Lista de pedidos de arte prontos para copiar e colar num gerador de imagens, para o jogo Climbing Monkeys. Cada pedido diz o que anexar e tem um botão de copiar e uma marca de feito. Visual de oficina de madeira em marrom, creme e vermelho.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Sansita:wght@800&family=Nunito+Sans:wght@400;700&display=swap">
<style>
:root{color-scheme:dark;--m:#4a2b1c;--c:#fff3d3;--v:#c92328;--l:#f0b440;--t:#21142b}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--m);color:var(--c);font:16px/1.5 "Nunito Sans",system-ui,sans-serif;overflow-x:clip}
h1,h2,h3{font-family:Sansita,Georgia,serif;line-height:1.08;margin:0}h1{font-size:clamp(36px,8vw,52px)}h2{font-size:32px}h3{font-size:21px}p{margin:8px 0 0;max-width:62ch}
header{background:linear-gradient(#21142b22,#21142bdd),url(fundo.webp) 50% 38%/cover;padding:clamp(90px,24vw,190px) max(5vw,16px) 26px}
section{padding:34px max(5vw,16px)}section>div,header>div{max-width:900px;margin:auto}
.telas{background:var(--t)}.fila{display:flex;gap:12px;overflow-x:auto;margin-top:16px;padding-bottom:8px}figure{margin:0;flex:0 0 132px}img{width:100%;display:block;border-radius:10px}figcaption{font-size:14px;margin-top:5px}
nav{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px}nav a{color:var(--t);background:var(--l);text-decoration:none;font-weight:700;padding:11px 16px;border-radius:8px}
article{color-scheme:light;background:var(--c);color:var(--t);border-radius:10px;padding:16px;margin-top:14px}article.ok{opacity:.62}article p{margin-top:5px}
.a{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap}button,label{font:700 16px "Nunito Sans",system-ui,sans-serif;min-height:44px;border-radius:8px;padding:9px 18px;cursor:pointer}button{background:var(--v);color:#fff;border:0;flex:1 1 170px}label{display:flex;align-items:center;gap:8px;border:2px solid var(--t);padding:7px 14px}input{width:20px;height:20px;accent-color:var(--v)}
details{margin-top:10px}summary{cursor:pointer;min-height:36px;padding-top:6px;font-weight:700}textarea{width:100%;height:300px;font:14px/1.5 "Nunito Sans",system-ui,sans-serif;color:var(--t);background:#fff;border:2px solid #21142b55;border-radius:8px;padding:12px;resize:vertical}
:focus-visible{outline:3px solid var(--l);outline-offset:2px}
</style></head><body>
<header><div><h1>Pedidos de arte</h1><p>Abra uma conversa nova para cada pedido, anexe o que está indicado, copie e cole. Se a imagem vier errada, peça a correção na mesma conversa.</p><nav><a href="#r0">Agora</a><a href="#r1">Depois</a><a href="#r2">Por último</a></nav></div></header>
<section class="telas"><div><h2>Telas de hoje</h2><p>Os pedidos citam estas imagens pelo nome. Mandei as cinco na conversa, para você salvar.</p><div class="fila">'''+''.join(f'<figure><img src="telas/{a}.jpg" alt="Tela {b}"><figcaption>{a}</figcaption></figure>' for a,b in T)+'''</div></div></section>
<main id="m"></main>
<script>{
const D='''+J+''',m=document.querySelector('#m');let feito={};try{feito=JSON.parse(localStorage.pedidos||'{}')}catch(e){}
m.innerHTML=D.map((r,i)=>`<section id="r${i}"><div><h2>${r.n}</h2><p>${r.d}</p>${r.p.map((q,k)=>`<article data-k="${q[0]}" class="${feito[q[0]]?'ok':''}"><h3>${q[0]}</h3><p><b>Anexe:</b> ${q[1]}</p><div class="a"><button id="b${i}-${k}">Copiar pedido</button><label><input type="checkbox" id="c${i}-${k}" ${feito[q[0]]?'checked':''}>Feito</label></div><details><summary>Ver o texto</summary><textarea readonly id="t${i}-${k}" aria-label="Texto do pedido"></textarea></details></article>`).join('')}</div></section>`).join('');
D.forEach((r,i)=>r.p.forEach((q,k)=>{const $=s=>document.getElementById(s+i+'-'+k),b=$('b'),t=$('t');t.value=q[2];
b.onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(q[2])}catch(e){t.closest('details').open=true;t.focus();t.select();try{ok=document.execCommand('copy')}catch(e){ok=false}}b.textContent=ok?'Copiado':'Segure o texto e copie';setTimeout(()=>b.textContent='Copiar pedido',2200)};
$('c').onchange=e=>{feito[q[0]]=e.target.checked;b.closest('article').classList.toggle('ok',e.target.checked);try{localStorage.pedidos=JSON.stringify(feito)}catch(e){}}}));
}</script></body></html>''')
