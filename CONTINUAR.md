# Onde paramos

Leia isto antes de mexer. Fale com o Kadu em português, de forma simples e sem termos técnicos.

## Estado
- `main` = site público, versão beta. Em 29/12/2026 o Kadu mandou publicar tudo: `main` ficou igual à `etapa-2` (artes, mira de giz, lenços com vida, corpo vivo e física nova; cache `monkeys-v12`). `etapa-2` = trabalho atual.
- O site só muda quando o Kadu aprovar. Publicar: `git push origin etapa-2:main`. Mudou arquivo do jogo: aumentar o número do cache em `sw.js` (hoje `monkeys-v12`) e manter a lista dele em dia.
- O Kadu testa antes por um link privado. A cópia de lá libera os seis macacos, as sete fases e os nove lenços por um `<script>` antes de `js/jogo.js`; outro, depois dele, põe no alto da tela Fases os atalhos "Ver fim de fase" e "Ver o abraço", que não mexem no progresso. Nada disso entra no repositório: ao atualizar o link, copiar os dois da versão que está lá.

## Decidido
- Só seis macacos: Garagista, Faísca, Gambiarra, Marreta, Ferrugem, Monge. Nada de boneco articulado nem pintura parada: a base são as poses pintadas que ele manda.
- Música calma o tempo todo; toda queda volta à fogueira; clima calmo, sem monstro de briga.
- Título em placa de madeira e interface com estética garagista (oficina de fundo de quintal). Letra: Carter One.
- Mira: o Kadu recusou a corda com mosquetão. Escolheu tracinhos de giz, sem seta na ponta, com a pedra acesa. A força segue o dedo, como um estilingue (`puxar` em `js/jogo.js`): puxou mais, vai mais longe; voltou ao começo, cancela. No teclado, a força ainda sobe com o tempo.
- Selo BETA: plaquinha de metal na placa e na imagem do link (WhatsApp).

## Lote 1 de artes (feito, no link de teste)
- As 10 artes de "Agora" chegaram e estão no jogo. Peças em `assets/ui`, com o visual de madeira e papel no fim do CSS de `index.html`; refazer com `ferramentas/lote1/interface.py <pasta das artes>`. As artes originais não estão no repositório (zip do Kadu, `Climbing-Monkeys-Lote-1.zip`).
- Garagista com 18 poses novas: `js/poses.js` e `assets/m/garagista-n.webp`, feitas por `ferramentas/lote1/macaco.py`, que imprime a linha `q`. Fogueira: medita, olha, cutuca, risca a placa e sacode a poeira depois de cair. Escalada: cansado (parado mais de 6 s), por um triz e escorregando (pedra amarela), atingido (espinho), cambalhota (4 em 10 saltos fortes). Topo: sobe na borda e grita.
- Fogueira: `medirFogueira` mede o vão entre o recado e a tabuleta, e o macaco encolhe para caber inteiro ali. O Kadu testa dentro do app do Claude, que deixa a tela mais baixa (uns 390 x 743): conferir sempre nesse tamanho.
- Letra escolhida pelo Kadu: Carter One (`assets/carter.woff2`, `--titulo` no CSS), nos títulos e botões. Os algarismos vêm da Baloo.

## Lote 2 de artes (feito, no link de teste)
- As 12 artes de "Depois" chegaram e estão no jogo. `ferramentas/lote2/pecas.py <pasta das artes>` recorta tudo: folhas em `assets/p`, posições em `js/pecas.js`, emblemas `assets/ui/l-*.webp`, `assets/acampamento.webp`, ícones e `link.jpg` (imagem do WhatsApp, só vale depois de publicar).
- Obstáculos: `js/perigos.js` (como funcionam), `js/obstaculos.js` (em que pedras; gerado por `testes/obstaculos.js`), tempos e forças em `js/config.js`. Nenhum derruba até a fogueira: soltam a mão e dá para tocar e segurar de novo.
- Por fase: 2 roldanas; 3 pedra quente e gavião; 4 vapor e morcegos; 5 vento, pedra molhada e gavião; 6 martelos e caranguejo; 7 mistura (sem vento e sem caranguejo), trilhos no lugar das amarelas e a máquina do Encarregado a partir dos 900 m, no lugar da névoa.
- O vento muda o salto e a mira do mesmo jeito (`Perigos.vento`).
- Lenços com função (`faz` em `js/roteiro.js`, números em `js/config.js`); o emblema aparece junto do recorde.
- Palpites meus, ainda sem o ok do Kadu: todos os números, a escolha de que bicho fica em qual fase e a máquina só na fase 7 (o pedido da arte dizia "no final de cada fase").

## Lote 3 de artes (feito, no link de teste)
- As 16 artes de "Por último" chegaram: acabaram os pedidos de arte. `ferramentas/lote3/macacos.py <pasta das artes> [prova.jpg]` regrava as folhas `assets/m/<id>-n.webp`, o `assets/m/abraco.webp` e o `js/poses.js`; a prova mostra o ponto de apoio de cada pose e o lenço achado.
- Os seis macacos têm as mesmas 18 poses. As duas manias da fogueira e as duas da comemoração são próprias de cada um; tempos em `DESCANSO_DE` (`js/macacos.js`) e `CHEGANDO2` (`js/jogo.js`).
- Abraço dos seis: no fim da fase 7, 10 s depois de chegar, só quando os seis macacos já foram liberados. Encolhe para caber embaixo do cartão. Todos usam o lenço em uso.
- Na fogueira o Monge agora senta no chão e só levita de vez em quando.

## Lenços com vida (aprovados pelo Kadu)
- Pedido do Kadu: cada lenço com a aparência, a animação, as partículas e um som leve do seu nome, e nada de cor sem relação com o nome.
- `js/lencos.js`: para cada lenço, `cor` (sombra e luz do pano), `tecido` (estampa fixa), `vivo` (o que se mexe dentro do pano), `enfeite` (o que pende ou sai dele), `taxa` e `solta` (partículas). Vale em todas as poses, na oficina e no abraço.
- Origem: remendos em tons de vermelho e fios soltos, sem traço branco (o Kadu recusou). Chuva: pano encharcado pingando, sem desenho claro em cima (recusou). Musgo: melequento, com gosma escorrendo (pedido dele). Feira: pano vinho com as porcas douradas do Prestígio penduradas (bandeirinhas recusadas). Cachoeira: água correndo, sem a orelha preta (recusada; o texto do lenço mudou junto). Trovão: nuvem escura, descargas e faíscas só em azul e branco (raio amarelo desenhado foi recusado). Carvão: rachado em brasa (gostou). Alvorada: do sol à noite estrelada. Estação: bandeira amarela, trenzinho, sineta e vapor.
- Acabamento (pedido dele): nada de forma chapada. Gota, gosma, porca, sineta, folha, fumaça e cintilação são figurinhas com volume, pintadas uma vez (`figura`); as dobras do pano escurecem a estampa e o que se mexe, e o pano ondula. Desenho branco ou claro solto em cima do pano ele não gosta.
- `js/panos.js` diz onde está o lenço em cada quadro; refazer com `ferramentas/lencos/pontos.py [prova.png]` sempre que as folhas dos macacos mudarem.
- Sons em `PANO` (`js/som.js`): um toque curto no salto e o som completo a cada 5 a 10 s (`agitar` em `js/jogo.js`). O modo calmo solta um terço das partículas e abranda os clarões.
- As funções dos lenços não mudaram.

## Corpo vivo (aprovado pelo Kadu, na `etapa-2`)
- Pedido do Kadu: mais movimentos em todos os macacos, animação natural, sem cara de troca de slide, e física boa. A base continua sendo as poses pintadas dele: cada pintura inteira ganhou uma malha invisível e 14 ossos, e dobra; não são peças recortadas.
- `js/corpos.js` (gerado: malha, ossos e pesos de cada pose), `js/corpo.js` (uma mola por osso, desenho em WebGL, troca de pintura no meio do movimento com as duas dobradas no mesmo esqueleto), `js/gestos.js` (o que o corpo faz em cada momento: escalada, fogueira, topo). Sem WebGL, volta sozinho aos quadros prontos de `js/quadros.js`, então eles ficam.
- Para refazer: `ferramentas/corpo/marcas.py` tem as articulações de cada pose; `python3 gera.py [prova.png]` nessa pasta regrava `js/corpos.js` (numpy, scipy, opencv). Refazer sempre que as folhas dos macacos mudarem.
- Física: sobe leve, flutua no alto e cai mais pesado, com velocidade máxima. Perdões: toque um pouco antes, pulo um pouco depois de soltar, e quina da pedra (`quina`, só na horizontal: na vertical agarrava cedo demais).
- Câmera que olha para onde ele vai, tremor e parada curtinha só em pancada forte, poeira e rastro atrás do macaco. "Menos movimento" abranda.
- Tudo se ajusta em `js/config.js`; os números são palpites meus.

## Esperando o Kadu
Lotes 1, 2 e 3, mira nova (giz e força no dedo), lenços com vida, corpo vivo e física nova: aprovados e na `etapa-2`. Falta ele dizer se o jogo engasga no iPhone. Falta também ele dizer se a fase 5 está fácil, difícil ou no ponto. Tudo isso já está no site público; cada publicação nova pede outra aprovação.

## Ideias de jogo (ele adorou todas)
- Um obstáculo por fase: 1 nada novo; 2 roldanas que descem; 3 sol que cansa a mão; 4 jatos de vapor; 5 vento e pedra molhada; 6 martelos em ritmo; 7 tudo misturado e trilhos que desabam.
- Bichos: gavião, caranguejo de ferro, morcegos; máquina do Encarregado nos últimos 100 m, no lugar da névoa.
- Lenços com função: Chuva não escorrega; Musgo faz a amarela durar mais; Feira rende mais Prestígio; Cachoeira aguenta vapor e calor; Trovão pula mais alto (era carregar mais rápido, que perdeu o sentido; aprovado pelo Kadu junto com a mira); Carvão alcança mais longe; Alvorada dá um segundo salto por subida; Estação atrasa a névoa. Mostrar o lenço usado junto do recorde.
- Tudo acima já está no link de teste. Poder por macaco fica para depois.

## Animação dos macacos
41 quadros por macaco (`js/quadros.js`, `assets/m/<id>.webp`; `<id>-g.webp` é o macaco em pé da fogueira, arte antiga). Para refazer, em `ferramentas/macacos` (Python com numpy, scipy e opencv):
1. Pôr as folhas originais do Kadu em `folhas/` (`Garagista.png`...; não estão no repositório, pedir o zip a ele).
2. `marcas.py` tem as articulações de cada pose; `limpo.py` tira o fundo, acha o lenço e faz a piscada; `gera.py <Nome>` dobra a pintura entre as poses, com a mão fixa; `pacote.py` grava as folhas e o `quadros.js`.
Intermediário bom: dobrar cada pose no máximo uns 30% na direção da próxima e então trocar.

## Testes
`python3 -m http.server 8123` na raiz e `node testes/partida.js`, `rota.js`, `musica.js`, `perigos.js`, `lencos.js`, `corpo.js`, `equilibrio.js` (este leva 1,5 min; não rodar junto com muitos outros). Nada foi testado ainda num iPhone de verdade.
