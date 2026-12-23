# Onde paramos

Leia isto antes de mexer. Fale com o Kadu em português, de forma simples e sem termos técnicos.

## Estado
- `main` = site público, versão beta. `etapa-2` = trabalho atual, com duas mudanças a mais que o site: mira em corda com mosquetão (`arco_` em `js/jogo.js`) e pedras móveis sem setas.
- O site só muda quando o Kadu aprovar. Publicar: `git push origin etapa-2:main`. Mudou arquivo do jogo: aumentar o número do cache em `sw.js` (hoje `monkeys-v7`) e manter a lista dele em dia.
- O Kadu testa antes por um link privado. A cópia de lá libera os seis macacos por um `<script>` antes de `js/jogo.js`; isso não entra no repositório.

## Decidido
- Só seis macacos: Garagista, Faísca, Gambiarra, Marreta, Ferrugem, Monge. Nada de boneco articulado nem pintura parada: a base são as poses pintadas que ele manda.
- Música calma o tempo todo; toda queda volta à fogueira; clima calmo, sem monstro de briga.
- Título em placa de madeira e interface com estética garagista (oficina de fundo de quintal). Ele recusou as quatro fontes mostradas; escolher outra parecida com as telas que o GPT gerar e mostrar antes.
- Selo BETA: plaquinha de metal na placa e na imagem do link (WhatsApp).

## Lote 1 de artes (feito, no link de teste)
- As 10 artes de "Agora" chegaram e estão no jogo. Peças em `assets/ui`, com o visual de madeira e papel no fim do CSS de `index.html`; refazer com `ferramentas/lote1/interface.py <pasta das artes>`. As artes originais não estão no repositório (zip do Kadu, `Climbing-Monkeys-Lote-1.zip`).
- Garagista com 18 poses novas: `js/poses.js` e `assets/m/garagista-n.webp`, feitas por `ferramentas/lote1/macaco.py`, que imprime a linha `q`. Fogueira: medita, olha, cutuca, risca a placa e sacode a poeira depois de cair. Escalada: cansado (parado mais de 6 s), por um triz e escorregando (pedra amarela), atingido (espinho), cambalhota (4 em 10 saltos fortes). Topo: sobe na borda e grita.
- A pose de vento está pronta e sem uso, guardada para a fase 5.
- Os outros cinco macacos seguem com os quadros antigos; quando as folhas chegarem, é só acrescentar em `POSES`.
- Fogueira: `medirFogueira` mede o vão entre o recado e a tabuleta, e o macaco encolhe para caber inteiro ali. O Kadu testa dentro do app do Claude, que deixa a tela mais baixa (uns 390 x 743): conferir sempre nesse tamanho.
- Letra: a antiga continua (`--titulo` no CSS). Mostradas quatro opções: A Carter One, B Lemon, C Merienda, D Grandstander. Trocar só depois da escolha dele.

## Esperando o Kadu
Escolher a letra, aprovar o Lote 1 no link de teste e gerar as artes de "Depois" (`ferramentas/pedidos/faz.py`): fases novas, bichos, cenário do acampamento e imagem do link.

## Ideias de jogo (ele adorou todas)
- Um obstáculo por fase: 1 nada novo; 2 roldanas que descem; 3 sol que cansa a mão; 4 jatos de vapor; 5 vento e pedra molhada; 6 martelos em ritmo; 7 tudo misturado e trilhos que desabam.
- Bichos: gavião, caranguejo de ferro, morcegos; máquina do Encarregado nos últimos 100 m, no lugar da névoa.
- Lenços com função: Chuva não escorrega; Musgo faz a amarela durar mais; Feira rende mais Prestígio; Cachoeira aguenta vapor e calor; Trovão carrega mais rápido; Carvão alcança mais longe; Alvorada dá um segundo salto por subida; Estação atrasa a névoa. Mostrar o lenço usado junto do recorde.
- Começar por: lenços, vento na fase 5 e gavião. Poder por macaco fica para depois.

## Animação dos macacos
41 quadros por macaco (`js/quadros.js`, `assets/m/<id>.webp`; `<id>-g.webp` é o macaco em pé da fogueira, arte antiga). Para refazer, em `ferramentas/macacos` (Python com numpy, scipy e opencv):
1. Pôr as folhas originais do Kadu em `folhas/` (`Garagista.png`...; não estão no repositório, pedir o zip a ele).
2. `marcas.py` tem as articulações de cada pose; `limpo.py` tira o fundo, acha o lenço e faz a piscada; `gera.py <Nome>` dobra a pintura entre as poses, com a mão fixa; `pacote.py` grava as folhas e o `quadros.js`.
Intermediário bom: dobrar cada pose no máximo uns 30% na direção da próxima e então trocar.

## Testes
`python3 -m http.server 8123` na raiz e `node testes/partida.js`, `rota.js`, `musica.js`, `equilibrio.js` (este leva 1,5 min; não rodar junto com muitos outros). Nada foi testado ainda num iPhone de verdade.
