# Reposicionamento tributário — 28/11/2026

Inteligência tributária, financeira e comercial para micro e pequenos varejistas brasileiros. Suplementação permanece como nicho inicial de aplicação e validação proposta.

## Implementação e reaproveitamento

Hero e CTA final recebem os textos do briefing, mantendo partículas. Timeline usa ProcessSequence; XML reutiliza TaxFlow e AnimatedBeam em três etapas. O comparador mantém sua lógica, atualizando somente a hipótese B de crédito de R$ 100 para R$ 120. O diagnóstico anterior continua em “Explorar concorrência, compras e descontos”, com cálculos preservados.

StoreSituations, SupplementValue e Mechanism saem da rota para evitar sobreposição; seus arquivos permanecem. FAQ obtido de breno-web-library/library/sections/faq, com fonte, CSS, README e licença MIT de Leopoldo Miranda preservados. HeroComposition, BackgroundSurface, FloatingPillNav, CTAComposition e FooterComposition continuam reutilizados. Planos usam composição editorial e ButtonLink existente. O Pricing do catálogo estava indisponível, sem implementação reutilizável.

Tema/idioma: círculos de 38 px e áreas de toque de 44 px. Conteúdo novo em tax-translations.ts. BRL e estado das interações preservados. Novos módulos: tax-product-sections.tsx, commercial-sections.tsx, pricing-references.ts e estilos correspondentes. Nenhuma dependência ou imagem nova.

## Hipóteses financeiras

Cálculos determinísticos exclusivos da demonstração, sem classificação fiscal, apuração ou motor definitivo.

- Custo unitário do XML: (800 + 40 − 20) / 10 = R$ 82. Trecho didático, não uma NF-e válida.
- Mínimo: custo / (1 − despesas variáveis − tributos sobre a venda).
- Alvo: custo / (1 − despesas − tributos − contribuição desejada).
- Contribuição: preço atual × (1 − despesas − tributos) − custo.
- Principal: custo R$ 80, despesas 8%, tributos adicionais 0%, contribuição desejada 30%, venda R$ 129,90. Mínimo R$ 86,96, alvo R$ 129,03, contribuição R$ 39,51.
- XML: custo R$ 82, mínimo R$ 89,13, alvo R$ 132,26, contribuição R$ 37,51 sob as mesmas premissas.
- Monitor: custo R$ 80 → R$ 86, alvo R$ 129,03 → R$ 138,71. Botão alterna hipóteses; não monitora produtos reais.
- A/B: desembolso R$ 1.000/R$ 1.050 e créditos potenciais R$ 30/R$ 120. Sem elegibilidade, nenhuma dedução. Regime regular e hipótese marcada: custos R$ 970/R$ 930, diferença R$ 40. Crédito não é desconto nem caixa imediato.

Taxas são hipóteses editáveis, não alíquotas oficiais. Zero não implica isenção. Despesas fixas e demanda não são modeladas; contribuição não é lucro líquido. Concorrente de R$ 99,90 é fictício, sem pesquisa ativa. Entradas inválidas e taxas totais de 100% são rejeitadas; margem incompatível não produz alvo infinito.

## Fontes oficiais

Consultadas em 28/11/2026 e vinculadas na interface. Timeline resume a transição geral, sem afirmar substituição integral já em 2027 ou cobertura universal.

- Receita Federal, cronograma: https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/acoes-e-programas/reforma-tributaria-do-consumo/entenda/entenda-a-reforma-tributaria-do-consumo
- Receita Federal, opção IBS/CBS regular: https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2026/setembro/simples-nacional-2027-entenda-os-novos-prazos-e-faca-sua-escolha-com-consciencia-e-tranquilidade/
- Receita Federal/CGSN, atualização de novembro: https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2026/novembro/comite-gestor-do-simples-nacional-publica-novas-regras-para-o-simples-nacional-e-para-a-transicao-da-reforma-tributaria/

Elegibilidade, apropriação e utilização de créditos dependem das condições legais concretas. O comparador não decide o melhor regime nem aplica alíquotas automaticamente.

## Limites e validação

Importação, orientação automatizada, inteligência de mercado, monitor e alertas são capacidades propostas. R$ 49,90/R$ 99,90 são preços em validação. CTAs abrem demonstrações sem coleta de documentos ou contratação. Metadados atualizados e noindex da prévia preservado. Sem rotas localizadas ou SEO traduzido.

Lint, tipos, 27 testes e build verificados. Navegador: temas claro/escuro, PT/EN/ES, 1440/1000/390/319 px; etapas, cálculos, elegibilidade, monitor e FAQ conferidos. Contraste do diagrama adaptado ao uso fora do fundo escuro. Sem auditoria extensa ou medição em aparelho físico. Nenhum push automático.
