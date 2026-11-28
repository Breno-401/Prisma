# CTA de retorno econômico — plano

Brief: attachment 718d2a31-c573-4399-a58f-03dc06a3e8ec. Extensão da identidade existente, sem redesign. Branch breno-lapidacao, base 4def708, worktree dedicada.

Composição escolhida: pergunta comercial fornecida pelo participante, controles editoriais à esquerda, interface de contribuição/assinatura/saldo à direita. Reutilizar CTAComposition em modo media, BackgroundSurface, LandingValue, seleção nativa e controller de movimento existentes. Número principal é o saldo após assinatura; resultados negativos recebem o mesmo destaque. CTA para #analise, identificado como demonstração ilustrativa. Sem promessa de ganho real, contratação ou equivalência dos resultados entre planos.

Motion thesis: sliders alteram hipóteses e a parcela destinada à assinatura; números finais imediatos, realce curto e barras proporcionais por transform. Entradas únicas coordenadas, sem novos loops; reduced motion e falha visível herdados. Preservar física e correção de flash dos símbolos.

- [x] Testar e implementar src/lib/landing-roi.ts: matemática em centavos, cenário dos dois planos, zero, saldo negativo, entradas inválidas e limites seguros. Commit específico.
- [x] Criar landing-roi.tsx/css e mensagens localizadas; inserir antes de CommercialPlans, integrar receitas de entrada ao controller existente sem tocar a aplicação interna. Campos e sliders sincronizados, plano nativo e CTA real da demonstração.
- [x] Verificar referências visuais e implementação em navegador, claro/escuro e desktop/mobile; revisar resultados, teclado, cenários sem benefício e estabilidade. Revisão independente Impeccable no escopo de código disponível; corrigir achados materiais.
- [x] Lint, typecheck, testes, build, diff, autoria/committer Breno-401 <brenin401@gmail.com>, documentação de IA e commits. Sem merge/rebase/push, dependências ou alterações nos helpers tributários existentes.
