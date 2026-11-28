# Inicialização dos símbolos de partículas

Correção exclusiva do flash inicial do hero e CTA final. O fallback SVG era enviado pelo servidor com opacidade 1 e desaparecia somente quando `data-shape-source` era preenchido após o carregamento da máscara. O canvas já avançava a formação e a rotação enquanto invisível, antes de a máscara estar pronta.

## Correção

- Fallback invisível no CSS inicial, antes da hidratação. Exibido apenas por falha real do canvas/máscara, preferência de movimento reduzido ou JavaScript desabilitado (`noscript`). A imagem existente foi preservada.
- Estado inicial `loading` no HTML; transição para `ready` somente após fetch, decodificação, criação dos alvos e primeiro desenho efetivo. Estado `fallback` em falhas de rede, imagem, leitura dos pixels ou contexto canvas indisponível.
- A formação Prisma e a rotação aguardam a máscara. O primeiro desenho mantém os pontos iniciais e o modelo original; a superfície do canvas surge em 280 ms. Esse tempo é apenas a transição visual, não determina prontidão do motor.
- Cleanup aborta o carregamento e limpa os marcadores antigos. A assinatura final usa o mesmo componente e mantém seu carregamento próximo da viewport.
- Dimensões, paddings, enquadramento, máscara, densidade, forças, repulsão, reconstrução e interação não foram alterados. `connectaParticleModel.ts` mantém o blob Git `45fe6b8b8a5e28811a1ac82234f45b4793c4a92f`.

## Verificação

Lint, typecheck, 31 testes e build aprovados. Quatro casos adicionais exercitam o ciclo real do componente com canvas/rede controlados: máscara lenta em 390/1280 px, movimento reduzido e troca de preferência, além de falhas de canvas/rede/decodificação. O sampler e o modelo físico usados nos testes são os reais; o parser XML do navegador é substituído no ambiente Node.

No navegador: primeiro acesso, recarregamento e estados antes/depois da inicialização conferidos; temas claro/escuro, desktop 1280 px e prévia mobile existente de 319 px. Fallback com opacidade 0 durante a espera e após `ready`; containers mantiveram 460 px em desktop e 320 px na prévia mobile. Ambos os símbolos chegaram a `ready` e conservaram a formação visível.

Um proxy temporário de QA atrasou somente a máscara SVG em 20 segundos. A aplicação ativa manteve o fundo durante a espera, e o CTA apresentou partículas depois do carregamento; o símbolo do hero aguardou voltar à viewport para desenhar. O proxy foi desligado e não integra a aplicação. Isso simula atraso da máscara, não todas as condições de uma rede móvel física. Não houve emulação visual da preferência reduzida no sistema operacional; esse caminho foi conferido pelo código, CSS e teste de mudança de preferência.

Skill Impeccable aplicada pelas referências existentes de polish/craft-floor, preservando a composição aprovada. Nenhuma nova execução de engine/scanner foi alegada. Não foram alteradas outras seções, configurações compartilhadas ou a aplicação interna.
