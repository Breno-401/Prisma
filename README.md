# PRISMA

Landing de inteligência de precificação para lojas independentes de suplementos da Grande Vitória. Next.js App Router, React e TypeScript, exportação estática e Manrope local.

## Executar

Node.js 24+ e npm. Sem variáveis de ambiente ou serviços externos.

```powershell
npm ci
npm run dev
```

Prévia: http://127.0.0.1:3000.

```powershell
npm run lint
npm run typecheck
npm test
npm run build
```

O build gera `out/` para hospedagem estática; `next start` não se aplica. Os novos commits permanecem locais conforme o briefing vigente. Sem push automático.

## Experiência atual

Seis momentos: benefício no hero; descoberta econômica; mecanismo triangular; reforma e fornecedores; especialização com jornada de três etapas; CTA com uma formação interativa própria. Navbar e temas originais preservados.

O diagnóstico permite editar preço atual, preço comparado, custo de compra, taxas e vendas mensais. Mostra sobra por venda, diferença em dinheiro e potes adicionais, com cálculos completos em disclosure. Trata perdas, sobra zero, preço maior/igual, campos vazios e volumes numericamente inseguros. O exemplo inicial exige 332 potes em vez de 100; são 232 adicionais para cobrir aproximadamente a mesma contribuição mensal. Não é lucro líquido nem previsão de demanda.

Pote enviado pelo usuário com fundo removido e alpha preservado em WebP. Mesma embalagem neutra usada como representação ilustrativa dos produtos fictícios na comparação por dose.

Particles da biblioteca ocupa um único canvas ambiental fixo. Hero e CTA reutilizam o motor original Connecta com máscaras distintas, suspensão fora da viewport e fallback estático para movimento reduzido. Sem botão de pausa.

## Estrutura e fontes

- `src/app/page.tsx`: composição dos seis momentos.
- `src/app/art-direction.css`: ritmo editorial, layouts e responsividade.
- `src/components/product-mockup.tsx`: simulador e detalhes progressivos.
- `src/components/mechanism-flow.tsx`: convergência geométrica com AnimatedBeam.
- `src/components/tax-section.tsx` e `supplier-demo.tsx`: experiência tributária unificada.
- `src/components/supplement-value.tsx`: comparação comercial por embalagem/dose.
- `src/components/vendor/`: componentes reutilizados.
- `src/lib/pricing-simulator.ts`: cálculo determinístico e guardas numéricas.
- `docs/provenance.md`: fontes, licenças e adaptações.
- `docs/refinamento.md`: resumo e commits desta rodada.

## Escopo e validação

Frontend institucional, sem backend, autenticação, banco ou integrações fiscais. Importação de XML, pesquisa e orientação automatizada são propostas. Créditos tributários são condicionais, com valores hipotéticos; o Simples tradicional não desconta créditos nesta simulação. Sem recomendações nutricionais, dados reais de mercado ou endosso institucional.

Lint, TypeScript, 14 testes e build estático aprovados. Navegador em desktop e mobile, incluindo 319px e os dois temas; console sem erros na sessão final. Emulação não substitui dispositivo físico nem auditoria WCAG completa. Marca reconstruída da referência raster. Indicador usa o chevron original com animação local. Prévia mantém `noindex`.
