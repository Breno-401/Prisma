# Entrega da landing Prisma

Landing completa: hero interativo, diagnóstico, reforma tributária, fornecedores, prejuízo invisível, comparação de suplementos, jornada, diferencial, CTA e rodapé. Botão de pausa removido. Modelo físico original preservado.

Prévia local: http://127.0.0.1:3000.

Biblioteca reutilizada: FloatingPillNav e toggle, HeroComposition, BackgroundSurface, Reveal, AnimatedBeam, SectionTransition, ProcessSequence, CTAComposition e FooterComposition. Origem e adaptações em `provenance.md`.

Arquivos principais: `src/app/page.tsx`, `src/app/landing.css`, componentes de cada seção em `src/components/`, motor original em `src/components/vendor/brenoweb/` e cálculos em `src/lib/`.

Verificações: lint, TypeScript, nove testes e build estático aprovados; navegador em desktop e mobile nos dois temas. Persistência, menu, foco, links e simulações conferidos; console sem erros na verificação final. Sem teste em celular físico. XML e inteligência fiscal são propostas, sem integração ativa.

## Commits da implementação

- 82aaaca — refactor: integra motor original de partículas ao hero
- 3691499 — fix: sincroniza viewport das partículas após hidratação
- f45f4e1 — refactor: separa demonstração financeira e recompõe hero
- 05bc29c — feat: adiciona seção sobre reforma tributária de 2027
- 2dfc651 — feat: implementa simulador de custos entre fornecedores
- 302938f — feat: adiciona seção editorial de prejuízo invisível
- f04fef5 — feat: apresenta inteligência especializada em suplementação
- e78495f — feat: implementa jornada de precificação da biblioteca
- 7a43e96 — feat: apresenta dimensões da inteligência Prisma
- c28b316 — feat: adiciona chamada final e footer institucional
- bd76a39 — style: conecta navbar às seções completas da landing
- e9c03b5 — fix: melhora leitura do diferencial em dispositivos móveis

A documentação desta entrega é registrada em um commit específico adicional.
