# Crédito de CBS nas compras de fornecedor do Simples

Investigação em 29/11/2026, na branch `plataforma-profissional`, base `e8f1791`.

## Implementação encontrada

- `src/app/plataforma/(painel)/notas/importar-notas.tsx` recebe nomes de arquivos, sem ler o conteúdo do XML/ZIP. O próprio componente informa que a importação é simulada.
- `src/components/plataforma/demo.tsx` adiciona uma nota fictícia predefinida. Não existe processamento fiscal real ou armazenamento de notas no servidor. Dados e edições ficam na memória da sessão React; recarregar reinicia a demonstração.
- `src/lib/demo/dados.ts` representa produtos, quantidades, valores, frete, seguro, desconto, outras despesas, IPI, ICMS-ST e ICMS próprio. O fornecedor informa CRT 1 ou 3. Não há CBS do Simples, opção do emitente pela apuração regular de IBS/CBS, comprovação de extinção do débito ou eventos fiscais.
- `src/lib/demo/tributacao.ts` leva esses dados ao simulador. `src/tributacao/notas.ts` calcula a participação das compras e dos fornecedores e estima reduções por NCM. Nenhum desses resultados revela quanto de CBS o fornecedor deve pelo Simples.
- `src/tributacao/simulador.tsx` mantém as respostas em estado React. Os campos calculados pelas notas usam a mesma estrutura `Campo`, selo de origem e controles `Alterar`/`Usar valor das notas`.
- `src/tributacao/calculo.ts` aplica a hipótese de crédito do fornecedor do Simples apenas ao cenário híbrido. `src/tributacao/notas.ts` também a usa nas análises de fornecedores, ofertas e margens dos produtos. O cenário tradicional não deduz créditos próprios de IBS/CBS.

## Fundamentação e limites

O [art. 47 da LC 214/2025, texto compilado](https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp214compilado.htm) distingue adquirente no regime regular, documentação idônea e condições de apropriação. Seu § 9º veda o crédito próprio de quem recolhe esses tributos pelo Simples e permite ao adquirente no regime regular o crédito limitado ao montante devido pelo fornecedor por esse regime. A opção pelo regime regular é tratada no art. 41, § 3º. CRT isolado não comprova essa opção nem o direito ao crédito.

As regras de 2026 não podem ser simplesmente transportadas a 2027: o art. 348 excepciona as operações de optantes pelo Simples nas regras do ano de teste. O [comunicado da Receita sobre o ambiente beta](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/manuais/reforma-tributaria-do-consumo/comunicado-sobre-o-ambiente-de-producao-beta-versao-1-dezembro25/@@download/file) também diferencia resultados de teste e efeitos tributários reais. Projetar compras históricas de 2026 para 2027 é uma hipótese econômica, não apropriação de crédito das notas históricas.

A [estrutura oficial da NF-e publicada pela SEF/MG](https://portalsped.fazenda.mg.gov.br/spedmg/nfe/download/EstruturaNFe.html), versão PL_010b_NT2025_002_v1.30, identifica `pCredSN`/`vCredICMSSN` dentro de ICMS. Esses campos não representam CBS. A CBS destacada em `gCBS` também não comprova, por si, crédito aproveitável do Simples.

A [NT NF-e 2026.005 v1.00](https://www.nfe.fazenda.gov.br/portal/exibirArquivo.aspx?conteudo=HInG7WD5Sj8%3D) trata dos novos campos do Simples. O [aviso oficial SVRS de 12/11/2026](https://dfe-portal.svrs.rs.gov.br/Nfe/Avisos/3022) adiou sua implantação em produção para 14/12/2026. O download direto da NT não foi recuperado pela ferramenta de pesquisa nesta investigação; não se declara validação de seu leiaute completo. O aviso e a estrutura antiga foram consultados diretamente. Um futuro importador deve conferir a versão vigente, os campos específicos de CBS do Simples, os eventos posteriores e a elegibilidade do adquirente, sem substituir ausência por zero ou somar crédito documental à estimativa.

## Conclusão sobre os dados atuais

Não é possível obter crédito documental de CBS a partir dos dados efetivamente processados nesta branch. Não existe nota importada com informação suficiente no fluxo atual, nem suporte para distinguir CBS explicitamente zerada de CBS ausente em um XML real. Para isso é necessário implementar leitura real de XML e transportar os fatos fiscais até o cálculo, em vez de relacionar dados fiscais reais com os custos de uma nota fictícia.

O valor `1,1625%` existente é exclusivamente a premissa `7,5% × 15,5%` em `src/tributacao/parametros.ts`. Não é universal, não é obtido do faturamento do adquirente e não comprova o tributo devido pelo fornecedor. Enquanto faltarem os fatos necessários, deve permanecer identificado como estimativa editável, com a origem manual distinta quando alterado pelo usuário.

O trabalho não certifica crédito, não executa apuração oficial e não substitui validação contábil. Nenhuma nota real, credencial ou dado pessoal foi usado.

## Escopo confirmado e correção implementada

Após receber o diagnóstico, o participante escolheu explicitamente **preservar o importador demonstrativo e corrigir a estimativa**. Não se implementou nem se anuncia automatização fiscal via XML nesta entrega.

- `credito-simples.ts` concentra o estado da hipótese, a identificação `estimativa`/`manual` e a leitura com até quatro casas decimais. O percentual padrão foi preservado.
- O campo existente recebeu os selos de origem com as mesmas classes e ícones da consulta. Continua editável, e `Restaurar estimativa` recupera a premissa e sua origem. Uma edição continua manual mesmo quando termina numericamente igual ao padrão.
- Zero digitado é válido; ausência e formato inválido têm estados distintos e bloqueiam o avanço enquanto houver compras de fornecedor do Simples. A prévia intermediária não produz NaN; não há resultado final com o campo obrigatório vazio.
- A explicação deixa claro que os dados atuais não permitem preencher CBS a partir da nota, que a premissa não é universal e que não representa crédito fiscal confirmado. `Como calculamos` identifica corretamente a fonte manual, inclusive quando seu número coincide com o padrão.
- O valor chega às mesmas funções de cálculo, crédito por fornecedor e margem por produto. Não se somou crédito documental ou de ICMS a essa hipótese. Fórmulas, importador, valores dos demais parâmetros e aplicação de crédito apenas ao cenário híbrido foram preservados.
- Não foi criada persistência externa. A edição permanece durante esta consulta em memória; recarregar reinicia a demonstração, conforme os demais controles.

## Validação

Oito testes novos cobrem premissa, origem manual, restauração, zero versus vazio, formatos inválidos, edição nos totais, fornecedor regular, cenário tradicional sem direito ao crédito próprio, projeções de 2027–2033 e margens por produto. A suíte completa passou com **119 testes**. Lint e typecheck passaram. O build de produção gerou as 49 páginas estáticas. Uma falha intermediária de tipos gerados pelo Next.js após a troca de branch foi resolvida pela regeneração durante o build/dev; o arquivo auxiliar `next-env.d.ts` foi mantido igual ao versionado, sem mudança de configuração.

A conferência no navegador em `http://127.0.0.1:3000/plataforma/tributario?aba=consulta` verificou selo de estimativa, edição para 2%, edição para zero, atualização do resumo, bloqueio do campo vazio, restauração e relatório final com origem manual depois de editar e voltar a 1,1625%. Uma revisão independente do diff não encontrou regressões.

Os cenários de **XML real com CBS suficiente ou explicitamente zerada não são implementados nem foram declarados testados**: dependem do importador real que ficou fora do escopo confirmado. Datas históricas testadas representam projeções econômicas, não validação de créditos fiscais de cada período.
