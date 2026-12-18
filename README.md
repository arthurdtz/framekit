# Framekit

> Data: 2026-12-18 · Tipo: guia · Status: vigente

**Resumo:** Planeje redes sociais e produza posts, carrosséis e vídeos com IA. O Framekit orienta Codex, Claude Code, Gemini CLI e outros assistentes do briefing até a revisão das peças.

## Comece aqui

**[Abrir o guia interativo do Framekit](https://arthurdtz.github.io/framekit/guia.html)**

Escolha a IA e a etapa de trabalho. O guia gera um pedido para copiar no navegador. Cole na IA e continue na mesma conversa ou forneça a versão atual do planejamento.

## Começando uma marca ou rede social

1. **Briefing com a IA.** Apresente o perfil, público, oferta, objetivo e tom de voz. Envie logos, manual, referências e materiais autorizados. Revise o resumo e confirme o que está correto.
2. **Sistema visual do feed.** Defina como aplicar logo, cores, fontes, margens, fotos e grafismos em posts, carrosséis, capas e vídeos.
3. **Calendário com textos prontos.** Combine período, frequência e formatos. A IA entrega as datas com um roteiro completo por publicação, incluindo legenda e chamada para ação.
4. **Revisão livre.** Edite qualquer roteiro ou peça mudanças por ID. Por exemplo, “Mova P02 para sexta, reescreva a abertura de P04 e mantenha os outros textos”. Confira as versões atualizadas.
5. **Produção.** Aprove o briefing, o sistema visual, o calendário e todos os roteiros do período. Peça as peças que quer produzir. Agendamento e publicação dependem de autorização separada.

[Consultar o fluxo completo](.agents/skills/framekit/references/marca.md) · [Abrir o modelo editável](04-projetos/_modelo/marca.md)

Guarde o planejamento e os materiais em uma pasta privada por perfil. O guia monta o pedido no navegador. A conversa e as revisões acontecem na IA escolhida.

## Usar com sua IA

[Explorar o catálogo](https://arthurdtz.github.io/framekit/catalogo.html) · [Assistir à demonstração](https://arthurdtz.github.io/framekit/exemplos/motion/)

Para editar com um agente local, [baixe o projeto completo](https://github.com/arthurdtz/framekit/archive/refs/heads/main.zip), extraia o ZIP e abra a pasta no aplicativo.

| Ambiente | Como começar na pasta extraída |
|---|---|
| Codex | Abra a raiz e digite `$framekit` seguido do pedido. |
| Claude Code | Abra a raiz e digite `/framekit` seguido do pedido. |
| Gemini CLI | Abra a raiz e peça “Use o Framekit para…” com a tarefa. |
| Outro agente com arquivos | Peça a leitura de `AGENTS.md` e `.agents/skills/framekit/SKILL.md` antes da tarefa. |
| Chat sem acesso local | Selecione **Outro chat** no guia e cole o pedido gerado com as instruções do modo. |

Para editar de fato, o agente precisa ler as mídias, executar ferramentas e salvar os arquivos. Sem esses recursos, use o chat para briefing, sistema visual, calendário, roteiros e orientações de montagem.

## Vídeo avulso sem marca ou perfil

A [skill](.agents/skills/framekit/SKILL.md) usa as ferramentas e os exemplos deste repositório.

| Modo | Pedido de exemplo |
|---|---|
| [Motion narrado](.agents/skills/framekit/references/motion.md) | `$framekit Transforme esta narração em um Reel de 25 s. Use recortes de papel e conecte as cenas pela câmera.` |
| [Demonstração de interface](.agents/skills/framekit/references/interface.md) | `$framekit Edite esta gravação de tela. Destaque o clique, segure o resultado e aproxime o próximo campo.` |
| [Montagem musical](.agents/skills/framekit/references/musical.md) | `$framekit Monte os takes do evento na batida desta música. Preserve a fala de abertura e deixe a reação para a virada.` |

Abra o [catálogo visual](catalogo.html) localmente para comparar curvas, explorar os objetos e acessar a [demonstração de motion](exemplos/motion/index.html). A prévia é silenciosa e tem controle de tempo.

## Ferramentas

Os guias e exemplos HTML funcionam sem instalação. Para os scripts, instale uv e FFmpeg com FFprobe. Execute os comandos na raiz. O uv usa Python 3.11 por padrão.

```sh
uv sync --locked
uv run scripts/video/curvas.py tabela
```

Copie o [modelo de produção](04-projetos/_modelo/README.md) para uma pasta em `04-projetos/`. O Git ignora os trabalhos locais. Os comandos abaixo usam arquivos de exemplo que você substitui pelos seus. Ajuste o fps à sequência.

```sh
uv run scripts/video/make_captions.py voz.wav legendas.json --idioma pt
uv run --extra cpu scripts/som/batida.py trilha.mp3 --fps 30 --json grade.batidas.json
uv run --extra cpu scripts/som/batida.py trilha.mp3 --fps 30 --video final.mp4
uv run scripts/video/detectar_saltos.py final.mp4
```

A transcrição e a detecção de batidas podem baixar modelos no primeiro uso. Para efeitos, use arquivos licenciados. Aponte `ESTUDIO_SFX` para a biblioteca local. Consulte [curvas](.agents/skills/framekit/references/curvas.md) para ajustar aceleração e duração.

O Framekit adapta ferramentas do [modelo original](LICENSE). Preserve os créditos e confira as licenças de fontes e outros recursos antes de redistribuir.
