# Plataforma PRISMA

Plano da área logada (a "parte de dentro" do site). Definido com o responsável pelo produto em 2026-11-28. A landing institucional continua na raiz; a plataforma vive em `/plataforma`.

> **Nesta branch, a plataforma é uma demonstração.** Telas com uma loja, fornecedores, produtos e notas fictícios (`src/lib/demo/`), cálculos no navegador com as mesmas fórmulas da API e nada salvo: recarregar a página volta ao início. Sem login, Supabase nem API, para funcionar dentro da exportação estática da landing. A versão funcional (login, banco, API Kotlin e migrações) está na branch `plataforma-fase-0`, e o restante deste documento descreve essa versão.

## Decisões

| Tema | Decisão |
| --- | --- |
| Objetivo | MVP funcional real, usado por lojas piloto |
| Dados | Supabase (Postgres + Auth), sem banco próprio |
| Backend | API em Kotlin com Spring Boot (`backend/`). O Next.js só renderiza telas e chama a API pelo servidor |
| Lojas | Várias lojas desde o piloto, cada uma isolada por RLS |
| Acesso | Login simples por loja (e-mail e senha no Supabase Auth) |
| Regimes | Simples Nacional, Lucro Presumido e Lucro Real |
| Hospedagem | Next.js na Vercel, API Kotlin num serviço que rode JVM (Render, Railway ou Fly.io), banco e login no Supabase |
| Notas de compra | Upload de XML de NF-e (arquivo ou .zip). Busca na SEFAZ fica para depois: as lojas piloto não têm certificado A1 |
| Catálogo | Criado a partir das notas de compra, identificado pelo código de barras (cEAN); o lojista completa o preço de venda |
| Vendas | Integração com o sistema de caixa (PDV) de cada loja. Pendente: saber quais sistemas as lojas usam |
| Preço de mercado | Média do preço de venda real (vendas das outras lojas), por código de barras, anônima e só com número mínimo de lojas |
| Precificação | Custo completo da nota + despesas variáveis + despesas fixas rateadas + margem desejada |
| Oportunidades | Margem baixa/negativa, preço fora do mercado, fornecedor mais barato, produto parado |

## Arquitetura

```
Navegador ──▶ Next.js (telas, login via Supabase Auth, src/proxy.ts)
                 │  Authorization: Bearer <access token do usuário>
                 ▼
              API Kotlin / Spring Boot (backend/)
                 │  confere o token (ES256, emissor, audiência, papel)
                 │  em cada transação: set local role authenticated + request.jwt.claims
                 ▼
              Postgres do Supabase (RLS por loja continua valendo)
```

- Login, cadastro e confirmação de e-mail seguem no Supabase Auth; a API não guarda senhas.
- Regras de negócio e acesso a dados ficam na API. Erros em Problem Details com o campo `codigo`. Endpoints:
  - `GET /api/loja`, `POST /api/loja`
  - `POST /api/notas` (multipart, campo `arquivos`: .xml ou .zip, até 20 MB e 500 notas), `GET /api/notas`, `GET /api/notas/{id}`
  - `GET /api/produtos`, `PATCH /api/produtos/{id}` (`{"precoVenda": 79.90}` ou `null`)
  - `GET /api/fornecedores`
  - `GET /api/precificacao`, `PUT /api/precificacao/parametros`, `POST /api/precificacao/simulacao`, `PATCH /api/produtos/{id}/margem`
  - `GET /api/tributario`, `PUT /api/tributario/parametros`, `POST /api/tributario/reforma`
  - `GET /api/oportunidades`
  - `GET /actuator/health` (público)
- A API conecta ao banco por um usuário privilegiado, mas em cada transação assume o papel `prisma_app` e publica o usuário em `request.jwt.claims` (`BancoDoUsuario`). As políticas de RLS valem para esse papel; o papel `authenticated` da API REST do Supabase não tem acesso direto às tabelas, então ninguém grava dados pulando as validações da API.
- Importação de NF-e (`LeitorNfe`): só modelo 55, XML sem DTD nem entidades externas, nota precisa ter a loja como destinatária; chave repetida vira "já importada". Produto identificado pelo código de barras (cEAN válido) ou, sem ele, pelo código do fornecedor. Custo completo do item = produto + frete + seguro + outras + IPI + ICMS-ST (com FCP-ST) − desconto; custo unitário = custo completo ÷ quantidade comercial. Créditos de impostos por regime entram na Fase 3.
- Migrações continuam em `supabase/migrations/`.

### Rodar a API localmente

1. Copie `backend/.env.example` para `backend/.env`.
2. No Supabase, em **Connect → Session pooler**, copie host, porta e usuário (`postgres.<ref>`) e use a senha do banco definida ao criar o projeto.
3. Na pasta `backend`: `.\gradlew.bat bootRun` (API em http://127.0.0.1:8080). Testes: `.\gradlew.bat test` (com `backend/.env` preenchido, inclui um teste contra o banco real que desfaz tudo ao final).
4. No `.env.local` da raiz, `PRISMA_API_URL=http://127.0.0.1:8080`.

## Fases

| Fase | Entrega | Situação |
| --- | --- | --- |
| 0 | Saída da exportação estática, Supabase, login por loja, schema com RLS, estrutura da área logada | Entregue |
| 1 | Upload de XML de compra, custo completo por item, catálogo e fornecedores | Entregue (API testada contra o banco; telas sem teste de ponta a ponta no navegador) |
| 2 | Configuração de despesas e margem, preço sugerido, simulador de preço e desconto | Entregue (cálculo testado contra o banco; telas sem teste de ponta a ponta no navegador) |
| 3 | Regime tributário, comparação de fornecedores, cenários IBS/CBS 2027 | Entregue (cálculos testados contra o banco; telas sem teste de ponta a ponta no navegador) |
| 4 | Painel de oportunidades (margem abaixo da meta, prejuízo, compra mais barata) | Entregue |
| 4b | Integração com o caixa, média de mercado, produto parado | Pendente: saber quais sistemas de caixa as lojas usam |
| 5 | Distribuição DF-e na SEFAZ, quando houver certificado A1 | — |

## Pontos de atenção

- Regras de IBS/CBS a partir de 2027 seguem em regulamentação; cálculos devem ser validados por contador antes de orientar decisões.
- A média de mercado usa dados de venda de várias lojas: exige termo de uso aceito pelas lojas (LGPD e sigilo comercial) e piso mínimo de lojas por produto.
- **Regra de texto:** nenhuma tela, alerta ou material diz que a comparação é feita com outras lojas que usam a Prisma. O nome exibido é só "média de mercado".
- O certificado A1, quando vier, precisa ser guardado criptografado e só usado no servidor.

## Configuração do Supabase

1. Crie um projeto em https://supabase.com (região São Paulo).
2. Em **SQL Editor**, rode os arquivos de `supabase/migrations/` em ordem.
3. Em **Project Settings → API Keys**, copie a URL do projeto e a *publishable key*.
4. Copie `.env.example` para `.env.local` e preencha as duas variáveis.
5. Em **Authentication → URL Configuration**, defina o *Site URL* (em desenvolvimento, `http://127.0.0.1:3000`) e adicione `http://127.0.0.1:3000/**` às *Redirect URLs*.
6. Em **Authentication → Email Templates → Confirm signup**, troque o link por `{{ .SiteURL }}/auth/confirmar?token_hash={{ .TokenHash }}&type=email&next=/plataforma/configurar-loja`. Assim a confirmação funciona mesmo que o e-mail seja aberto em outro navegador ou aparelho.
7. Antes de convidar lojas: o envio de e-mail embutido do Supabase só entrega para membros da organização e tem limite baixo por hora. Configure um SMTP próprio (por exemplo Resend ou Amazon SES) em **Authentication → Emails → SMTP Settings**.

Projeto atual: `prisma` (ref `qssnenspnsnoigczrjqr`), região us-east-2. Para produção com lojas do ES, vale recriar em South America (São Paulo) para menor latência.

## Regras tributárias (Fase 3)

Hipóteses editáveis por loja em **Tributário**, todas a validar com o contador:

- **Créditos na compra (sistema atual):** valores sugeridos por regime. Simples não credita; Lucro Presumido credita o ICMS destacado; Lucro Real credita ICMS e PIS/COFINS a 9,25% sobre produto + frete + seguro + outras − desconto. O custo líquido (custo completo − créditos) é o usado em Produtos e na Precificação.
- **Comparação de fornecedores:** última compra de cada produto (mesmo código de barras) em cada fornecedor, pelo custo líquido. Unidades diferentes (CX × UN) não são comparadas automaticamente.
- **Cenários da Reforma:** preço ao consumidor e custo bruto de compra fixos. IBS/CBS por fora: débito = preço − preço ÷ (1 + alíquota); crédito = custo × alíquota ÷ (1 + alíquota) × % das compras com crédito integral. Simples compara o DAS atual com IBS/CBS por fora (mais a parte do DAS que continua); Presumido e Real comparam hoje com IBS/CBS plenos. Alíquotas padrão (CBS 8,8%, IBS 17,7%) são hipóteses, não valores oficiais. Não inclui IRPJ/CSLL, Imposto Seletivo nem regimes específicos.
