# Correção da estimativa de CBS do fornecedor do Simples

**Registro histórico:** após esta entrega, o participante pediu substituir o tratamento separado pelo mesmo preenchimento automático dos demais campos, usando as notas mockadas. O comportamento atual está descrito em `docs/credito-cbs-simples.md`; este plano registra a intervenção anterior.

> **For agentic workers:** executar nesta sessão, seguindo superpowers:executing-plans e testes antes da implementação.

**Goal:** distinguir estimativa de preenchimento manual e preservar seus efeitos no simulador, sem alegar leitura fiscal inexistente.

**Architecture:** manter `Campo`, estado React em memória e motores atuais. Isolar somente o estado e leitura do percentual em um módulo puro testável. Não alterar o importador demonstrativo.

**Tech Stack:** TypeScript, React, Next.js e node:test existentes, sem dependências novas.

**Spec:** solicitação do participante, resposta de escopo em 29/11/2026 e `docs/credito-cbs-simples.md`.

## Global Constraints

- Trabalhar em `plataforma-profissional`; push normal somente para essa branch, sem merge na main.
- Preservar importação fictícia, demais campos, fórmulas e identidade visual.
- Nenhum crédito fiscal confirmado ou alíquota universal; dados ausentes não são zero.
- Edições duram na memória da consulta, conforme a arquitetura existente, sem criar banco ou armazenamento de dados fiscais.
- Autor e committer: `Breno-401 <brenin401@gmail.com>`; manter declaração de IA.

## Review Focus

- Edição para o mesmo percentual padrão deve continuar sendo manual.
- Percentual zero deve chegar aos cálculos, sem voltar silenciosamente ao padrão.
- Campo vazio/inválido deve bloquear o avanço; prévia numérica não deve produzir NaN.
- O crédito não pode reaparecer no cenário tradicional nem afetar compras de fornecedor regular.
- Histórico de 2026 projetado para 2027–2033 continua uma hipótese, sem crédito documental retroativo.

### Task 1: Estado da hipótese e regressões

**Files:** criar `src/tributacao/credito-simples.ts` e `tests/tributacao-credito-simples.test.mjs`.

**Interfaces:** `creditoSimplesInicial()`, `editarCreditoSimples(valor: string)`, `lerCreditoSimples(estado)`; origem `estimativa`/`manual`, percentual válido em [0,100] com até quatro casas. Ausente retorna null; inválido retorna undefined.

- [x] Escrever testes do estado real e cenários financeiros: estimativa, edição, mesmo valor, zero, vazio, inválidos, fornecedor regular, tradicional, anos projetados e margem por produto.
- [x] Executar para confirmar falha antes do código: o módulo novo ainda não existia.
- [x] Implementar módulo mínimo e executar novamente: oito testes passaram.

### Task 2: Integração sem redesenho e publicação

**Files:** modificar `src/tributacao/simulador.tsx`, `docs/credito-cbs-simples.md` e `CODEX_ASSISTANCE.md`.

- [x] Integrar estado, leitura, validação, selo e restauração da estimativa no campo existente; corrigir origem também em Como calculamos.
- [x] Conferir no navegador o selo, edição, zero, restauração e bloqueio do vazio, sem dados reais.
- [x] Executar suíte completa (119 testes), lint, typecheck e build. Rever diff completo e obter revisão independente sem achados.
- [x] Atualizar fetch, verificar concorrência e compatibilidade com main sem modificar main: main é ancestral da branch e a base remota não mudou durante o trabalho.

Publicação: commit descritivo e push normal para a branch do Mateus, com confirmação do hash remoto no relatório final desta entrega. Não fazer merge na main.
