# Climbing Monkeys

Jogo de escalada para celular, em português, jogado com um polegar. Um macaco, uma pedra e uma ordem de serviço: sete fases de 1.000 m, dez estágios cada, contando uma versão garagista do mito de Sísifo. Toda queda volta para a fogueira.

- **Pular:** segure, puxe o dedo para trás e solte, como um estilingue. Puxou para a esquerda, salta para a direita.
- **Agarrar:** no ar, toque quando o macaco passar pela pedra.
- **Verde** segura sempre. **Amarela** racha e quebra em 2,6 s, e depois renasce. Algumas se movem, sempre no mesmo ciclo. **Vermelha** derruba.
- **Névoa:** acorda aos 100 m de cada fase, acelera com a altura e espera na pedra dos 500 m. O cronômetro começa no primeiro salto.
- **Prestígio:** 10 a cada 100 m, 150 na primeira conclusão de uma fase, 25/50/100 por medalha de tempo. Compra lenços e a fruta (uma vida extra por subida). Nada muda o salto.
- **Macacos:** Garagista desde o início; Faísca no setor 3, Gambiarra no 5, Marreta no 7, Ferrugem no cume, Monge no cume com os outros cinco.
- **Subida completa:** as sete fases seguidas. Caiu, recomeça a fase atual e o relógio continua.
- No computador: espaço segura e solta, setas miram, Esc pausa.

## Rodar

Não há etapa de build. Sirva a pasta e abra no navegador:

```bash
python3 -m http.server 8123
```

Depois abra `http://localhost:8123`. No GitHub Pages, publique a pasta raiz da branch `main`.

## Arquivos

| Arquivo | O que tem |
|---|---|
| `js/config.js` | Parâmetros de ajuste: salto, alcance da mão, tempo da amarela, névoa, medalhas, volumes |
| `js/roteiro.js` | Todos os textos: fases, estágios, frases, macacos, lenços, preços |
| `js/parede.js` | A parede da fase 1, feita à mão, e a física do salto |
| `js/rotas.js` | As paredes das fases 2 a 7, geradas por `testes/gerar.js` |
| `js/arte.js`, `js/pintura.js` | Paisagens, parede, pedras e o lugar de cada pintura nos arquivos |
| `js/macacos.js` | Os seis macacos: quadros da pintura inteira e a cor do lenço |
| `js/corpo.js`, `js/gestos.js` | O corpo que se dobra (ossos e molas) e os movimentos de cada momento |
| `js/corpos.js` | Malha e ossos de cada pose, gerados por `ferramentas/corpo/gera.py` |
| `js/som.js` | Um modo grego por fase (fá lídio, jônio, mixolídio, dórico, eólio, frígio, lócrio), ambientes e efeitos, sintetizados na hora |
| `js/jogo.js` | Regras, câmera, telas e entrada |
| `sw.js` | Cópia para jogar sem internet. Ao mudar arquivos de `assets`, atualize a lista e o número da versão |

## Testes

| Comando | O que confere |
|---|---|
| `node testes/rota.js [fase]` | Rota sempre possível, nenhuma área de contato sobreposta, cada atalho economiza um salto. Rode ao mexer no salto ou nas paredes |
| `node testes/musica.js` | Toda nota pertence ao modo da fase |
| `node testes/partida.js` | Joga no navegador: regras, quedas, fruta, compras, código de cópia, desafio, fase completa |
| `node testes/corpo.js` | Movimento contínuo, sem saltos entre poses, perdões do controle e física da queda |
| `node testes/equilibrio.js [url] [fase]` | Até onde chega quem pensa 0,35 a 5 segundos por salto antes de a névoa alcançar |

Os três últimos precisam do Playwright e do servidor local ligado.

O progresso fica só no aparelho de quem joga; em Ajustes há um código para guardar ou levar para outro. As pinturas de `assets` foram montadas a partir das artes do Kadu. Fontes: Titan One, Baloo 2 e Kalam (SIL Open Font License).
