# Componentes e proveniência

## Biblioteca BrenoWeb

Fonte: https://github.com/Breno-401/breno-web-library, main no commit `07103a8384e1761e9cb7d2c32bbd1a0bff91ad57`.

Reutilizados em `src/components/vendor/`: FloatingPillNav, useNavigationScrollState, SkipLink, HeroComposition, BackgroundSurface, Reveal, SectionTransition, ProcessSequence, CTAComposition, FooterComposition e AnimatedBeam. CSS original acompanha cada implementação; aplicação Prisma usa classes, slots e variáveis. Import de SkipLink foi apontado diretamente ao arquivo. Nome acessível do rodapé traduzido. AnimatedBeam é distribuído pela biblioteca com origem MagicUI e licença MIT preservada junto ao código. O wrapper pausa os feixes fora da seção e em movimento reduzido.

Toggle original da FloatingPillNav preserva animações e microinterações, com apenas ícones sol/lua conforme pedido. Nome acessível e aria-pressed preservados. Script no head aplica `prisma-theme` ou preferência do sistema antes da pintura.

## Partículas originais

Fonte: https://github.com/Breno-401/breno-web, commit `d112693cb595ed205339a65a1236790b29406095`.

`ConnectaParticleLab.tsx`, `connectaParticleModel.ts`, `sharedPointerPosition.ts` e `connecta-particle-lab.css` foram transportados diretamente para `vendor/brenoweb`. O modelo está byte a byte preservado (Git blob `45fe6b8b8a5e28811a1ac82234f45b4793c4a92f`). Renderer preserva formação, rotação, projeção, densidade de 1050 pontos, repulsão de 150px, mola e reconstrução, estrelas, DPR máximo 2 e suspensão por visibilidade/documento oculto.

Adaptações: máscara SVG Prisma em cores com maior resolução de amostragem e facetas; enquadramento local; contraste por tema; nome acessível; remoção de dependência de idioma; ativação da forma no mobile; toque com rolagem vertical; sincronização de viewport após hidratação. Geometria e cores isoladas em `src/lib/prisma-mask.ts`. Sem controle visível de pausa; reduced motion mantém alternativa estática.

Chevron `m6 9 6 6 6-6` reutilizado de `breno-web/src/components/Icon.tsx`, como no Hero original. Não foi encontrado um indicador animado independente na biblioteca ou no projeto original. Animação vertical discreta local, desativada com movimento reduzido.

## Marca e tipografia

Símbolo SVG reconstruído da referência raster fornecida pelo usuário. Wordmark PRISMA sem intervenção no A. Manrope Variable via Fontsource, licença OFL no pacote. Lucide sob ISC. Nenhuma imagem de terceiros necessária à interface.

## Conteúdo tributário

Fontes oficiais consultadas em 28/11/2026:

- Receita Federal: https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/acoes-e-programas/reforma-tributaria-do-consumo/entenda
- Ministério da Fazenda: https://www.gov.br/fazenda/pt-br/acesso-a-informacao/acoes-e-programas/reforma-tributaria/perguntas-e-respostas
- CGSN: https://www.gov.br/fazenda/pt-br/assuntos/noticias/2026/agosto/cgsn-atualiza-regras-do-simples-nacional-para-adequacao-a-reforma-tributaria-do-consumo

Créditos e custos dos fornecedores são hipóteses ilustrativas; não representam alíquotas oficiais. Sem crédito automático por categoria do suplemento. Tributo informado, crédito potencial, apropriável e utilizado são apresentados como etapas distintas.

## Impeccable

Referências lidas no repositório oficial https://github.com/pbakaus/impeccable, versão 4.11.1, sem instalação global. Engine indisponível por restrição no cache padrão; aplicado fallback de leitura direta. Não houve execução de scanners da engine ou nova auditoria extensa.

## Refinamento de continuidade

Particles, de `vendor/backgrounds/particles` da mesma biblioteca e commit, agora integra um único canvas global. Licença MIT preservada. Distribuição, transparência e movimento multidirecional são derivados do original; lifecycle adaptado para 30fps, DPR 1,5, densidade por dispositivo, contraste por tema, atenuação no conteúdo e pausa por visibilidade/movimento reduzido.

A física de Connecta continua inalterada. O renderer recebe máscara alternativa de convergência no CTA, densidade de 1320 pontos desktop/1050 mobile e margem de renderização de 90px com fade externo para dispersão. Um publisher de pointer compartilhado atende às duas formações.

`MechanismFlow` reaproveita o AnimatedBeam e o modelo de visibilidade do diagrama tributário; o diagrama original é preservado no código. As seções independentes de perdas e diferencial saem da rota; seus conceitos entram na descoberta e no mecanismo.

Pote fornecido pelo usuário: fundo removido com image_gen, transparência preservada na otimização WebP. Não representa referência comercial de preço, peso ou fabricante. Referências de qualidade consultadas: https://stripe.com/ e https://linear.app/; sem cópia de interface ou assets dessas empresas.

## Movimento ambiental e escala — 28/11/2026

A referência pública https://brenoweb.com.br/ e o componente original https://github.com/Breno-401/breno-web/blob/main/src/components/AmbientParticleLayer.tsx foram conferidos. A camada global Prisma mantém o renderer Particles da biblioteca e reutiliza `createStar`/`getStarVisual` do modelo BrenoWeb já incorporado: profundidade, tamanhos e cintilação. O deslocamento quase imóvel foi substituído por expansão com rotação suave, solicitada pelo usuário, em `ambient-particle-motion.ts`. Não se afirma cópia idêntica do deslocamento vertical original. Limites: 260/182/130 estrelas, 30fps e DPR1,5, pausa por visibilidade e movimento reduzido e atenuação perto do conteúdo.

O símbolo do hero usa enquadramento 1,12, incluindo fallback estático. A escala é passada ao renderer antes da projeção, mantendo coordenadas de interação corretas; nenhuma transformação CSS altera os eventos. A formação do CTA mantém escala1. Física, densidade, repulsão e reconstrução de `connectaParticleModel.ts` permanecem byte a byte intactas no blob acima.

Verificação: lint, tipos, 20 testes e build; navegador nos dois temas e em 1440/1000/390px, sem overflow ou erros de console observados. Testes novos verificam expansão, profundidade, equivalência temporal 30/60fps e retomada sem saltos. Não houve captura pela engine Impeccable, medição de FPS em aparelho físico ou nova auditoria extensa.

## Idiomas

LanguageSwitcher e LanguagePopover originais de `Breno-401/breno-web/src/components/`, incluindo CSS do popover, reutilizados para PT/EN/ES. A busca no catálogo e nas áreas de navegação da biblioteca não encontrou exportação equivalente; a origem foi informada ao usuário antes da adaptação. A implementação do menu permanece original; o wrapper usa a store Prisma, e as cores recebem tokens locais. FloatingPillNav preservada, com slot de utilitários, agrupamento à esquerda do CTA e rótulos traduzíveis. Detalhes, caminhos e verificações em `idiomas.md`.

## Reposicionamento tributário

FAQ reutilizado de https://github.com/Breno-401/breno-web-library/tree/main/library/sections/faq em 28/11/2026, mantendo FAQ.tsx, FAQ.module.css, README e LICENSE. Componente nativo adaptado pela biblioteca a partir de Leopoldo Miranda, MIT, copyright 2024. Arquivos em src/components/vendor/sections/faq.

Timeline reutiliza ProcessSequence; XML reutiliza TaxFlow/AnimatedBeam. Composições e física aprovadas preservadas. Fontes oficiais atualizadas e limites em reposicionamento-tributario.md; referências anteriores acima permanecem como registros históricos. Nenhuma imagem ou dependência nova.

Refinamento posterior: o fluxograma TaxFlow duplicado saiu da rota; seu código histórico permanece. FAQ recebeu slot opcional de indicador para o Plus da Lucide existente, mantendo interação nativa e licença. FloatingPillNav recebeu acompanhamento ativo por linha de leitura, preservando forma, controles e indicador. Modificações e verificações em refinamento-ui.md.
