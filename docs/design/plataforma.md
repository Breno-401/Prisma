# Guia de design — Plataforma interna

Este documento descreve somente a superfície demonstrativa em `/plataforma`. É uma extensão Operate da identidade Prisma existente; não substitui `DESIGN.md`, não descreve a landing e não transforma a plataforma em ERP.

## Direção

A interface prioriza decisão → resultado → parâmetros. O produto é uma camada de inteligência econômica sobre notas e dados já disponíveis: importar uma informação, compreender o impacto, encontrar uma oportunidade e simular uma decisão. A composição é sóbria, sem partículas, gráficos decorativos ou controles sem ação.

## Tokens observados

Os valores abaixo vêm de `src/app/globals.css` e de `src/app/plataforma-refinement.css`. Os tokens de refinamento vencem os valores-base quando o seletor `.app` os redefine.

| Papel | Claro | Escuro |
| --- | --- | --- |
| Fundo de trabalho (`--paper`) | `#f7f9fc` | `#0a1220` |
| Superfície (`--surface`) | `#fff` | `#101d30` |
| Texto principal (`--ink`) | `#07152f` | `#edf4ff` (global) |
| Texto secundário (`--muted`) | `#52617a` | `#a6b7cf` |
| Linha (`--line`) | `#e0e6ef` | `#29394f` |
| Ação/acento (`--accent`) | `#0657f9` | `#8ebcff` (global) |
| Fundo suave (`--soft`) | `#eaf0ff` | `#172c4c` (global) |
| Fundo da sidebar (`--app-sidebar-surface`) | `#f0f4f9` | `#0d1829` |
| Sucesso / atenção / erro | `#15704a` / `#805800` / `#b42318` | `#81dab0` / `#efd18a` / `#ffaaa0` |

Tipografia usa `Manrope Variable`, com fallback `'Segoe UI', sans-serif`. O shell usa `15px` e `line-height: 1.55`; títulos de página usam `2rem`, peso 650 e `letter-spacing: -.035em`. Valores financeiros usam `font-variant-numeric: tabular-nums`.

Forma e ritmo: raio geral `12px`; controles e navegação usam `7px`; campos têm `46px` de altura no refinamento; alvos de ação têm no mínimo `44px`. Não há sombra de cartão: profundidade vem de espaço, superfícies tonais e linhas de `1px`. A transição principal do shell é `220ms cubic-bezier(.2,.8,.2,1)`; estados simples usam `180ms`.

## Shell e navegação

`AppShell` (`src/components/plataforma/app-shell.tsx`) envolve todas as rotas de painel. A sidebar expandida tem `248px`, a recolhida `76px`; a largura é animada por `grid-template-columns`. A marca fica no topo, o controle de recolhimento permanece junto dela e os itens recolhidos são quadrados de `44px`, centralizados. Tooltips aparecem no hover/foco quando só o ícone está visível.

Os grupos reais são:

- **Principal:** Visão geral, Oportunidades.
- **Dados do negócio:** Notas de compra, Produtos, Fornecedores.
- **Inteligência:** Precificação, Tributário.

O item atual usa superfície `--surface`, texto `--accent`, peso 700 e uma barra vertical de `3px` no estado expandido; no estado recolhido, o estado ativo usa o quadrado padronizado. Hover ocupa toda a área clicável. A área inferior contém informações da demonstração e o link Voltar ao site. A alternância de tema fica no header contextual, que também traz breadcrumb, loja, aviso “Dados fictícios” e, em telas menores, o menu.

Em até `900px`, a sidebar desktop some e o header abre um `<dialog>` lateral de até `320px`, com overlay, fechamento por Escape, botão de fechar e fechamento ao navegar. O conteúdo usa `max-width: 1920px`, padding de `40px` (ou `52px` a partir de 1800px); em `600px` ou menos usa `18px` laterais.

## Componentes e padrões

- **Cartão (`.app-cartao`):** superfície branca/escura, linha discreta, raio `12px`, padding refinado de `26px` (mobile `20px`). Reservado para agrupar conteúdo com decisão ou contexto.
- **Botão (`.button`):** altura mínima `44px`, padding `11px 17px`, raio `7px`, peso 650, sem elevação. Primário usa o azul institucional; secundário usa superfície e linha.
- **Campo e select:** label 13px/650, superfície, raio `7px`, altura mínima `46px`, foco visível de `3px` em `--accent`.
- **Selo:** cápsula curta, raio `5px` no refinamento, usada para situação (ok, alerta, erro) sem depender apenas da cor.
- **Métricas:** faixa com linhas superior/inferior; números grandes, tabulares e sem gráficos ornamentais.
- **Tabela:** linha discreta, cabeçalho em `--paper`, números alinhados à direita. Em mobile, a tabela de produtos/comercial vira cartões; quando a tabela é indispensável, o scroll fica restrito ao componente.
- **Disclosure:** `<details>` para parâmetros, método de cálculo e informações da demonstração; o resultado permanece antes da configuração.
- **Dropzone:** borda tracejada, raio `10px`, padding `28px`; o estado de arraste troca linha e fundo. A ação de exemplo é explícita e não representa leitura fiscal real.
- **Inteligência Prisma:** superfície navy `#0e2446`, valor destacado tabular e divisão interna; mostra potencial agregado somente quando não há sobreposição, caso contrário separa os potenciais.

## Regras de conteúdo e interação

Use links contextuais que preservem o produto selecionado por query string (`produto`/`simular`) e âncoras de análise. Mostre sempre se um valor é estimado, histórico, potencial ou confirmado. “Crédito potencial” não é crédito confirmado; a tela tributária não recomenda mudança de regime.

Não some oportunidades de margem e compra quando apontam para o mesmo produto/lote. Produto sem preço é informação incompleta, não um valor monetário. Fórmulas e hipóteses existentes permanecem a fonte; parâmetros avançados ficam secundários e expansíveis.

Preferências de tema (`prisma-theme`) e sidebar (`prisma-sidebar-collapsed`) persistem em `localStorage`. Dados demonstrativos (preços, margens, parâmetros e importação) vivem apenas no contexto React em memória; recarregar restaura os exemplos.

## Fora do escopo

Não alterar a landing, `DESIGN.md`, `PRODUCT.md`, engine de dados, tipos ou backend. A plataforma não implementa autenticação, banco, importação real de arquivos, motor fiscal oficial, estoque, contas a pagar/receber ou ERP.
