# PRISMA

Landing page de inteligência econômica de precificação para lojas independentes de suplementos da Grande Vitória. Next.js App Router, React e TypeScript, com exportação estática, Manrope local e temas claro/escuro.

## Executar

Requer Node.js 24+ e npm. Sem variáveis de ambiente ou serviços externos.

```powershell
npm ci
npm run dev
```

Acesse http://127.0.0.1:3000.

```powershell
npm run lint
npm run typecheck
npm test
npm run build
```

O build produz `out/`; publique essa pasta em um servidor estático. `next start` não se aplica à exportação estática.

## Entrega

- Navbar compacta da biblioteca BrenoWeb; toggle original somente com ícones, preferência do sistema e persistência em localStorage antes da pintura.
- Hero com HeroComposition e BackgroundSurface; partículas do ConnectaParticleField original, formação, rotação, mola e reconstrução preservadas. Sem botão de pausa ou legenda. Movimento reduzido exibe o símbolo estático.
- Diagnóstico independente do hero: whey de R$ 129,90 versus concorrente hipotético de R$ 99,90, contribuição e volume compensatório.
- Fluxo tributário conceitual com AnimatedBeam e transição de seção; comparação interativa de fornecedores com elegibilidade explícita.
- Prejuízo invisível em acordeão editorial; comparação fictícia de suplementos por embalagem e rendimento.
- Jornada proposta com ProcessSequence, diferencial, CTAComposition e FooterComposition.

## Estrutura

- `src/app/`: página, layout, metadados, tokens e composição visual.
- `src/components/`: marca, navegação, hero, simulações e narrativa.
- `src/components/vendor/`: implementações originais reutilizadas; proveniência em `docs/provenance.md`.
- `src/lib/prisma-mask.ts`: adaptador de geometria e cores; física original em `vendor/brenoweb/connectaParticleModel.ts`.
- `src/lib/pricing-example.ts` e `commercial-scenarios.ts`: contas determinísticas das simulações.
- `tests/`: física original, geometria, contribuição, fornecedores e rendimento.

## Escopo e limites

Frontend institucional, sem autenticação, backend, banco, consulta real de mercado ou integração fiscal. Importação de XML e consultoria automatizada são capacidades propostas. Simulações identificadas como ilustrativas; valores de créditos não são alíquotas oficiais nem créditos efetivamente apropriados. O Simples tradicional não desconta créditos nesta demonstração; o cenário regular exige hipótese explícita de elegibilidade. Contribuição não é lucro líquido. Produtos fictícios não estabelecem superioridade nutricional.

Marca reconstruída da referência raster; poderá ser substituída por um SVG oficial. Chevron reutilizado do hero original BrenoWeb com animação discreta local, pois não foi localizado um indicador animado independente. Sem endosso institucional. A prévia mantém `noindex`; push do código não publica automaticamente o site.

## Validação

Lint, TypeScript, nove testes e build estático. Inspeção em navegador nos temas claro e escuro, em 1440, 1000, 390 e 319px, incluindo menu, temas e simulações. Sem overflow horizontal de página observado. Emulação não substitui dispositivo físico ou auditoria integral de acessibilidade/performance. Impeccable consultada diretamente; sua engine não foi executada.
