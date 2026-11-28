# Lapidação isolada da landing

Branch de trabalho: breno-lapidacao. Base: a5973f014cf61f7e08ed987b9024b154f5c171d6, publicada por solicitação explícita na main. Worktree separada; checkout original preservado. A branch feat/landing-final-polish criada inicialmente permanece preservada.

## Direção de movimento

- Momento focal: entrada coordenada do conteúdo, ação comercial e assinatura triangular no encerramento. Motor, geometria, enquadramento e interação dos símbolos não serão modificados.
- Continuidade: demonstrações entram como unidades; a leitura de títulos antecede painéis. Timeline e planos usam pequenos escalonamentos, sem repetir a mesma animação em todos os elementos.
- Feedback: valores monetários mudam imediatamente e recebem apenas realce transitório; barras explicam proporções. Não serão mostrados números intermediários que possam parecer resultados fiscais ou cálculos reais.
- Profundidade: parallax limitado à camada ambiental e à iluminação decorativa, somente em desktop com ponteiro preciso. Sem deslocamento contínuo de texto, controles ou valores.
- Orçamento: observer compartilhado, entradas únicas, animações finitas de 400–700 ms e 12–24 px. Rolagem passiva com um frame agendado por evento; nenhum loop adicional em repouso. Mobile reduz intensidade. Movimento reduzido mantém tudo visível e elimina deslocamentos.
- Falha segura: estado inicial visível; animações começam apenas ao entrar na viewport e não deixam conteúdo permanentemente oculto. Foco, impressão, troca de preferência e interrupções encerram animações pendentes.

## Recursos e isolamento

Reaproveitar SectionTransition da biblioteca e contratos de movimento do Reveal existente, sem alterar componentes compartilhados. Mudanças novas ficam na página pública e em arquivos exclusivos da landing. Não alterar package.json, lock, globals.css, layout raiz, Next config, env, Supabase, APIs, autenticação, regras fiscais ou helpers de precificação.

Referências visuais visitadas durante esta rodada: Linear, Stripe, Apple, Vercel e Mercury. Observados fluxo de rolagem, superfícies, sequenciamento e navegação; sem copiar interfaces ou assets.

## Coordenação com a plataforma

Na conferência inicial, main remota estava em b325a94 e plataforma-fase-0 em 79d1409, com mudanças do Mateus em autenticação, Supabase, configurações, dependências e navigation.tsx. A comparação do GitHub não encontrou ancestral comum devido à base anterior à correção de autoria. Nenhuma integração foi tentada. A main foi então atualizada por push normal para a5973f0, conforme nova autorização do usuário, permitindo criar novas branches a partir dessa base.

O Git do sandbox não conseguiu autenticar o fetch via Schannel. Branches e commits foram conferidos pelo conector GitHub. O push autorizado usou o Git do usuário com reconhecimento temporário deste checkout específico, sem alterar safe.directory global. A ferramenta integrada de worktree não reconheceu o checkout; worktree criada com Git e utilizada por caminho explícito. Nenhuma configuração de segurança global foi alterada.

## Implementação e verificação

- `0aea3a6`: entradas únicas, sequência do encerramento, barras, profundidade decorativa e transição de superfície. `SectionTransition` original reutilizado sem modificar a biblioteca; física dos símbolos preservada.
- `dfbd811`: realce de valores alterados nos exemplos públicos. Os valores finais são renderizados imediatamente, sem contadores intermediários ou mudança nos cálculos.
- Arquivos centrais: `src/components/landing-motion.tsx`, `landing-motion.css`, `landing-value.tsx` e `src/app/page.tsx`. Adaptações pontuais em `financial-demo.tsx`, `pricing-lab.tsx`, `supplier-demo.tsx` e `tax-product-sections.tsx`.
- `npm run lint`, `npm run typecheck`, `npm test` (27 testes) e `npm run build`: concluídos com sucesso. `git diff --check` sem erros. Nenhuma dependência, configuração compartilhada, regra tributária ou arquivo da plataforma interna alterado.
- Inspeção em navegador nos tamanhos 1920, 1440, 1280, 768 e 390 px; temas claro e escuro incluídos na rodada. Rolagem completa em desktop, controles financeiros, âncoras, teclado do FAQ e menu mobile conferidos. Os cenários mantêm os resultados de referência e não foi observado transbordamento horizontal nas larguras verificadas.
- Revisão independente de movimento pelo procedimento Impeccable encontrou falta de reação à mudança de movimento reduzido durante o realce de valores. Corrigida com `matchMedia` nativo e listeners removidos no cleanup; segunda revisão de código confirmou a correção. O movimento de entrada permanece visível mesmo sem observer ou animações.
- Limites: não foram produzidas filmagens temporais comparativas de movimento normal/reduzido nem medições de FPS em aparelho físico. A engine do Impeccable não estava disponível; foram utilizados seus documentos e revisão direta, sem alegar execução de scanner.

Na conferência final, a main remota continuava em `a5973f0` e `plataforma-fase-0` em `79d1409`. Não houve novo push, merge ou rebase. A branch anterior do Mateus precisa ter sua base alinhada antes de uma futura integração; essa resolução permanece fora desta alteração.

Prévia local da branch: http://127.0.0.1:3001/. A versão publicada anteriormente permanece na main, no checkout original.
