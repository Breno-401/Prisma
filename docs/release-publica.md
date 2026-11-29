# PRISMA | Consolidação da primeira versão pública

Data: 28/11/2026. Desenvolvimento em `breno-lapidacao`; integração autorizada pelo participante em `integration/prisma-publica`. O Mateus continua trabalhando e suas próximas alterações serão incorporadas por atualização normal do Git. Nenhum deploy, projeto Netlify ou configuração externa de hospedagem foi executado.

## Resultado editorial e visual

O hero e a física original das partículas do hero e CTA final foram preservados. Foram retiradas da rota as seções repetidas de jornada e abrangência de segmentos; a navegação Como funciona aponta para a demonstração. Textos foram encurtados e CTAs intermediários redundantes removidos. Precificação, composição da venda, créditos dos fornecedores e projeção anual usam detalhes expansíveis sem retirar as ressalvas.

O Monitor foi preservado como seção visível: R$ 80 → R$ 86 de custo (+7,5%), R$ 6 a menos de contribuição por venda, R$ 600 em 100 vendas e preço-alvo estimado de R$ 138,71. A alternância anterior/atualizado é local, sem monitoramento real ou promessa de recuperação.

Prisma Micro e Prisma EPP usam catálogo único em `src/lib/landing-plans.ts`: R$ 49,90/R$ 99,90, indicação de porte, consulta tributária planejada com destaque equivalente e demais funcionalidades em expansão. Os preços e as fórmulas do ROI foram preservados; seu resultado principal continua sendo o saldo potencial após assinatura.

A consulta ocupa a seção existente do XML, com documento fictício de R$ 1.000. Simples tradicional e híbrido sem hipótese de elegibilidade usam crédito zero; híbrido com elegibilidade explicitamente simulada usa R$ 120 contra R$ 300 de débitos do mesmo tributo, restando R$ 180. Não é alíquota oficial ou apuração real. A explicação cotidiana e as premissas separam crédito de caixa, IBS de CBS e porte de regime. A jornada posterior tem quatro passos e encaminha para a demonstração de notas.

A timeline reutiliza ProcessSequence, com uma superfície e linha azul que percorrem a seleção em 340 ms, cores em 300 ms, fade da descrição e espaço reservado. No mobile, duas linhas iguais suportam o deslocamento. Os demais segmentos seguem transições de 300 ms. Teclado e foco foram conferidos.

## Privacidade e tema

Causa do aviso inicialmente ausente: PrivacyNote era apenas um bloco contextual abaixo da dobra, sem apresentação flutuante ou reabertura pelo footer. Não era ocultação por z-index, animação ou overflow. Foi reutilizado o componente e adicionado o estado de aviso/preferências, persistência de ciência e reabertura permanente.

Após a simplificação, o banner do XML saiu e foi substituído pela nota discreta solicitada. O aviso flutuante à direita mede cerca de 131 px de altura no desktop e 180 px no mobile; mantém Entendi, política e preferências como ação secundária. Não há cookies opcionais inventados, botões de consentimento fictício ou modal bloqueante. São persistidos apenas tema, idioma e dispensa do aviso. Políticas e perguntas de proteção de dados permanecem acessíveis.

Primeiro acesso público em claro, preferência explícita preservada. O script anterior à pintura e a opção do adaptador FloatingPillNav usam o mesmo padrão. Outros consumidores da biblioteca mantêm a preferência de sistema. Limpeza das preferências retorna a claro/português. O idioma do documento é português nas rotas da plataforma; voltar à landing restaura a escolha pública sem apagá-la.

## Integração e destinos

Foi realizado fetch e inspecionada a main do Mateus, commit `500fc1659699e022447dc9c121bc5b1770b17dda` (PR #1). Merge local `7fff75c`, sem conflitos. Os 42 arquivos da plataforma entraram com seus commits originais, sem reescrita. O diff desses arquivos em relação à base publicada permanece vazio. Não foram modificados motores internos, autenticação, banco, APIs, migrations ou políticas RLS. package.json, lockfile e configurações do Next também foram preservados.

Destinos centralizados em `src/lib/landing-destinations.ts`:

| Ponto | Rota |
| --- | --- |
| Navbar e planos | /plataforma |
| Hero, ROI e encerramento | /plataforma/oportunidades |
| Consulta: analisar minhas notas | /plataforma/notas |
| Ver demonstração | Âncora da precificação na landing |

A versão integrada é demonstrativa, sem login, com dados fictícios em memória. Não há cliente Supabase, chamadas à API ou necessidade de variáveis secretas nessa versão. Portanto, não houve conexão ou alteração de um projeto Supabase real; isso não representa uma auditoria de RLS da futura operação. O trabalho funcional do Mateus continua sob sua responsabilidade.

O layout raiz recebeu `data-scroll-behavior="smooth"`, conforme a documentação do Next 16 instalada, corrigindo o aviso observado nas transições entre rotas. As âncoras da landing continuam com rolagem natural e compensação da navbar.

## Verificação realizada

- Lint, typecheck, 64 testes e build de produção aprovados. Exportação de 21 páginas, incluindo módulos e sete detalhes de notas fictícias.
- Navegador real em 127.0.0.1:3001: navbar Começar, CTA de oportunidades, CTA de notas, módulos, detalhe da nota e retorno ao site; recarga preserva a rota e não pede login.
- Exportação out/ servida apenas localmente em 127.0.0.1:4173: entrada na plataforma, navegação para notas, recarga de notas e detalhe n-812, retorno à landing, idioma da plataforma e preferência pública restaurada. Console da sessão estática sem erros ou avisos.
- PT/EN/ES e claro/escuro na consulta, planos e Monitor; moeda BRL sem conversão. Cenários tributários zero/zero/120 e saldo 300/300/180 conferidos; ROI Micro R$ 350,10 e EPP R$ 300,10 no exemplo padrão; entradas inválidas e comparação de fornecedores conferidas.
- Privacidade: ausência do registro, exibição, dispensa, recarga, reabertura pelo footer, alteração, limpeza de preferências, teclado, temas, mobile e links institucionais. Aceitar/recusar cookies opcionais não se aplica ao inventário desta versão.
- Viewports desktop 1366×768, 1440×900, 1600×900 e 1920×1080, mais notebook 960×720 e mobile 390×844. Sem overflow horizontal observado. Detalhes abertos podem aumentar a altura naturalmente.
- Em 1366×768, alturas aproximadas: consulta 673 px, fornecedores 620 px, precificação 606 px, Monitor 575 px e ROI 651 px, incluindo padding. No notebook, o CTA do ROI ficou dentro da área de 720 px junto aos controles e resultado.
- Timeline em 960 px: altura constante de 428,9375 px nos quatro períodos. Em mobile/espanhol: 640,75 px nos estados verificados e duas linhas de 102,8 px. Seleção por Tab/Enter e foco visível conferidos.

As capturas locais acompanham a entrega em `outputs/privacy-evidence/`; geometria e tentativa de motion em `outputs/landing-release-evidence/`. São evidências locais, não assets de produção.

## Limites e publicação manual

A engine Impeccable não estava disponível; foram usados contexto, referências locais e inspeção do render. A captura temporal do navegador retornou cinco buffers idênticos apesar da seleção mudar; o recorte também não foi uma prova confiável da região. O revisor independente retornou HOLD/recapture, sem apontar correção material demonstrável de código. Há evidência de estados, geometria, teclado e proteção estática de movimento reduzido; não há homologação temporal normal/reduzida, Lighthouse ou FPS medidos. Essa pendência permanece explícita para avaliação visual, sem alegação de fluidez quantitativa.

Para publicação manual, utilizar Node.js 24, `npm run build` e diretório `out/`, conforme o modo estático do Netlify. A documentação de frameworks lista `NETLIFY_NEXT_PLUGIN_SKIP=true` caso seja preciso desativar o plugin de runtime no build estático. A demonstração não requer variáveis da aplicação ou chaves Supabase. A recarga foi validada em servidor estático local; o ambiente hospedado não foi testado porque o deploy será feito manualmente pelo participante. Não usar fallback genérico de SPA no lugar dos HTMLs próprios das rotas.

Referências: [Netlify — frameworks](https://docs.netlify.com/build/frameworks/overview/), [Netlify — build](https://docs.netlify.com/build/configure-builds/overview/), [Receita Federal — opção IBS/CBS no regime regular](https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2026/setembro/simples-nacional-2027-entenda-os-novos-prazos-e-faca-sua-escolha-com-consciencia-e-tranquilidade/). Os valores da consulta são definidos pelo briefing, não derivados de uma alíquota oficial dessas fontes.

## Arquivos principais

- src/app/layout.tsx, page.tsx, editorial.css e demo-density.css.
- src/components/navigation.tsx, hero.tsx, final-cta.tsx, commercial-sections.tsx, financial-demo.tsx e footer.tsx.
- src/components/tax-credit-consultation.tsx, tax-product-sections.tsx, pricing-lab.tsx, supplier-demo.tsx, landing-roi.tsx e seus estilos exclusivos.
- src/components/privacy-note.tsx, privacy-notice.css, institutional-page.tsx e locale-provider.tsx.
- src/lib/landing-plans.ts, landing-destinations.ts, tax-credit-demo.ts, locale.ts e catálogos de traduções.
- tests/landing-theme.test.mjs, tax-credit-demo.test.mjs, pricing-references.test.mjs, landing-roi.test.mjs, landing-privacy.test.mjs e locale.test.mjs.
- README.md, PRODUCT.md, DESIGN.md e CODEX_ASSISTANCE.md.

## Commits da consolidação

A lista abaixo inclui a contribuição do Mateus e os commits de integração, preservando o histórico. O commit desta documentação aparece no git log posterior à lista.

- 559468f feat: adiciona demonstração da plataforma com dados fictícios (mateusfoice)
- b896aba fix: exibe aviso de privacidade e reabre preferências pelo footer (Breno-401)
- 500fc16 Merge pull request #1 from Breno-401/plataforma (Mateus Alves Costa)
- 365ffea fix: inicia landing no tema claro e preserva escolha do visitante (Breno-401)
- ecccf5e refactor: simplifica narrativa e concentra chamadas comerciais da landing (Breno-401)
- c23f256 feat: centraliza planos Prisma Micro e Prisma EPP na landing (Breno-401)
- 9814ff7 feat: destaca impacto recorrente no Monitor Prisma (Breno-401)
- cff896b style: compacta simulador de retorno para notebooks (Breno-401)
- 0f1df9f style: simplifica avisos de privacidade e remove banner do XML (Breno-401)
- 12103cc feat: adiciona consulta tributária ilustrativa com créditos condicionais (Breno-401)
- 588dbc5 style: compacta demonstrações para a viewport desktop (Breno-401)
- b3bba0f feat: anima timeline tributária e padroniza controles segmentados (Breno-401)
- 7fff75c chore: integra demonstração interna à versão pública da landing (Breno-401)
- 82fd1e8 fix: compatibiliza rolagem suave com navegação entre rotas (Breno-401)
- aaec905 feat: conecta chamadas comerciais à plataforma demonstrativa (Breno-401)
- 328738a fix: preserva idioma da plataforma ao navegar entre idiomas da landing (Breno-401)
