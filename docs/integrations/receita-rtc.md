# Receita RTC: análise de integração

Consulta: 29/11/2026. Decisão desta entrega: preservar o simulador demonstrativo do Prisma. Nenhum motor oficial foi integrado ou executado. Não foram instalados Java, Maven, banco de dados ou serviços externos.

## Fontes e revisões verificadas

Os dois repositórios públicos foram consultados pelo conector GitHub e clonados apenas para pesquisa. A análise usa estes commits de `main`, não o conteúdo futuro dessa branch:

| Projeto | Commit analisado | Versão no pom.xml / changelog | Tag pública consultada |
| --- | --- | --- | --- |
| Regime regular | `0d4b073da96db8d015e50736d1552bbc7623224e` | 1.7.3 | `1.7.3` aponta para `354241487cc78173aa4836084b4a29c4da29d353` |
| Simples Nacional | `a926d5a76095ac0295a6612a9a54db7ffead2396` | 1.0.2 | `1.0.2` aponta para `f90b6525e6d5823e784baecfc6fef0ad2f04b74f` |

As tags e os commits de main são diferentes; a análise foi feita nos commits de main acima. Os hashes das tags foram obtidos por `git ls-remote --tags`, sem testar seus conteúdos.

- [README regular](https://github.com/ReceitaFederal/calculadora-rtc-regime-regular/blob/0d4b073da96db8d015e50736d1552bbc7623224e/README.md), [pom.xml](https://github.com/ReceitaFederal/calculadora-rtc-regime-regular/blob/0d4b073da96db8d015e50736d1552bbc7623224e/pom.xml), [changelog](https://github.com/ReceitaFederal/calculadora-rtc-regime-regular/blob/0d4b073da96db8d015e50736d1552bbc7623224e/CHANGELOG.md).
- [README Simples](https://github.com/ReceitaFederal/calculadora-rtc-simples-nacional/blob/a926d5a76095ac0295a6612a9a54db7ffead2396/README.md), [pom.xml](https://github.com/ReceitaFederal/calculadora-rtc-simples-nacional/blob/a926d5a76095ac0295a6612a9a54db7ffead2396/pom.xml), [controller real](https://github.com/ReceitaFederal/calculadora-rtc-simples-nacional/blob/a926d5a76095ac0295a6612a9a54db7ffead2396/src/main/java/br/gov/serpro/rtc/api/simplesnacional/controller/SimplesNacionalController.java).

Ambos trazem **MIT License**, titular **Copyright (c) 2026 Receita Federal do Brasil**. Os arquivos completos permitem uso, cópia, alteração, distribuição, sublicenciamento e venda, exigindo manter aviso de copyright e permissão nas cópias ou porções substanciais. O software é fornecido sem garantia e com exclusão de responsabilidade. Uma futura distribuição precisa preservar os textos completos, inclusive em código adaptado. A licença não representa homologação do Prisma pela Receita.

Licenças lidas: [regular](https://github.com/ReceitaFederal/calculadora-rtc-regime-regular/blob/0d4b073da96db8d015e50736d1552bbc7623224e/LICENSE) e [Simples](https://github.com/ReceitaFederal/calculadora-rtc-simples-nacional/blob/a926d5a76095ac0295a6612a9a54db7ffead2396/LICENSE).

## Viabilidade e execução real

São aplicações REST Java 25, Spring Boot 4.1.2 e SQLite, com documentação Springdoc/OpenAPI. Não são pacotes JavaScript importáveis pelo navegador. O perfil offline exige `calculadora/db/calculadora-pro.db` gerado por migrações Flyway; SQLite é aberto em modo somente leitura. O Simples depende dos scripts de banco publicados no repositório regular. O Maven Wrapper baixa as ferramentas/dependências pela internet.

Os READMEs documentam geração do banco, `mvnw.cmd clean test jacoco:report`, execução com `mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=offline"` e empacotamento de JAR. O regular usa HTTP 8080; o Simples usa 8082, com contexto `/api`. O Swagger fica em `/api/swagger-ui.html` de cada serviço. Sem banco gerado o perfil offline não inicia.

O ambiente inspecionado responde Java 1.8.0_511, incompatível com Java 25. Não foi feita compilação, migração ou chamada às APIs oficiais. Portanto, **nenhum resultado fiscal oficial foi validado nesta entrega**.

O Prisma atual usa Next `output: 'export'`: o artefato para Netlify contém arquivos estáticos, sem processo Java, API própria ou banco de cálculo. Copiar esses repositórios para `public/`, importar Java no React ou adicionar um arquivo de função não executaria os motores. Executá-los exigiria um serviço externo com runtime Java 25 e base versionada, além de operação e monitoramento. Essa mudança de infraestrutura é incompatível com a entrega estática atual; aplica-se o fallback autorizado pelo usuário.

O [WebSecurityConfig regular](https://github.com/ReceitaFederal/calculadora-rtc-regime-regular/blob/0d4b073da96db8d015e50736d1552bbc7623224e/src/main/java/br/gov/serpro/rtc/config/security/WebSecurityConfig.java) e o [do Simples](https://github.com/ReceitaFederal/calculadora-rtc-simples-nacional/blob/a926d5a76095ac0295a6612a9a54db7ffead2396/src/main/java/br/gov/serpro/rtc/config/security/WebSecurityConfig.java) permitem as rotas no código publicado, sem login HTTP. Isso não prova disponibilidade, credenciais, SLA ou autorização de uso de uma API hospedada por terceiros. O CORS offline padrão é `http://localhost:4200`, configurável por `APP_CORS_ALLOWED_ORIGINS`; o domínio Netlify precisaria de configuração explícita. Não foi adotado endpoint remoto de produção.

## Contratos confirmados

| Serviço | Caminho completo local | Observação |
| --- | --- | --- |
| Regular | `POST http://localhost:8080/api/calculadora/regime-geral` | Rejeita a operação inteira quando há erro |
| Regular | `POST http://localhost:8080/api/calculadora/observabilidade/regime-geral` | Retorna estado e erros por item; HTTP 200 pode conter falhas |
| Regular | `GET http://localhost:8080/api/calculadora/dados-abertos/versao` | Versões publicadas da aplicação/base |
| Simples | `POST http://localhost:8082/api/calculadora/observabilidade/simples-nacional/nao-assistido` | Contrato atual com linha de alíquotas efetivas no corpo |
| Simples | `POST http://localhost:8082/api/calculadora/observabilidade/simples-nacional` | Contrato clássico com alíquotas por item, marcado obsoleto |
| Simples | `GET http://localhost:8082/api/calculadora/simples-nacional/atividades?data=AAAA-MM-DD` | Atividades e vigências |
| Simples | `GET http://localhost:8082/api/versao` | Versão da aplicação, base e ambiente |

Ambos acrescentam `X-CALC-APP-VERSION` e `X-CALC-DB-VERSION` nas respostas de cálculo. O regular requer fatos fiscais por operação/item, incluindo data, UF/município, classificação e NCM/NBS conforme a operação; não se obtém classificação fiscal válida apenas do nome do produto. A documentação regular exige alíquotas nominais informadas para 2027 em diante e classifica esses resultados como `CALCULO_SIMULADO`; conferir também `x-warning-dados-simulados`. Origem oficial do software não transforma uma alíquota fornecida pelo usuário em alíquota oficial.

O arquivo `docs/exemplos.md` do Simples analisado reproduz exemplos do regular. Por isso o contrato do Simples foi conferido nos controllers, DTOs e testes, não inferido desse exemplo.

## Simples tradicional, híbrido e crédito

O [DTO não assistido](https://github.com/ReceitaFederal/calculadora-rtc-simples-nacional/blob/a926d5a76095ac0295a6612a9a54db7ffead2396/src/main/java/br/gov/serpro/rtc/api/simplesnacional/model/input/OperacaoSimplesNaoAssistidaInput.java) recebe data, tipo de documento, regime na nomenclatura do documento, linha `aliquotasEfetivas` e itens. A linha contém fator R/sublimite e pares CBS/IBS dos anexos; são dados fornecidos pelo contribuinte. O contrato não substitui uma apuração completa do DAS a partir de faturamento, folha e histórico.

- Simples pleno: calcular os componentes atendidos pelo serviço Simples com a linha efetiva e classificação corretas. Não somar IBS/CBS regular sobre os mesmos componentes.
- Opção por IBS/CBS regular, chamada de híbrido no Prisma: documentos com CRT 1/2 e `tpRegimeIBSCBS=1`, ou NFS-e com `regApIBSCBSSN=3`, entram em `SOMENTE_RECEITA`. Nesse estado o serviço Simples informa receita, mas não calcula IBS/CBS. Esses tributos exigem o serviço regular. O restante do DAS precisa de apuração própria, discriminada; não se soma o DAS cheio ao IBS/CBS regular.
- Excesso de sublimite e combinações NFS-e têm tratamento separado; não equivalem automaticamente à opção híbrida. A própria enumeração oficial marca uma combinação pendente como hipótese sem confirmação.

Fontes: [regimes](https://github.com/ReceitaFederal/calculadora-rtc-simples-nacional/blob/a926d5a76095ac0295a6612a9a54db7ffead2396/src/main/java/br/gov/serpro/rtc/api/simplesnacional/enumeration/CodigoRegimeApuracaoSimplesEnum.java), [teste SOMENTE_RECEITA e alíquotas](https://github.com/ReceitaFederal/calculadora-rtc-simples-nacional/blob/a926d5a76095ac0295a6612a9a54db7ffead2396/src/test/java/br/gov/serpro/rtc/testesintegracao/simplesnacional/SimplesNacionalNaoAssistidoControllerTest.java).

Para evitar crédito duplicado numa integração futura, cada compra teria identificação, valor do crédito, tributo, origem, elegibilidade e período. Débito de venda, crédito de aquisição e imposto no custo são grandezas distintas. O mesmo crédito pode reduzir o custo para demonstrar margem OU reduzir o tributo líquido no demonstrativo financeiro; a fórmula de resultado precisa garantir uma única dedução econômica. Crédito transferido ao cliente não é crédito próprio da loja. Percentual hipotético de compras com crédito não prova direito fiscal.

## Arquitetura futura proposta, não implementada

1. Manter frontend estático e hospedar os dois serviços Java separadamente, com commits e imagem/artefato fixos. Gerar um snapshot SQLite das migrações regulares e registrar sua versão e SHA-256, validando-o com ambos os serviços antes de liberar atualização.
2. Criar um adaptador de cálculo próprio em serviço externo/BFF, com timeout, limite de itens, validação do contrato e correlação dos erros. Ele orquestraria cada tributo e regime; o frontend nunca trataria erro parcial como resultado completo.
3. Separar fatos fiscais e classificações, resultados do motor Receita e hipóteses comerciais do Prisma. Registrar commit do código, versão da aplicação/base, data de vigência, origem das alíquotas, avisos, entrada e saída para cada resultado. Não registrar dados sensíveis desnecessários.
4. Mostrar resultado oficial executado apenas após chamada bem-sucedida e verificável; preservar o status de simulado quando indicado pelo motor. Exibir claramente as estimativas de preço, margem e DAS residual que continuam próprias do Prisma.
5. Manter MIT e atribuição em distribuições contendo código oficial. Fazer rollout após fixtures de consistência, sem fallback silencioso de resultado fiscal para hipótese.

Nenhum adaptador, serviço, credencial ou variável de ambiente foi adicionado nesta rodada.

## Validação necessária antes de integrar

Os itens abaixo são critérios futuros, não testes executados nem resultados fiscais certificados:

- Executar a suíte oficial em Java 25 com o banco gerado a partir das migrações fixadas; arquivar relatório e versões efetivamente retornadas pelas APIs.
- Reproduzir o caso do teste Simples atual: NF-e, CRT 1, atividade 01, classificação 000001, base 1000,00, CBS 1,1612% e IBS 0,0129%. O teste fonte espera CBS 11,61 e IBS 0,13. Esses valores foram lidos do teste, não obtidos executando a API.
- Reproduzir o teste híbrido CRT 1 + `tpRegimeIBSCBS=1`: esperar `SOMENTE_RECEITA`, item `NAO_CALCULADO`, receita 1000,00 e ausência de base/total CBS do Simples. Ausência de cálculo não equivale a tributo zero.
- Testar regular sem simulação para as vigências atendidas e com alíquotas informadas para 2027; preservar `CALCULO_SIMULADO` e avisos. Incluir erros de classificação, HTTP 422 e HTTP 200 com falha por item.
- Conferir arredondamento por item e total, inclusive HALF_EVEN, soma IBS UF+Município e itens de centavos. A versão 1.7.2 alterou regras de arredondamento: não recalcular os mesmos resultados usando floats do frontend.
- Conferir que o DAS cheio não é acumulado com componentes regulares e que um crédito de compra entra uma única vez no resultado econômico. Comparar motores apenas com mesma base, data, classificação, regime e alíquotas; igualdade com o simulador atual não é critério de validade fiscal.

O trabalho realizado limita-se à inspeção de fontes e requisitos, verificação de revisões/tags/licenças e documentação da decisão. O motor demonstrativo existente foi preservado.
