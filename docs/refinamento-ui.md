# Refinamento visual — 28/11/2026

O posicionamento tributário foi preservado. O refinamento concentrou-se em demonstrar resultados, reduzir repetição e restaurar a assinatura da marca no encerramento.

## Referências inspecionadas

- [Stripe Tax](https://stripe.com/tax): separação entre explicação e interface financeira, hierarquia de totais e ações.
- [Linear](https://linear.app/): superfícies de produto, bordas discretas, contraste e assimetria.
- [Ramp](https://ramp.com/): resultado comercial claro e ação principal reconhecível.
- [Mercury](https://mercury.com/): ritmo editorial, profundidade e encerramento amplo.

As quatro referências foram abertas e observadas visualmente no navegador antes da implementação. Nenhum texto, interface, marca ou asset foi copiado. Impeccable aplicada pelas referências locais, incluindo polish e craft-floor; engine indisponível desde a etapa anterior, sem novas tentativas ou execução de scanners.

## Alterações

- CTA final: o grid anterior renderizava a mídia com largura zero em um breakpoint. A composição agora tem conteúdo à esquerda e triângulo Prisma à direita, em fundo integrado ao campo ambiental. O canvas usa a máscara original da marca, e não a convergência abstrata anterior. O botão tem prioridade de empilhamento, com hit test confirmado no navegador.
- Partículas: ConnectaParticleField e modelo físico preservados. Variante signature é montada perto da viewport. FramingScale do hero passa de 1,12 para 1,18, após solicitação adicional do participante; encerramento usa 1,10. Alternativas estáticas acompanham a proporção. Formação, rotação, repulsão, mola, reconstrução, densidade, DPR e pausas continuam no motor existente. Blob do modelo: 45fe6b8b8a5e28811a1ac82234f45b4793c4a92f.
- XML: fluxograma e disclosure redundantes removidos da rota. A própria demonstração comunica os estágios e mostra custo, mínimo, alvo, contribuição monetária e percentual, além de um link real para fornecedores. O código histórico do diagrama permanece preservado.
- Precificação: resultados aparecem antes das entradas. Alvo tem maior protagonismo; mínimo e mercado são secundários. Composição proporcional da venda distingue aquisição, despesas, tributos e contribuição. Personalizar cálculo e Restaurar exemplo são funcionais. Fórmulas e hipóteses não foram alteradas.
- Fornecedores: caixa, crédito potencial, crédito considerado e custo econômico ficam diferenciados. Seleção e elegibilidade continuam com a lógica anterior. Barras e destaque mudam com o cenário.
- Timeline: menor altura, seleção com contraste e foco inicial em 2027. Datas e fontes oficiais preservadas.
- Planos: resumos com foco em inteligência da empresa ou de mercado; detalhes de funcionalidades são expansíveis. Valores R$ 49,90/R$ 99,90 e identificação de proposta em validação preservados.
- Ritmo e ações: espaçamento consistente, superfícies de produto, ações contextuais discretas e CTA primário azul. Sem simular carregamentos de serviços inexistentes. Nenhuma operação assíncrona fiscal foi adicionada.
- Impressão: conteúdo Reveal forçado a ficar visível, decoração e navegação fixa ocultadas, cores de leitura preservadas nos dois temas. Movimento reduzido mantém a alternativa estática e elimina as novas transições.

## Componentes e arquivos

CTAComposition, HeroComposition, BackgroundSurface, FloatingPillNav, ProcessSequence, FAQ e motor Connecta continuam reutilizados. A análise de preço está em src/components/pricing-lab.tsx. Composição do XML em tax-product-sections.tsx; superfícies em src/app/refinement.css; encerramento em final-cta.tsx/final-cta.css. Idiomas novos em tax-translations.ts.

Sem alterações em backend, banco, autenticação, dashboard, regras fiscais ou motor definitivo. Sem dependência ou asset novo.

## Verificação

Inspeção antes/depois e segunda rodada de refinamento. Viewports de 1440, 1280, 1000, 768 e 390 px, claro/escuro e PT/EN/ES. Conferidos destino do CTA final, interação do canvas, dimensões, ausência do fluxograma, cálculo editável, restauração de exemplo, entrada inválida, planos e overflow horizontal. Física coberta pelos testes existentes e comparação do blob original.

Lint, TypeScript, 27 testes e build estático executados. Sem medição de FPS em aparelho físico, auditoria integral de acessibilidade ou exportação PDF automatizada. Regras de impressão e movimento reduzido revisadas no código; não se declara emulação de preferências do sistema operacional. Nenhum push automático.

Foco por Tab confirmado no primeiro campo do simulador. Entradas com taxas totais de 100% recebem aria-invalid e mensagem de recuperação; contribuição negativa possui explicação explícita. Pares principais da paleta: CTA branco/azul 5,62:1, texto claro 5,83:1, texto escuro 9,07:1 e texto dos fornecedores 8,45:1. Esses pares atendem ao contraste AA para texto normal; não constituem certificação integral da página.

Título solicitado padronizado em aba, Open Graph e Twitter: “PRISMA | Inteligência tributária e precificação para o varejo”. Uma constante compartilhada evita divergência entre títulos; Twitter herda o Open Graph pelo Next. Valores confirmados no DOM. Favicon e arquivos de marca não foram modificados.

## Navegação e FAQ

Estrutura: Início (#inicio), Soluções (#prisma), Como funciona (#como-funciona), Planos (#planos), FAQ (#faq). CTA Começar aponta ao diagnóstico (#analise). Footer e menu mobile usam os mesmos nomes e destinos. Design flutuante, logotipo, controles de idioma/tema e seus tamanhos foram preservados.

A indicação ativa da FloatingPillNav agora acompanha uma linha de leitura abaixo da barra, com scroll passivo, uma medição por frame e atualização após mudanças de tamanho. Evita o viés de proporção do observer anterior em seções curtas. Estilos globais de rolagem suave foram mantidos; os alvos possuem margem adicional de 18 px, somada à compensação global de 88 px. Destinos medidos em aproximadamente 106 px do topo no navegador.

FAQ imediatamente antes do CTA final: eyebrow solicitado, headline “Tudo o que você precisa saber.” e oito respostas breves sobre produto, público, reforma, regime, XML, contador, gestão e planos. Reutiliza o FAQ nativo da biblioteca com slot opcional de indicador; Plus vem da Lucide existente. Linhas divisórias, transição nativa quando suportada e fallback imediato nos demais navegadores. Sem cards por pergunta, garantia de economia ou crédito automático.

Conferidos Enter/Espaço, expansão, tradução em inglês, claro/escuro, fechamento do menu mobile ao navegar, aria-current, compensação dos destinos e ausência de overflow em desktop/mobile. O antigo alvo #duvidas permanece como alias do wrapper. Esta rodada altera somente navegação, footer, FAQ, suas traduções e documentação.
