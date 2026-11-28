# Auditoria do hero e das partículas — PRISMA

Data: 28/11/2026. Etapa 01 do briefing mais recente. Nenhuma alteração de frontend realizada nesta auditoria. Implementação examinada até o commit `0cafe74`.

## Resultado

O componente que produz a experiência da BrenoWeb foi localizado e confirmado no site em execução. A Prisma reutiliza sua função de mola, mas não o componente completo: distribuição, projeção, rotação, formação inicial, opacidade e escala de interação foram reescritas. Isso explica por que a experiência atual não corresponde à referência.

Também foi confirmado o desequilíbrio da composição: a marca ocupa um canvas pequeno acima do diagnóstico, e o diagnóstico faz o hero ultrapassar a primeira altura de viewport. A correção deve começar pelo efeito original, antes da reorganização visual.

Esta é uma auditoria manual de código e interface, orientada pelas referências da Impeccable. Não é uma execução do detector ou um relatório formal dos comandos critique/audit/polish da engine.

## Fontes verificadas

- Biblioteca, `main`: [`07103a8384e1761e9cb7d2c32bbd1a0bff91ad57`](https://github.com/Breno-401/breno-web-library/tree/07103a8384e1761e9cb7d2c32bbd1a0bff91ad57).
- Site BrenoWeb, `main`: [`d112693cb595ed205339a65a1236790b29406095`](https://github.com/Breno-401/breno-web/tree/d112693cb595ed205339a65a1236790b29406095).
- [`Hero.tsx`](https://github.com/Breno-401/breno-web/blob/d112693cb595ed205339a65a1236790b29406095/src/components/Hero.tsx) monta `ConnectaParticleField` em `presentation="hero"`.
- [`ConnectaParticleLab.tsx`](https://github.com/Breno-401/breno-web/blob/d112693cb595ed205339a65a1236790b29406095/src/components/ConnectaParticleLab.tsx): renderer, formação, scheduler, máscara e interação.
- [`connectaParticleModel.ts`](https://github.com/Breno-401/breno-web/blob/d112693cb595ed205339a65a1236790b29406095/src/components/connectaParticleModel.ts): geometria, projeção, mola, rotação, tamanho e opacidade.
- [`connecta-particle-lab.css`](https://github.com/Breno-401/breno-web/blob/d112693cb595ed205339a65a1236790b29406095/src/styles/connecta-particle-lab.css), `sharedPointerPosition.ts` e documentação do laboratório também examinados.
- Referência pública aberta e inspecionada: [brenoweb.com.br](https://brenoweb.com.br).

O `ConnectaParticleField` não está na árvore da `main` atual da biblioteca central consultada. Está no repositório `breno-web`. A biblioteca possui outro componente chamado `Particles`, da Magic UI, que produz partículas ambientes; não é o efeito de formação da marca. A cópia vendorizada de `PremiumParticleField` em `breno-web` usa tsParticles, mas a documentação e o `Hero.tsx` confirmam que ele deixou de ser o efeito do hero. Não reintroduzir esse efeito antigo por engano.

## Inventário da biblioteca e decisão de reaproveitamento

| Recurso | Localização na biblioteca | Decisão |
| --- | --- | --- |
| Navbar e toggle | `library/composition/navigation/FloatingPillNav.*` | Preservar os já integrados; não redesenvolver. |
| Estado de scroll e acessibilidade | `library/foundations/navigation/useNavigationScrollState.ts`, `accessibility/SkipLink.tsx` | Preservar as dependências atuais. |
| Composição do hero | `library/composition/hero/HeroComposition.*` | Usar a família `split-media`: conteúdo e mídia separados, slots próprios para ações e scroll. |
| Fundo | `library/foundations/backgrounds/BackgroundSurface.*` | Usar `clean`, com tokens dos dois temas; retirar a divisão diagonal atual. |
| Entrada por viewport | `library/animations/reveal/Reveal.*` | Uso pontual na seção de demonstração; não ocultar o hero à espera de animação. |
| Continuidade de seções | `library/foundations/transitions/SectionTransition.*` | `surface-handoff` sutil, se necessário; sem sobrepor ou recortar o diagnóstico. |
| Tipografia | `library/foundations/typography/TypographyComposition.*` | Examinada; modos decorativos não são necessários para esta composição. Preservar Manrope e hierarquia semântica do hero. |
| Layouts | `recipes/landing-without-cards.md` e famílias de composição | Usar alinhamento, escala e ritmo, sem criar um grid de cards para cada conteúdo. |
| Partículas ambientes | `vendor/backgrounds/particles/particles.tsx` | Não usar como substituto da marca. Não oferece máscara de logo nem a mola da referência. |
| Indicador de scroll | Slot `scrollCue` em `HeroComposition` | O slot existe, mas não foi localizado um asset animado específico na `main` consultada. Ver limitação abaixo. |

Foram lidos o componente e CSS completos de HeroComposition, o componente de partículas da Magic UI, BackgroundSurface, SectionTransition, InstitutionalHero e os guias de fundo, tipografia, transições e composição. Navbar, toggle e Reveal já haviam sido examinados na integração anterior.

## Comparação do sistema de partículas

| Aspecto | BrenoWeb original | PRISMA atual | Correção necessária |
| --- | --- | --- | --- |
| Origem da forma | SVG `/favicon.svg`, rasterização a 110px e amostragem do contorno | Triângulos definidos manualmente no modelo | Usar máscara fiel do símbolo fornecido; não aproximar a geometria por outra forma. |
| Distribuição | 1.050 alvos de contorno; seleção determinística dos pixels de borda | 1.200/2.600 alvos de preenchimento por fórmulas próprias | Retomar a origem por máscara; preencher e colorir faces como adaptação explícita exigida pela Prisma. |
| Densidade | 1.050 pontos de marca mais 260/130 estrelas | 2.600 ou 1.200 pontos, sem estrelas | Calibrar densidade pela área projetada e definição das faces; aumentar a contagem isoladamente não resolve a distribuição. |
| Formação inicial | Posições dispersas e `morphPoint` de 0,045 por frame | Pontos já nas posições finais | Reutilizar a formação original, com resultado estático imediato em reduced motion. |
| Projeção | Rotação Y, depois X, profundidade e perspectiva `3.6 / (3.6 + depth)` | Projeção própria com pequena oscilação em Y | Reutilizar `getShapeProjection`; alterar somente enquadramento e origem da máscara. |
| Movimento em repouso | Velocidade de referência 0,0022 rad/frame, yaw refletido em ±60°, pitch inicial −0,18 | Seno de amplitude 0,065 rad, cerca de ±3,7°, e oscilação vertical própria | Restaurar o perfil original e sua inércia. |
| Repulsão | Raio de 150px, força 6,4, retorno 0,038 e amortecimento 0,87 | Mesma função, chamada com coordenadas e velocidades divididas por 0,62 | Remover a transformação que reduz o raio efetivo a cerca de 93px e altera o deslocamento. |
| Swirl | Valor por partícula no intervalo aproximado −0,9…+0,9 | `sin(phase) × 0,5` | Preservar o intervalo e o comportamento originais. |
| Drag | Velocidade angular e inércia vinculadas ao deslocamento do cursor | Não há rotação por arrasto | Reintegrar os handlers originais e seu retorno progressivo. |
| Tamanho | Função da perspectiva, limitada a 0,6…2,6, com multiplicador da apresentação | Base de 2,1/2,5 mais profundidade local | Restaurar a regra original como referência; calibrar tamanho/densidade juntos para a máscara Prisma. |
| Opacidade | Função da perspectiva, boost da máscara e fade de deslocamento | Seno por partícula entre aproximadamente 0,47 e 0,83, multiplicado pelo fade | Retomar a regra original para evitar outra textura e pulsação. |
| Cores | Marca monocromática clara | Quatro cores por índice de faceta | Cores por região são necessárias à Prisma; obtê-las da geometria/máscara fiel, com contraste adequado em cada tema. |
| Área de interação | Canvas cobre o hero inteiro | Canvas de 350×294px no desktop, símbolo ocupando cerca de 80% da largura | Ampliar área e folgas para a dispersão; centralizar o símbolo na coluna direita. |
| Scheduler | Um RAF para duas camadas; pausa com menos de 50% de interseção; buffers inativos de 1×1 | Um RAF; limiar de 1%; buffers continuam alocados | Preservar o ciclo de vida original e adaptar somente o orçamento necessário. |
| Mobile | Marca desativada abaixo de 900px; somente 130 estrelas | Marca ativa com 1.200 pontos | Manter a marca no mobile será uma extensão necessária ao original, com Pointer Events e rolagem vertical preservada. |
| Acessibilidade | Reduced motion estático | SVG estático e pausa explícita | Preservar os ganhos atuais, mas retirar legendas permanentes e integrar a pausa discretamente. |

O original amostra somente o contorno e usa uma marca monocromática. Copiá-lo sem qualquer adaptação também não satisfaria o pedido de faces preenchidas/coloridas e marca interativa no mobile. Essas três adaptações devem ser isoladas; não justificam reescrever a física, a projeção e o renderer por outra interpretação.

## Evidências de execução

No site original, em viewport de 1440×900, o DOM confirmou `shapeCount=1050`, `starCount=260`, máscara `/favicon.svg` e os dois canvases ativos. Em 390×844, confirmou `shapeCount=0`, `starCount=130`, canvas da marca oculto e buffer de 1×1. Arrasto foi exercitado na referência em 1000×900, observando dispersão e rotação da marca. Não foi realizado benchmark de FPS ou teste em dispositivo físico.

Na Prisma, em 1440×900, com scroll no topo:

| Elemento | Medida observada |
| --- | --- |
| Hero | 1.044,75px de altura para uma viewport de 900px |
| Conteúdo textual | topo em 210,56px; altura de 725,61px |
| Canvas da marca | 350×294px; topo em 51px |
| Diagnóstico | 591×666,75px; topo em 330px; final em 996,75px |

O centro do canvas fica muito acima do centro do texto. O diagnóstico ultrapassa o primeiro viewport em cerca de 97px. Em 390×844, o hero atual mede aproximadamente 1.769px e usa 1.200 pontos; não foi observado overflow horizontal nessa medição.

Os recortes de screenshot do browser de auditoria não devem ser interpretados como defeitos adicionais de clipping horizontal do CSS; a geometria acima foi lida diretamente do DOM. A imagem fornecida pelo usuário é referência de direção, não especificação para copiar o texto temporário “Próxima seção após o scroll”. Esse placeholder não deve entrar no produto.

## Prioridades da correção

1. **Partículas:** substituir as partes reinterpretadas pelo componente/modelo de origem, preservando os parâmetros da referência. Produzir os alvos da marca por máscara, com amostragem de faces sem clareiras artificiais. Validar esta etapa antes de mexer na composição.
2. **Hero:** após aprovação, reservar aproximadamente uma viewport útil para texto curto, duas ações, símbolo grande e scroll. Retirar diagnóstico, legenda de interação, textos redundantes e recorte diagonal.
3. **Demonstração:** mover o componente existente para seção independente imediatamente abaixo, com o título e subtítulo do briefing. Preservar os cenários e a distinção entre contribuição e lucro.
4. **Qualidade:** conferir os dois temas em desktop/tablet/mobile, teclado, pausa, reduced motion, retorno da mola e rolagem por toque, sem alegar testes físicos ou FPS não medidos.

## Indicador de scroll: limitação confirmada

Não foi encontrado um asset animado original de scroll na árvore ou na busca da `main` consultada. `HeroComposition` aceita `scrollCue`, mas não fornece o desenho/animação. O site BrenoWeb usa um link com texto e chevron estático; o DOM inspecionado retornou `animation-name: none` no link e em todos os filhos.

O indicador atual da Prisma combina esse chevron com uma animação local. Portanto, ele não deve ser apresentado como asset animado reutilizado integralmente da biblioteca. Se o asset pretendido estiver em outro caminho ou branch, sua origem permanece pendente de identificação. Nenhuma nova alternativa foi implementada nesta auditoria. Isso não impede a próxima etapa de correção das partículas.

## Critérios da próxima etapa

- Física e projeção de origem preservadas, incluindo raio de 150px, mola, inércia e perfil de rotação; sem o fator local 0,62.
- Máscara da marca e cores das faces verificadas visualmente nos dois temas, antes da reorganização do hero.
- Distribuição com definição de contorno e faces, sem novos vazios e sem depender apenas de mais pontos.
- Área de dispersão com margem suficiente; pausa e fallback preservados.
- Mobile tratado como extensão explícita: marca ativa, orçamento adequado, cancelamento de pointer e rolagem vertical funcionando.
- Testes da física e da geometria, build, lint e inspeção visual da etapa. Não usar só testes de contagem de pontos como prova de fidelidade.

## Verificação e limites

O código atual passou em lint, TypeScript, build estático e quatro testes. Esses testes cobrem orçamento/limites, retorno da mola e contas do exemplo; não comprovam equivalência visual ou física completa com a BrenoWeb. A revisão estática anterior dos quatro arquivos também não avaliou essa fidelidade.

Impeccable 4.11.1 e referências de craft, nova composição, auditoria e polish foram consultadas. O launcher havia falhado por engine ausente e restrição de cache; foi seguido o fallback de leitura direta. Não foi executado scanner determinístico ou critique formal nesta etapa.

**Encerramento:** auditoria concluída; frontend preservado. Aguardar aprovação para a Etapa 02 — correção das partículas. Sem push.
