# Refinamento consolidado — evidências de design

Este registro cobre somente a extensão interna e os refinamentos consolidados observados no estado atual do projeto. Não substitui `DESIGN.md` ou `.impeccable/design.json`, não corrige drift pré-existente e não altera a landing pública.

## Evidências observadas

- O shell interno mantém a linguagem Prisma de Manrope, navy, azul elétrico, ciano e superfícies neutras, com navegação de trabalho separada da composição editorial pública.
- A visão geral agora concentra o resultado econômico e as próximas ações em cartões de inteligência, sem transformar a tela em um dashboard de gráficos. Os novos `insight-card` e `intelligence-round.module.css` formalizam esse padrão de leitura resultado → contexto → ação.
- O conteúdo de Monitor/visão geral continua sendo uma demonstração conceitual: sua presença comunica acompanhamento e comparação, não monitoramento ativo de backend.
- `unified-tax.css` preserva o tratamento compartilhado das hipóteses tributárias; cenários, créditos e custos permanecem apresentados como estimativas condicionais, não como alíquotas oficiais ou recomendação automática de regime.
- A landing e seus tokens de sistema continuam a referência de marca; os refinamentos internos são uma extensão de uso, não uma substituição do mundo visual público.

## Validação disponível

Lint, typecheck, 79 testes, build e o conjunto de verificações registrado para esta rodada passaram. A cobertura entregue inclui 64 combinações da aplicação interna em Chrome, 48 combinações públicas entre temas/idiomas/tamanhos e oito fluxos comportamentais. Não foram criadas novas capturas nesta documentação.

## Limites

Os dados continuam demonstrativos e em memória onde indicado pelo produto; não há inferência de backend, importação fiscal real ou monitoramento ativo a partir destes refinamentos. Este documento não reivindica validação em Safari, Firefox, hardware físico, temporização humana ou produção. Qualquer alteração futura deve preservar os contratos funcionais, a distinção entre estimado/histórico/potencial e o limite entre a superfície pública e a plataforma interna.
