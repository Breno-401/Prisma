# Comunicação, movimento e transparência da landing

Base `09039e4`, worktree dedicada, branch `breno-lapidacao`. Implementação exclusiva da landing pública. Não houve merge, rebase, push ou alteração do histórico. Autoria e committer verificados como `Breno-401 <brenin401@gmail.com>`.

## Comunicação comercial

Do commit `a3313ef7c26ad31404720c1995d41e429f7c4232` foi recuperado somente o conceito de oportunidades econômicas, sem restaurar arquivos ou código antigo. O hero pergunta “Quanto dinheiro sua loja está deixando na mesa?”, com o trecho final em azul. Subtítulo, descrição e slogan seguem o briefing. HeroComposition, geometria, tamanho, motor e formação das partículas foram preservados.

CTAs existentes passaram a corresponder ao momento da jornada: diagnóstico no hero, demonstração secundária, explorar XML, comparar compras, conhecer empresa/mercado nos planos e oportunidade após o resultado do ROI. A comparação de compras aponta aos controles da própria simulação. O fim das demonstrações oferece um link textual ao retorno; o bloco tributário oferece um link ao impacto nos preços. “Simular meus preços” identifica os controles já abertos, evitando um botão redundante.

Todos esses destinos são demonstrações ilustrativas nesta worktree. O Intelligence não simula uma pesquisa regional operacional: seu destino mostra cenários fictícios, identificados como tais. Não foram criadas promessas de lucro, redução fiscal ou equivalência de resultado entre planos. Mensalidades de R$ 49,90/R$ 99,90 e fórmulas permanecem inalteradas. Metadados específicos da landing foram atualizados em `src/app/page.tsx`, sem editar o layout raiz.

## Diagnóstico e correção do movimento

Problemas confirmados na fonte:

1. Elementos permaneciam totalmente visíveis até o observer disparar uma animação começando em opacidade baixa. Faltava preparar o estado anterior à entrada.
2. Alguns blocos e seus descendentes recebiam entradas simultâneas. Exemplos: monitor com título interno e composição financeira com partes internas. A soma de deslocamentos dificultava uma entrada consistente.
3. `monitor-preview` podia receber uma entrada e outra animação disparada pelo MutationObserver de estado, ambas escrevendo `transform` no mesmo elemento. `LandingValue` deslocava cada número em 5px ao editar valores.
4. O controlador mantinha um listener de scroll/rAF para deslocar canvas ambiental e fundo do encerramento, lendo dimensões durante a navegação. Esse parallax era decorativo; não havia parallax de textos na implementação inspecionada.

Não foram encontrados reinícios do observer a cada edição: o efeito já montava uma vez e usava WeakSet. Não se atribui ao parallax, isoladamente, a causa de todos os tremores. As medições disponíveis não permitem essa conclusão.

O controlador agora prepara apenas os elementos abaixo da viewport em layout effect, usa um único dono de entrada por cadeia de ancestrais e observa uma vez. A entrada usa 20px, 600ms, easing `cubic-bezier(0.22, 1, 0.36, 1)` e stagger de 80ms, limitado a 240ms. Ao terminar, o estado de entrada é removido e o conteúdo volta ao CSS estático. O scroll não controla a posição dos elementos. Conteúdo já apresentado na viewport fica visível ao recarregar no meio da página.

O parallax e seu listener foram removidos. As estrelas continuam com o movimento próprio do motor original; o enquadramento estático do fundo permanece. Os símbolos triangulares, repulsão, reconstrução, rotação e proteção contra flash permanecem intactos. Números atualizam imediatamente e recebem apenas um realce de cor de 220ms. Barras preservam a origem e proporções calculadas. Foco, documento oculto, impressão, preferência por movimento reduzido e cleanup finalizam ou removem efeitos.

Foi reutilizado o padrão de observer/entrada única do Reveal da biblioteca por meio do adaptador da landing. A implementação vendorizada não foi alterada. Institucionais são páginas de leitura sem o controlador de scroll; o aviso contextual do XML participa da entrada pública.

## Privacidade implementada

Inventário na fonte da landing e dos componentes vendorizados utilizados:

| Recurso | Uso efetivo | Persistência |
| --- | --- | --- |
| `prisma-theme` | Preferência claro/escuro; inicialmente tema do sistema | localStorage até limpeza |
| `prisma-locale` | Preferência PT/EN/ES; padrão português | localStorage até limpeza |
| Valores dos simuladores | Estado local para cálculos ilustrativos | Memória da página |
| Máscara das partículas, fontes e imagens | Assets locais do projeto | Cache normal do navegador |

Não foram encontrados analytics, pixels, cookies opcionais ou transmissão das entradas financeiras a serviços externos. A resposta HTTP local inspecionada não apresentou `Set-Cookie`. Não foi feita auditoria da hospedagem final nem da aplicação interna. Por isso não foi criado banner com categorias de consentimento inexistentes.

Foram adicionadas `/privacidade`, `/cookies` e `/termos`, em PT/EN/ES, com navegação para a landing, sumário, temas e links no footer. “Preferências de privacidade” leva ao controle real em `/cookies#preferencias`. O botão remove somente as duas chaves da landing; não usa `localStorage.clear()` e não altera sessões de outros módulos. Depois da remoção, a interface permite recarregar para aplicar tema do sistema/idioma padrão. Voltar a escolher uma preferência na navbar volta a gravá-la.

O aviso com escudo junto ao XML informa que notas podem conter dados pessoais e informações comerciais confidenciais, e que a demonstração não recebe arquivos reais. Foram acrescentadas três perguntas de dados/exclusão/compartilhamento ao FAQ, mantendo uma única resposta existente sobre o contador. Não há upload real ou integração com IA acrescentados.

As políticas são preliminares e distinguem operação existente, compromissos futuros e pendências. A descrição dos direitos considera as condições e exceções de retenção da [LGPD, arts. 16 e 18](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm). A abordagem de cookies foi informada pelo [guia oficial da ANPD](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia_orientativo_cookies_e_protecao_de_dados_pessoais), sem alegação de certificação ou conformidade integral.

## Validação e limites

Lint, typecheck, 44 testes e build de produção foram executados. Há testes de entrada única, ausência de listener de scroll no controlador, supressão de animações aninhadas, recarga intermediária, fallback sem observer, movimento reduzido, proporção das barras, limpeza seletiva de preferências e tradução integral das políticas. Os testes existentes dos modelos financeiros e das partículas foram preservados.

A inspeção visual cobriu hero desktop/mobile, políticas nos dois temas, leitura mobile a 319px, PT/EN/ES, idioma persistido após recarga, limpeza acionada por teclado e recarga sem o status anterior. Foram conferidos links institucionais e retorno à landing, destinos comerciais, edição de preço e rolagem em ambos os sentidos em desktop. Os números permaneceram legíveis e sem deslocamento no estado final observado.

Limitação material de movimento: um instrumento local temporário usou requestAnimationFrame e PerformanceObserver para frame intervals, layout shifts e long tasks. Amostras ficaram próximas de 1000ms e a automação apresentou timeouts tanto no controlador antigo quanto no corrigido e ao desativar parallax. Os dados brutos estão em `docs/motion-stability/observations.json`; não constituem benchmark de produção nem demonstram melhoria de FPS. O instrumento foi retirado da aplicação entregue.

Não foram obtidos filmstrips comparáveis normal/reduced ou gravação completa de toda a matriz desktop/mobile. A revisão independente Impeccable não encontrou defeito material na fonte, mas retornou **recapture** para a aprovação visual temporal: essa verificação permanece pendente. Não se declara fluidez medida, ausência de long tasks ou estabilidade certificada em dispositivos físicos. A engine Impeccable estava indisponível; referências locais, inspeção em navegador e testes foram usados.

## Pendências fora da landing

- Definir identificação do controlador, CNPJ quando aplicável, contato privado e eventual encarregado; nenhum dado institucional foi inventado.
- Validar bases legais por finalidade, contratos com prestadores, hospedagem, logs, prazos de retenção e transferências internacionais.
- Implementar e validar na operação real controles de acesso, isolamento de empresas, minimização, retenção/exclusão, atendimento a titulares e resposta a incidentes. Esta rodada não avalia essas configurações da aplicação interna.
- Antes de tratar XML real, aprovar os destinos, contratos e salvaguardas dos serviços utilizados; não enviar a IA/APIs não autorizadas.
- Projetar inteligência regional que preserve dados, margens, fornecedores e estratégias de outros clientes; não apresentar essa proteção futura como já implementada.
- Revisar juridicamente políticas e condições comerciais antes da operação. Publicar políticas não equivale a implementar todos os requisitos da LGPD.
- Capturar e revisar temporalmente slow/fast scroll, retorno, reload intermediário, interrupção, simuladores e reduced motion em um ambiente de navegador com medição confiável.

Nenhum arquivo de backend, Supabase, autenticação, banco, dashboard, dependências, lockfile, estilos globais ou layout raiz foi modificado. Conferência remota: `main` continua em `a5973f0`; `plataforma` em `559468f`, com caminhos próprios sem sobreposição com esta rodada. Integração e validação conjunta continuam separadas.
