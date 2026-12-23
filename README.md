# Climbing Monkeys

Jogo de escalada para celular, em português, jogado com um polegar. Um macaco, uma montanha de 1.000 m, dez setores. Toda queda volta para a fogueira.

- **Pular:** segure, arraste para mirar e solte.
- **Agarrar:** no ar, toque quando a mão alcançar a pedra.
- **Verde** segura sempre. **Amarela** racha e quebra em 2,6 s, e depois renasce. Algumas se movem, sempre no mesmo ciclo. **Vermelha** derruba.
- **Névoa:** acorda aos 100 m, acelera com a altura e espera enquanto você descansa na pedra dos 500 m. O cronômetro começa no primeiro salto.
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
| `js/config.js` | Parâmetros de ajuste: salto, alcance da mão, tempo da amarela, névoa, tempos, volumes |
| `js/parede.js` | As agarras e frases dos dez setores, e a física do salto |
| `js/arte.js` | Macaco, pedras, parede e cenários, desenhados em código |
| `js/som.js` | Trilha em fá lídio, ambientes e efeitos, sintetizados na hora |
| `js/jogo.js` | Regras, câmera, telas e entrada |
| `assets/fogueira.jpg` | Cena de início e descanso |

## Testes

`node testes/rota.js` confere que a rota verde é possível, que nenhuma área de contato se sobrepõe e que cada amarela economiza um salto. Rode sempre que mexer no salto ou na parede.

`node testes/partida.js` joga no navegador, com o servidor local ligado: regras das três pedras, quedas, subida completa só por verdes e vitória. Precisa do Playwright.

`node testes/equilibrio.js` mede até onde chega quem pensa 1,5 a 5 segundos por salto antes de a névoa alcançar.

O recorde e as preferências ficam só no aparelho de quem joga. Fontes: Titan One, Baloo 2 e Kalam (SIL Open Font License).
