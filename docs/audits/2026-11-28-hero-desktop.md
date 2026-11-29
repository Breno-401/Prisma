# Hero — adaptação para monitores maiores

Data: 28/11/2026. Base: c25fdfa. Skill Impeccable, fluxo adapt.

## Mudança

`src/components/hero-desktop.css` é importado somente pelo hero. A adaptação exige largura mínima de 1536 px, altura mínima de 760 px e proporção mínima de 3/2. Fora dessa condição, a cascata aprovada permanece intacta.

O container usa 88% da largura, limitado a 2048 px. `max-width: none` remove o limite da utility `container` do Tailwind apenas neste hero; `--content` global não foi alterado. Tipografia, CTAs e palco usam clamp/min combinando largura e altura. A headline tem medida máxima de 9em, preservando a composição em três linhas em português. O hero usa min-height 100svh/100dvh, com padding fluido para navbar e indicador. O grid original posiciona o indicador na base.

O canvas cresce com o palco existente. Enquadramento 1.18, renderPadding 90, quantidade, física, animação inicial, rotação, dispersão, reconstrução e cursor permanecem no código original. Nenhuma transformação de escala ou zoom foi adicionada. Nenhuma cópia, destino comercial, outra seção ou arquivo da plataforma foi alterado.

## Evidência

Chrome real via Playwright headless, CSS viewport/DPR1, visualViewport.scale=1. Comparação antes/depois nos temas claro e escuro:

| Viewport | Container antes → depois | Headline | Palco (altura) | Hero (altura) |
| --- | --- | --- | --- | --- |
| 1366 × 768 | 1248 → 1248 | 65.6 → 65.6 | 460 → 460 | 766 → 766 |
| 1440 × 900 | 1248 → 1248 | 68 → 68 | 460 → 460 | 775 → 775 |
| 1536 × 864 | 1248 → 1352 | 68 → 69.1 | 460 → 536 | 775 → 864 |
| 1600 × 900 | 1248 → 1408 | 68 → 72 | 460 → 558 | 775 → 900 |
| 1920 × 1080 | 1248 → 1690 | 68 → 86.4 | 460 → 670 | 775 → 1080 |
| 2560 × 1440 | 1248 → 2048 | 68 → 96 | 460 → 893 | 775 → 1440 |

Adicionais: 1920 × 947 (área útil menor), 1920 × 720 (desktop baixo preservado), 2560 × 900 (ultrawide baixo), 1024 × 1366 e 768 × 1024 (tablet), 390 × 844 (mobile). Total de 24 combinações, sem overflow horizontal. As dimensões do hero, texto, palco, canvas, indicador e seção seguinte são idênticas às anteriores nos contextos preservados. Navbar e destinos dos CTAs são idênticos em toda a matriz.

Nos desktops adaptados, a próxima seção começa no final da viewport. O indicador permanece dentro dos últimos 110 px; conteúdo está abaixo da navbar e acima do indicador. O retângulo do canvas tem os 180 px adicionais nas duas dimensões e permanece dentro da largura da viewport e da altura do hero.

Interações exercitadas: cursor, arraste, reconstrução, resize sem descompasso do backing buffer, tema, movimento reduzido e clique do indicador (destino com compensação de 88 px). 1320 partículas renderizadas, fallback estático invisível no modo animado. Testes existentes verificam inicialização lenta sem flash e as propriedades da física original.

Verificações: 64 testes, ESLint, TypeScript e build de produção aprovados. Detector Impeccable sem apontamentos. Capturas e métricas no relatório `comparacao-hero.html` entregue com a tarefa. Animações não são sincronizadas entre screenshots; preservação de layout foi comparada por medidas, não por igualdade de pixels. Dispositivos físicos, Firefox e Safari não foram testados.

Sem push ou publicação. Arquivos locais pré-existentes next-env.d.ts e .idea excluídos do commit.
