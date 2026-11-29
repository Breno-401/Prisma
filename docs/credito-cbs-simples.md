# Crédito de CBS: preenchimento pelas notas mockadas

Atualização de 29/11/2026, branch `plataforma-profissional`.

Por orientação do participante, o campo segue o mesmo fluxo demonstrativo dos demais campos da Consulta tributária, sem análise adicional de viabilidade nem alteração do importador mockado.

## Fluxo

1. Cada nota mockada de fornecedor do Simples informa `aliquotaCreditoCbsSimples`. As fixtures usam percentuais fictícios de 1,2% e 1,05%, sem relação com uma alíquota universal.
2. `dadosLojaParaConsulta` transporta o percentual da nota para `NotaCompra`, junto com os demais dados existentes.
3. `resumirNotas` calcula a média dos percentuais, ponderada pelo valor total das compras de cada nota do Simples. Fornecedores regulares não participam dessa média.
4. O formulário guarda o resultado em `f.notas.creditoSimples`, exatamente como os demais valores automáticos. O campo inicia preenchido e bloqueado, com selo **Das suas notas**, botão **Alterar** e detalhe **De onde vem**.
5. O usuário pode editar. O selo e o botão **Usar valor das notas** são os mesmos já existentes. Restaurar recupera o percentual original e bloqueia novamente o campo.
6. O percentual exibido, inclusive quando alterado, alimenta as funções existentes de tributação, fornecedores e margem por produto. As fórmulas não foram modificadas.

Zero informado é preservado como zero. Quando falta o percentual em alguma nota do Simples, a consulta usa a estimativa editável existente de 1,1625%, com explicação curta. Dados inválidos não são tratados como crédito zero. O estado continua em memória, conforme o restante da demonstração.

## Alteração em relação à entrega anterior

O módulo separado `credito-simples.ts` foi removido. O componente `Campo` voltou à estrutura compartilhada pelos outros campos da consulta. Os avisos extensos e o controle específico de restauração de estimativa foram substituídos pelos controles já utilizados para os dados das notas. A documentação anterior permanece no histórico Git, sem reescrita de commits.

## Verificação

Os testes cobrem o transporte dos percentuais das fixtures até o resumo, média ponderada, fornecedor regular fora da média, zero, ausência, dado inválido, precisão e efeito da edição nos cálculos/margens. No navegador, foram conferidos preenchimento automático, bloqueio inicial, selo, desbloqueio por **Alterar**, atualização do resumo e restauração por **Usar valor das notas**.

Nenhum parser XML real, dependência, banco, autenticação ou mudança na main foi introduzido. O fluxo usa os dados fiscais mockados, assim como os demais campos da plataforma.

## Complemento: vendas para empresas (CNPJ)

O campo de participação das vendas para CNPJ também segue `Campo`/`Trava`: **Das suas notas**, **Alterar**, **Usar valor das notas** e detalhe de origem. Usa notas de saída mockadas, separadas das notas de compra, com o tipo de destinatário e o valor total de cada venda.

A amostra possui R$ 3.000 em vendas para CNPJ sobre R$ 12.000 vendidos, preenchendo 25%. O cálculo usa valores, não quantidade de notas. Todas as vendas identificadas como CPF resultam em zero; ausência de vendas ou identificação insuficiente mantém o campo disponível para preenchimento manual. Edição e restauração reutilizam o mesmo estado da consulta. Esse percentual continua sendo apenas contexto, sem alterar a apuração tributária.
