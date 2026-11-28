# PRISMA landing page

## Direção mais recente — refinamento incremental

- [x] Etapa 01: auditar implementação, biblioteca e componente original; relatório em `docs/audits/2026-11-28-hero-particles.md`.
- [ ] Etapa 02: corrigir partículas a partir do ConnectaParticleField original. Depende de aprovação da auditoria.
- [ ] Etapa 03: reconstruir hero com texto curto e símbolo grande, sem diagnóstico, legenda ou diagonal. Depende da validação das partículas.
- [ ] Etapa 04: mover/refinar diagnóstico em seção independente imediatamente abaixo.
- [ ] Etapa 05: auditoria visual final desktop/tablet/mobile e dois temas.

Nenhuma nova alteração de frontend durante a Etapa 01. Aprovação entre as etapas; sem push. Os itens abaixo registram o histórico da implementação anterior e não equivalem à aprovação da nova direção.

Goal: apresentar a inteligência de precificação para lojas independentes de suplementos da Grande Vitória, conforme o refinamento estratégico mais recente de 28/11/2026.

Architecture: Next.js App Router com exportação estática. Conteúdo em server components; navegação mobile, pilares e demonstração em client components. Sem backend, cadastro ou motor definitivo.

Direction: composição editorial clara, tipografia expressiva, prisma em SVG inspirado na marca e seções navy. Sem métricas comerciais inventadas, depoimentos ou endosso institucional.

- [x] Base Next.js/TypeScript/Tailwind, metadados e marca vetorial.
- [x] Navbar FloatingPillNav e seletor original, somente ícones; temas claro/escuro.
- [x] Hero reconstruído conforme correção de direção: “Precifique seus suplementos com inteligência.” / “Proteja sua margem antes de competir no preço.” CTA: “Analisar meus preços” e “Ver demonstração”. Sem paleta exposta.
- [x] Partículas com arquitetura Canvas/mola do breno-web, amostragem da marca, eventos pointer/toque, pausa e SVG estático.
- [x] Mockup de whey com cenários predefinidos, contribuição unitária e volume compensatório; indicador de scroll para a demonstração.
- [ ] Problema: “Seu fornecedor também pode ser seu concorrente.” Prejuízo invisível: “Vender mais não significa ganhar mais.”
- [ ] Quatro pilares especializados e simulação ilustrativa de whey: custo R$80; taxas 8%; preços R$129,90 / R$99,90; contribuições R$39,51 / R$11,91; volume 3,32 vezes.
- [ ] Inteligência de valor: “Nem todo whey de R$ 90 é mais barato que um de R$ 120.” Exemplos ilustrativos com doses, composição e rendimento; sem alegações nutricionais ou equivalência indevida.
- [ ] Público exclusivo de suplementos, diferencial, CTA e footer.
- [ ] Build, tipos, revisão visual desktop/mobile, navegação e acessibilidade.

Verification focus: mobile 360px sem overflow; teclado e foco; navegação sem JS; movimento reduzido; premissas financeiras legíveis; CTAs sem simular produto existente.

Biblioteca consultada: Breno-401/breno-web-library main em 07103a8384e1761e9cb7d2c32bbd1a0bff91ad57. Navbar escolhida: FloatingPillNav. Reveal para entradas pontuais. Efeito original localizado em Breno-401/breno-web, ConnectaParticleLab.tsx e connectaParticleModel.ts (Canvas 2D).

Impeccable 4.11.1 obtida do repositório oficial pbakaus/impeccable para consulta local. Carregador de contexto sem engine instalada e sem acesso de escrita ao cache padrão; referências lidas diretamente, conforme fallback da skill.

Protocolo atual: etapas com avaliação/aprovação conforme instruções mais recentes. Conventional Commits com descrições em português. Nenhum push sem autorização. MVP funcional somente após aprovação explícita da landing atualizada.

Estado: correções de marca, navbar e hero implementadas; aguardam avaliação. Parar antes de novas seções, conforme o pedido mais recente. Indicador específico não encontrado na biblioteca; limitação informada. Desenho do chevron reutilizado do hero original breno-web e animação discreta adicionada localmente.
