# Auditoria de validação — Plataforma interna

## Escopo

Validação da extensão Operate em `/plataforma` na branch `refine/prisma-experiencia-interna`, preservando o commit original `20ebf2f`. A landing, o motor financeiro, os tipos e `ProvedorDemo` não foram substituídos. `DESIGN.md` e `PRODUCT.md` continuam sendo a referência pública/institucional; este registro é apenas da superfície interna.

## Evidência entregue

Os artefatos da rodada estão em `outputs/internal` e incluem a galeria `comparacao-interna.html`, métricas antes/depois, capturas de estado de navegação, fluxos de navegador e verificação de exportação estática.

- `after-metrics.json`: 128 combinações (8 rotas × 8 tamanhos × 2 temas), sem overflow ou erros de runtime nas capturas Chrome/DPR 1; cobertura de zoom registrada como 100%.
- Oito capturas de estados de navegação estabilizados.
- `browser-flows.json`: oito fluxos completos, cobrindo importação de exemplo, duplicata, edição de preço, recálculo, deep links, simulações inválidas, aplicação de parâmetros, tema e foco/Escape.
- `static-export-check.json`: oito rotas exportadas com carregamento direto e hidratação de query de produto.
- `upload-drop-check.json`: drag-and-drop sintético com `DragEvent`/`DataTransfer`, seleção de `nota-pitch.XML`, feedback do arquivo e importação demonstrativa sem overflow.
- Lint, typecheck, build e 70 testes passaram; o teste auxiliar confirma round-trip do helper monetário com `18000` → `18.000,00`. O detector Impeccable terminou com `[]`.

## Comportamento validado

O shell oferece sidebar expandida/recolhida, grupos Principal/Dados do negócio/Inteligência, header contextual e drawer mobile. Tema e preferência da sidebar persistem localmente; o estado da demonstração é somente memória e reinicia ao recarregar.

A visão geral inicia com cinco oportunidades e potencial separado de `149,60` em precificação e `211,00` em compras, totalizando `360,60` apenas quando os grupos não se sobrepõem. Quando o mesmo produto/lote aparece nos dois grupos, a interface exibe potenciais separados e não soma o total.

Notas aceitam arquivo, drop e nota de exemplo; o fluxo de arquivo é demonstrativo, não parser fiscal. A primeira importação cria a nota fictícia; tentativas seguintes são identificadas como duplicadas. Produtos, fornecedores, precificação e tributário reutilizam o estado e os cálculos existentes. Query strings levam o produto para a análise. Valores históricos, potenciais, estimados e hipóteses tributárias são explicitados.

## Limitações e pendências

- O drag-and-drop foi validado por evento sintético no navegador; gesto físico em hardware não foi validado.
- Safari, Firefox, hardware físico e temporização humana do pitch não foram validados.
- A revisão independente de UI/código concluiu **SHIP**, sem achados materiais, correções, recapturas ou rebuilds adicionais.
- Não houve push, merge, deploy ou integração com backend. O preview `3002` foi mantido.
- A importação não lê arquivos reais e não há autenticação, banco, motor fiscal oficial ou persistência dos dados da demonstração.
- A correção de apresentação monetária foi restrita ao helper/teste; fórmulas de negócio não foram alteradas.

## Escopo preservado

O refinamento é uma extensão interna da marca Manrope/navy/azul/ciano. Não substitui o mundo visual da landing nem repara derivações pré-existentes fora do escopo. Qualquer alteração futura deve manter a ordem decisão → resultado → parâmetros, o aviso de dados fictícios e a distinção entre custo, crédito potencial, custo econômico e resultado estimado.
