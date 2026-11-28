# Componentes e proveniência

## Biblioteca oficial

Fonte: https://github.com/Breno-401/breno-web-library
Branch: main, commit `07103a8384e1761e9cb7d2c32bbd1a0bff91ad57`.

- `FloatingPillNav.tsx` e CSS: reutilizados com lógica original; import de SkipLink apontado diretamente ao arquivo, sem transportar barrel e componentes não utilizados.
- `useNavigationScrollState`, `SkipLink` e CSS: dependências originais preservadas.
- `Reveal.tsx` e CSS foram consultados para etapas futuras; ainda não integram o código entregue.

A biblioteca identifica FloatingPillNav como implementação própria derivada do projeto Kapitalis. Reveal é reimplementação nativa, não integra os componentes derivados de cosmic-landing. Cores e proporções da navbar alteradas via custom properties, mantendo a lógica original.

## Partículas

Fonte: https://github.com/Breno-401/breno-web
Arquivos inspecionados: `src/components/Hero.tsx`, `ConnectaParticleLab.tsx`, `connectaParticleModel.ts`, `ParticleArchitectureLayer.tsx`.

Hero original usa ConnectaParticleField, Canvas 2D, requestAnimationFrame, projeção de pontos e mola de dispersão. A adaptação Prisma reutiliza `applyPointerSpring` em `src/lib/particle-model.ts`; amostragem, renderer e ciclo de vida foram adaptados às facetas da marca, ao toque e à pausa. Não há cópia da composição ou textos do site original.

Toggle original da FloatingPillNav preservado com remoção do texto visível “Claro/Escuro”, conforme pedido. Ícones, animação, aria-label, aria-pressed e persistência originais mantidos. Script no layout define o tema antes da pintura.

Indicador específico não encontrado na árvore main e na busca de código da biblioteca. Limitação informada antes da implementação. Chevron `m6 9 6 6 6-6` reutilizado de `breno-web/src/components/Icon.tsx`, como no `Hero.tsx` original. `hero-stress-test.css` possui tamanho, cor e alvo de 44px, mas nenhuma animação desse chevron; movimento vertical discreto foi adicionado localmente e desativado com reduced motion.

## Marca e fontes

Marca SVG reconstruída geometricamente da referência raster fornecida pelo usuário; não existe arquivo vetorial oficial fornecido. Manrope Variable distribuída por @fontsource-variable/manrope, com licença OFL no pacote. Lucide distribuído sob ISC. Nenhuma imagem de terceiros é necessária à interface.

## Impeccable

Referências consultadas na cópia de trabalho do repositório oficial https://github.com/pbakaus/impeccable (versão 4.11.1). Skill não instalada globalmente. Launcher de contexto falhou por ausência da engine e restrição de escrita no cache; usado o fallback de leitura direta. A revisão não deve ser descrita como execução da engine.
