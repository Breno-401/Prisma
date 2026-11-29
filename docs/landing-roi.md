# Simulação de retorno econômico da landing

Implementação local em `breno-lapidacao`, a partir de `4def708`. Prévia: http://127.0.0.1:3001/#retorno.

## Experiência

Seção inserida imediatamente antes de `CommercialPlans`, preservando FAQ, CTA final e partículas. A pergunta fornecida pelo participante foi mantida: “Quanto a Prisma poderia devolver ao seu negócio?”. Controles editoriais à esquerda e demonstrativo financeiro à direita; em telas pequenas a sequência é título, controles, resultado e ressalva.

Reutilização direta dos componentes vendorizados da breno-web-library: `CTAComposition` (`media`) e `BackgroundSurface` (`clean`), sem editar suas fontes. `LandingValue`, `ButtonLink`, localização e controller de entrada existentes completam a composição. Uma regra exclusiva de ROI neutraliza a ordenação mobile de mídia da biblioteca. Não há novas dependências ou assets.

Referências visuais consultadas em navegador: Ramp e sua calculadora de economia, Stripe, Mercury e Linear. A aplicação usa hierarquia editorial, valores expressivos, divisórias e representação proporcional, preservando tipografia e cores Prisma; não reutiliza depoimentos, métricas comerciais ou resultados desses sites.

## Cálculos e transparência

`src/lib/landing-roi.ts` é um modelo ilustrativo exclusivo da landing, separado dos motores da aplicação interna. Valores monetários calculados como centavos inteiros:

- Contribuição mensal = unidades × melhoria por unidade.
- Saldo mensal = contribuição − assinatura.
- Saldo anual condicionado = saldo mensal × 12.
- Unidades de equilíbrio = teto(assinatura / melhoria); sem melhoria, não há quantidade finita de equilíbrio.

| Plano, com 200 unidades e R$ 2,00 de melhoria | Contribuição | Assinatura | Saldo mensal | Saldo anual | Unidades |
| --- | --- | --- | --- | --- | --- |
| Prisma Micro | R$ 400,00 | R$ 79,90 | R$ 320,10 | R$ 3.841,20 | 40 |
| Prisma EPP | R$ 400,00 | R$ 149,90 | R$ 250,10 | R$ 3.001,20 | 75 |

Trocar o plano mantém a hipótese editada; isso não presume resultados reais equivalentes. O gráfico usa contribuição como base quando ela cobre a mensalidade; em déficit, usa a assinatura como base e distingue parcela coberta e falta. Resultados negativos mantêm o mesmo protagonismo e texto explícito. Equilíbrio não é apresentado como ganho.

Campos vazios, negativos, quantidades fracionadas, precisão monetária além de centavos e valores não finitos produzem estado de recuperação. Limites explícitos: 1.000.000 de unidades/mês e R$ 10.000,00 por unidade. Os máximos dos sliders expandem ao digitar valores válidos maiores, preservando a sincronização. Esses limites mantêm os cálculos em inteiros seguros. A tecla de seta funciona nos controles nativos; “Restaurar exemplo” recupera valores, escalas e plano.

CTA “Descobrir minhas oportunidades” aponta para `#analise`, a demonstração ilustrativa existente nesta worktree. O texto próximo esclarece que não há cadastro nem contratação nesse destino. A contribuição não é atribuída automaticamente à Prisma, e a ressalva financeira integral do briefing aparece ao fim da seção. Valores permanecem em reais nos três idiomas.

## Verificação

- `npm run lint`, `npm run typecheck`, `npm test` e `npm run build` passaram; suíte com 40 testes, incluindo seis cenários matemáticos e uma regressão para a origem das parcelas na animação.
- Navegador: desktop 1280px e mobile 319px, temas claro/escuro, resultados dos dois planos, zero, campo vazio, valores máximos, reset e teclado no slider. Sem overflow horizontal na seção nas larguras observadas; o valor monetário máximo permanece inteiro e legível no campo mobile.
- Traduções PT/EN/ES renderizadas e cobertura das mensagens verificada pela suíte. CTA conferido chegando a `#analise`.
- Entradas integradas ao observer existente; valores exatos são imediatos, com realce finito. Barras crescem a partir de sua posição proporcional. Preferência por movimento reduzido mantém valores e gráfico estáticos; testes e revisão de código cobrem essa saída.
- Revisão independente Impeccable: aprovada no escopo de fonte, acessibilidade estrutural e clareza financeira, após a correção da ordem mobile. A engine Impeccable estava indisponível nesta sessão; foram usadas referências locais, navegador e testes. Não foram produzidos filmstrips normal/reduced nem medições de FPS; não há certificação temporal ou de desempenho por dispositivo físico.

## Isolamento e integração futura

Mudanças limitadas à rota pública, componentes/modelo/traduções da landing, testes e documentação. Nenhuma alteração em autenticação, Supabase, dashboard, dependências, lockfiles, layout raiz, estilos globais ou configuração Next. Motor e inicialização das partículas preservados.

Conferência remota ao concluir: `main` em `a5973f0`; nova `plataforma` em `559468f` possui ancestral comum `a5973f0` e um commit adicional com 42 arquivos próprios da plataforma. Nenhum desses caminhos coincide com os arquivos desta rodada. A branch `plataforma-fase-0` permanece em `a02307c`; não foi integrada nem modificada. Esta comparação não substitui validação conjunta de rotas e build após uma futura integração. Nenhum merge, rebase ou push foi realizado.

Commits feitos com Author e Committer `Breno-401 <brenin401@gmail.com>`, identidade confirmada pelo participante. Assistência do Codex registrada separadamente em `CODEX_ASSISTANCE.md`.
