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
