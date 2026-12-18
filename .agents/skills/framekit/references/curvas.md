# Curvas de movimento

> Data: 2026-12-18 · Tipo: guia · Status: vigente

**Resumo:** Escolha a curva pela função do gesto e confira o deslocamento por quadro.

## Como ler o gráfico

O Editor mostra dois gráficos. O de **valor** (onde o objeto está) engana: quase toda curva em S parece igual. O que mostra a qualidade do movimento é o de **velocidade**.

1. **Liso = um morro só, sem quina.** A velocidade sai de 0, sobe, desce e volta a 0 sem degrau. Quina ou degrau no gráfico vira tranco na tela.
2. **Altura do morro = pico de velocidade** (em vezes a velocidade média). Easy Ease do AE: 1,5x, mole e sem caráter. Pico: 6,2x, rápido no meio e macio nas pontas. Acima de ~7x o miolo do trajeto cabe em 2 ou 3 quadros e o olho vê o objeto **pular**, não andar.
3. **Onde fica o pico** diz o caráter: no meio (Pico, Pico suave) é deslocamento; no começo (Freio longo, 20%) é chegada que assenta; no fim (Arranque tardio, 85%) é saída arremessada.
4. **Influência** (After Effects) é o quanto a alça puxa: 33% (o F9 padrão) dá morro baixo e largo; 70% a 85% dá o morro do estúdio. Velocidade 0 nas pontas, sempre, salvo quando o movimento continua noutra chave.

## Por que nossos movimentos davam tranco

Medido em 2026-12-06 com `uv run scripts/video/curvas.py tabela` e um teste lado a lado:

| Causa | Número |
|---|---|
| Curva com pico alto demais. `cubic-bezier(.86, 0, .07, 1)` (câmera e troca de cena) tem pico de **9,6x**; a curva antiga de referência `(.9, .2, .1, .9)` tem **8,5x** | 900 px em 0,6 s a 30 qps: **343 px num único quadro** (38% do caminho). Com Pico suave: ~170 px |
| Pouco tempo para o caminho. Entradas de 0,5–0,6 s atravessando meia tela | o salto por quadro passa do limite mesmo com a curva certa |
| Parada no meio de um movimento longo. Duas animações em sequência, cada uma com velocidade 0 na ponta | o objeto freia, para um quadro e arranca de novo (degrau no gráfico) |
| Curva diferente em cada propriedade do mesmo objeto (x com uma, escala com outra) | o objeto "deforma" o caminho e parece tremer |

## As curvas do estúdio

Forma = % do caminho feito a 10/25/50/75/90% do tempo. AE = influência de saída / de entrada, com velocidade 0.

| Nome no código | Curva | Forma | Pico | AE | Use em |
|---|---|---|---|---|---|
| `pico` (**padrão**) | `cubic-bezier(.825, 0, .15, 1)` | 1/5/56/96/99 | 6,2x a 49% | 82,5% / 85% | deslocamento curto e médio (até ~40% da tela), subida de texto, troca de posição, morph de UI |
| `picoSuave` | `cubic-bezier(.695, 0, .29, 1)` | 1/6/52/94/99 | 3,4x a 49% | 69,5% / 71% | câmera, zoom, objeto grande, viagem longa (mais de ~40% da tela), qualquer coisa que precise "fluir" |
| `freio` | `cubic-bezier(.35, 0, 0, 1)` | 4/48/87/97/100 | 4,1x a 20% | 35% / 100% | entrada que chega e assenta devagar (texto, card, imagem entrando na tela) |
| `arranque` | `cubic-bezier(1, 0, .75, 1)` | 0/2/13/43/91 | 4,0x a 85% | 100% / 25% | saída: o elemento é "jogado fora" e o corte acontece perto do pico |
| `geo` | `cubic-bezier(.37, 0, .33, .98)` | 3/21/70/94/99 | 2,2x a 34% | 37% / 67% | deriva, fundo, parallax, interface que se ajeita, contador; nunca dá tranco |

Clássicas guardadas para comparação (`easy`, `suave`, `entra`, `sai`, `estalo`, `passaVolta`): só quando a cena pedir. `passaVolta` (passa ~10% do alvo) só em elemento pequeno, e a mola de regras.md continua sendo o "pop" de card, botão, balão e selo.

### Várias chaves (movimento longo)

Em `CURVAS.multi`, duração de referência entre parênteses (a função se estica para qualquer duração):

| Preset | Desenho | Use em |
|---|---|---|
| `avancaRespira` (6 s) | vai a 55% e **passa pela chave do meio a 12,5 %/s sem parar**, depois assenta | câmera que mostra duas coisas numa viagem só |
| `freiaDeriva` (5 s) | freia até 80% em 2,2 s e segue derivando a 8 %/s até parar no fim | chegada de câmera que continua viva (substitui "chega e congela") |
| `seguraNoMeio` (6 s) | vai a 50%, segura 1 s parado, termina | dois tempos de propósito (ex.: mostrar e depois revelar) |
| `doisPicos` (7 s) / `tresPicos` (10 s) | passos com parada real em cada chave (influência 85% / 82,5%) | contagem, etapas, lista que avança item a item |

**Regra das chaves do meio:** se o movimento não deve parar, a chave do meio tem a **mesma velocidade de entrada e de saída, diferente de 0** ("Contínua" no Editor; no AE, "Continuous Bezier"). Velocidade 0 numa chave do meio é parada; só use quando a parada é a intenção.

## Regra do salto por quadro

O maior deslocamento de um quadro para o seguinte fica abaixo de:

- **6% da largura do quadro** sem desfoque de movimento (65 px num Reel de 1080);
- **15% da largura** com desfoque de movimento ligado (160 px num Reel de 1080).

Confira antes de animar:

```bash
uv run scripts/video/curvas.py checar pico --dist 900 --dur 0.8 --desfoque
```

Se der TRANCO, nesta ordem: troque `pico` por `picoSuave`, aumente a duração, ligue o desfoque, encurte o caminho. Referência: 900 px com desfoque pede ~1,0 s em `pico` e ~0,6 s em `picoSuave`; 300 px sem desfoque pede ~0,9 s em `pico`.

Ver as curvas e comparar no olho:

```bash
uv run scripts/video/curvas.py grafico pico picoSuave freio arranque geo --saida curvas.png
uv run scripts/video/curvas.py teste --saida teste.mp4 --curvas antiga_86 pico picoSuave
```

## Regras de uso

1. **Uma curva por objeto e por movimento.** x, y, escala e rotação do mesmo objeto no mesmo movimento usam a mesma curva e a mesma duração. Defasagem (ex.: y começa 0,1 s depois) só de propósito.
2. **Nunca duas animações na mesma propriedade ao mesmo tempo.** Movimento longo com etapas = uma animação de várias chaves (`CURVAS.multi` ou `CURVAS.chaves`), não animações coladas.
3. **Câmera não para seco.** Chegada com `picoSuave` ou `freiaDeriva`, e a deriva contínua de regras.md por cima, numa camada própria.
4. **Entrada freia, saída acelera.** Entrar já andando e assentar (`freio` ou `pico`); sair acelerando (`arranque`) e cortar perto do pico.
5. **Desfoque de movimento ligado** em todo vídeo com deslocamento rápido (`data-motion-blur-shutter` de regras.md).
6. **Nada de F9 cru no After Effects.** O F9 dá influência de 33%; ajuste as chaves para a influência da tabela (Cmd+Shift+K, "Velocidade da chave").
7. **Conferir no render, não no código:** rode `detectar_saltos.py` e olhe a folha de quadros no trecho mais rápido; o espaçamento entre posições deve crescer e diminuir aos poucos.

## Como aplicar em cada motor

- **HyperFrames / HTML com GSAP:** copie `scripts/video/curvas.js` para a pasta do projeto, `<script src="curvas.js"></script>` e `ease: CURVAS.pico` (a função entra direto no `ease` do GSAP, sem CustomEase). Para várias chaves: `ease: CURVAS.multi.freiaDeriva`, ou `CURVAS.chaves(D, K)` com as chaves copiadas do Editor.
- **Remotion:** `Easing.bezier(.825, 0, .15, 1)` ou importe `curvas.js` e passe `easing: CURVAS.pico` no `interpolate`.
- **CSS:** `CURVAS.css.pico` dá a string `cubic-bezier(...)`.
- **After Effects:** chaves com velocidade 0 e as influências da tabela (`CURVAS.ae.pico` = saída 82,5%, entrada 85%). Para movimento contínuo, chave do meio em "Continuous Bezier" com a velocidade do preset.
- **EffectCraft:** mesmo modelo do After Effects (velocidade e influência por chave); quando o comando só aceitar easing por nome, use a curva bézier da tabela.
- **Python (gerador próprio):** `from curvas import bezier, PONTOS` em `scripts/video/curvas.py`.
