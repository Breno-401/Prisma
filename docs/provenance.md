# Componentes e proveniência

## Biblioteca oficial

Fonte: https://github.com/Breno-401/breno-web-library
Branch: main, commit `07103a8384e1761e9cb7d2c32bbd1a0bff91ad57`.

- `FloatingPillNav.tsx` e CSS: reutilizados com lógica original; import de SkipLink apontado diretamente ao arquivo, sem transportar barrel e componentes não utilizados.
- `useNavigationScrollState`, `SkipLink` e CSS: dependências originais preservadas.
- `Reveal.tsx` e CSS: implementação original por IntersectionObserver, sem Motion.

A biblioteca identifica FloatingPillNav como implementação própria derivada do projeto Kapitalis. Reveal é reimplementação nativa, não integra os componentes derivados de cosmic-landing. Cores e proporções da navbar alteradas via custom properties, mantendo a lógica original.

## Partículas

Fonte: https://github.com/Breno-401/breno-web
Arquivos inspecionados: `src/components/Hero.tsx`, `ConnectaParticleLab.tsx`, `connectaParticleModel.ts`, `ParticleArchitectureLayer.tsx`.

Hero original usa ConnectaParticleField, Canvas 2D, requestAnimationFrame, projeção de pontos e mola de dispersão. A adaptação Prisma preserva a função `applyPointerSpring`, com amostragem própria das facetas e ciclo de vida adaptado para mobile, pausa e preferência por movimento reduzido. Não há cópia da composição ou textos do site original.

## Marca e fontes

Marca SVG reconstruída geometricamente da referência raster fornecida pelo usuário; não existe arquivo vetorial oficial fornecido. Manrope Variable distribuída por @fontsource-variable/manrope, com licença OFL no pacote. Lucide distribuído sob ISC. Nenhuma imagem de terceiros é necessária à interface.

## Impeccable

Referências consultadas na cópia de trabalho do repositório oficial https://github.com/pbakaus/impeccable (versão 4.11.1). Skill não instalada globalmente. Launcher de contexto falhou por ausência da engine e restrição de escrita no cache; usado o fallback de leitura direta. A revisão não deve ser descrita como execução da engine.
