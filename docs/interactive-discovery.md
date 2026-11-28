# Descoberta econômica — UX e movimento

Branch: `breno-lapidacao`, worktree isolada. Base desta rodada: `160c1af`. Sem push, merge ou rebase.

## Alterações

- `4d56527`: comparador com seleção nativa de regime sempre visível, hipótese de crédito explícita, conclusão junto aos controles, indicação de menor custo e barras proporcionais. Radios funcionam com Tab/setas; elegibilidade fica desabilitada e desmarcada no Simples. Chaves dos cards preservadas e nenhum cálculo modificado.
- `9a847bc`: custo e preço editáveis permanentemente no laboratório, taxas secundárias expansíveis. Diagnóstico de preço/compra/desconto aberto na seção, com realce dos resultados e tipografia adaptada à tela estreita.
- `8523ae5`: instrução nas etapas do XML, linguagem cotidiana para a sobra por venda, estado do monitor e três recursos essenciais de cada proposta de plano à vista.
- `1b9b774`: entradas por família de conteúdo, observer com viewport real, sequenciamento por irmãos e delay limitado. Barras respeitam a proporção calculada. Feedback de atualização mantém números em opacidade integral; entrada de seção e mudança de resultado usam receitas diferentes.

As entradas anteriores começavam 32 px antes da viewport, com limiar de 1%, opacidade .72 e algumas distâncias de zero; isso reduzia sua percepção. Agora o limiar é 12%, com margem inferior de -24 px, opacidade inicial .18, 12–26 px e 560–680 ms. Mobile limita deslocamento e duração. `fill: backwards` mantém os irmãos no primeiro frame durante o stagger, sem deixar estilos finais presos. Painéis com filhos animados não recebem uma segunda queda de opacidade no ancestral.

## Reaproveitamento e proveniência

Mantidos HeroComposition, BackgroundSurface, CTAComposition, FloatingPillNav, ProcessSequence, FAQ, SectionTransition e motores já integrados da BrenoWeb. O controller existente da landing foi refinado com os mesmos contratos de Reveal/RevealGroup. Não houve substituição da identidade ou adição de biblioteca.

A árvore de `Breno-401/breno-web-library` foi consultada. Não foi encontrado segmented control pronto; isso foi informado antes da adaptação do grupo de seleção já utilizado no XML, com radios nativos para comportamento de teclado. O NumberTicker foi examinado e não foi integrado: reiniciar valores em zero e usar formatação simples não atende ao resultado monetário imediato e localizado. O feedback preserva o valor final em todos os frames.

Referências visitadas visualmente nesta rodada: Stripe Tax, Linear, Ramp, Mercury, Apple e Vercel. Observados hierarquia financeira, controles aparentes, narrativa de produto, superfícies e sequenciamento na rolagem. Nenhuma interface, afirmação comercial ou asset foi copiado.

## Inspeção e segunda rodada

Capturas antes/depois foram produzidas na conversa pelo navegador, incluindo o comparador original, a nova seleção, o diagnóstico, timeline, planos e mobile. Percurso manual nas seções públicas, nos temas claro/escuro, em desktop de 1280 px e prévia estreita existente de 319 px. Conferidos radios com setas, checkbox, entradas numéricas, avisos, modos de diagnóstico, slider de desconto, monitor, FAQ com Enter, navegação e CTA final para `#analise`. Inglês/espanhol foram selecionados e a interface restaurada para português. Não foi observado transbordamento horizontal da página nas larguras verificadas.

Resultados conferidos: A/B 1000/1050 e economia 50 sem créditos; A/B 970/930 e economia 40 com a hipótese híbrida. Barras observadas em 970/1050 e 930/1050. Custo 86 atualiza mínimo/alvo para 93,48/138,71 e sobra para 33,51; entrada vazia mantém o aviso e os controles. Compra alternativa 72 mostra 8,00 a mais por venda; desconto de 11% mostra 115,61. Monitor alterna custo/alvo 80/129,03 e 86/138,71.

Na segunda rodada, a conclusão passou para perto dos controles, os cards foram empilhados abaixo de 380 px, a hipótese ficou visualmente desmarcada no Simples, o valor principal foi reduzido para caber em uma linha e os inputs receberam tipografia menor na tela estreita. Removida a sobreposição de fades em pai/filho; stagger passa a manter o estado inicial durante seu atraso.

Revisão independente pelo procedimento Impeccable: P2 de opacidade dos resultados identificado e corrigido. Segundo veredito `ship`, restrito à correção de código; campos de continuity/craft/reduced_motion/material_fixes/keep retornados. Valores e resumo permanecem em opacity 1 durante atualizações. Não existem filmstrips automatizados normal/reduced nem medição de FPS; não se declara certificação temporal de fluidez. A engine Impeccable não estava disponível e foram utilizadas suas referências diretas, inspeção no navegador e revisão de código.

## Verificações e isolamento

Lint, TypeScript, 33 testes e build passaram durante a rodada. Dois testes novos falharam antes da alteração e passaram depois: espera pela entrada real/execução única/preferência reduzida e preservação da escala calculada das barras. Os testes anteriores de fórmulas, idiomas, formação e fallback das partículas foram preservados.

Arquivos centrais: `supplier-demo.tsx`, `discovery.css`, `pricing-lab.tsx`, `financial-demo.tsx`, `product-mockup.tsx`, `demonstration-discovery.css`, `commercial-sections.tsx`, `tax-product-sections.tsx`, `landing-motion.tsx/css` e `landing-value.tsx`. Novas mensagens em `src/lib/discovery-translations.ts`; o catálogo existente ganhou apenas import/spread dessas chaves, sem alterar entradas anteriores. Essa é a única conexão com catálogo compartilhado e não modifica aparência/comportamento da plataforma interna.

Sem mudanças em package/lock, globals.css, layout raiz, Next config, env, APIs, autenticação, Supabase, dashboard ou helpers fiscais/financeiros. Máscara, física, tamanho dos símbolos e correção do flash permaneceram idênticos à base desta rodada. `CODEX_ASSISTANCE.md` preservado e atualizado separadamente. A branch antiga da plataforma continua exigindo coordenação de base antes de uma futura integração; nenhuma tentativa foi feita aqui.

Prévia: http://127.0.0.1:3001/.

### Conferência remota ao encerrar

A main continuava em `a5973f0`. A plataforma avançou de `79d1409` para `a02307c`, com dois commits novos. A comparação desses commits não apresentou interseção de arquivos com esta rodada da landing. Foram observadas mudanças na plataforma/API Kotlin, migrations e configurações, seguidas de restauração de arquivos antigos da landing na branch do Mateus. O próprio commit final registra que output estático e dependências Supabase exigirão alinhamento após a integração. Esses pontos e a ancestralidade anterior continuam pendências de integração conjunta; não foram resolvidos, mesclados ou reescritos por esta tarefa. O checkout original permaneceu limpo.
