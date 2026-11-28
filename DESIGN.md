# Sistema visual atual da PRISMA

Documento da base, navbar e hero implementados. Outras seções ainda dependem de avaliação e aprovação.

O hero abaixo descreve o estado atual auditado, não a direção já aprovada para a próxima implementação. O novo briefing exige separar o diagnóstico do hero e corrigir primeiro a fidelidade das partículas; ver `docs/audits/2026-11-28-hero-particles.md`.

## Identidade preservada
Símbolo triangular facetado reconstruído em SVG a partir da referência fornecida. Wordmark PRISMA sólido, com A convencional; sem detalhe inclinado ou símbolo inserido nas letras. Manrope Variable auto-hospedada pelo pacote Fontsource.

## Tokens semânticos

| Token | Claro | Escuro | Uso |
| --- | --- | --- | --- |
| `--paper` | `#F5F7FB` | `#07101F` | Fundo principal |
| `--surface` | `#FFFFFF` | `#0E1C33` | Superfícies e menu |
| `--ink` | `#07152F` | `#EDF4FF` | Texto principal |
| `--muted` | `#53617A` | `#A4B4CE` | Texto secundário |
| `--accent` | `#0657F9` | `#8EBCFF` | Ênfase e foco |
| `--line` | `#D9E1ED` | `#293A54` | Separadores |
| `--soft` | `#EAF0FF` | `#172C4C` | Item ativo |

Cores de marca: navy `#07152F`, azul `#0657F9`, ciano `#06B6F0`, ice `#A5D8FF`. A faceta esquerda usa azuis mais luminosos no tema escuro.

## Tipografia, layout e controles
Manrope para títulos e corpo; títulos fluidos, tracking mínimo de −0,04em. Conteúdo limitado a 1248px com margens adaptativas; corpo de 16px. Botões com altura mínima de 52px. Toggle com 44×44px, somente sol/lua, nome acessível preservado.

## Navbar reutilizada
FloatingPillNav da biblioteca, indicador ativo, observação de seções, menu mobile e Escape preservados. Aplicação compacta, com cerca de 54px no desktop. Tokens `--floating-pill-*` adaptam a marca. Painel mobile abaixo de 64rem; links somente para alvos implementados.

## Temas e movimento
Preferência em `prisma-theme`; sem valor salvo, usar preferência do sistema. Script no head define `data-theme` antes da pintura. Transições do componente original por 300ms. Movimento reduzido preserva conteúdo, estados e foco, substituindo partículas por SVG estático e removendo a animação do indicador.

## Hero de produto
Headline, complemento, subheadline e duas ações à esquerda. Partículas formando a marca acima e atrás do mockup à direita. Campo diagonal azul discreto sustenta essa composição. A paleta permanece apenas nesta documentação.

Mockup com aquisição, taxas variáveis e comparação de dois preços/contribuições. Radios nativos permitem alternar o comentário explicativo. Valores tabulares; âmbar reservado à queda de contribuição. Identificação de simulação e concorrente hipotético sempre visíveis.

No mobile, mensagem e ações precedem a composição de partículas/mockup. Indicador de scroll após a mensagem leva à comparação. Não há seção nova além do hero.

## Partículas
Canvas 2D com 1200 ou 2600 pontos, DPR máximo 2, frequência adaptada à capacidade reportada. Mola de dispersão reutilizada do projeto breno-web. Pontos amostrados das mesmas coordenadas das facetas do SVG. Pausa fora do viewport, com documento oculto, pelo controle ou com movimento reduzido. Eventos pointer incluem toque, cancelamento e soltura; rolagem vertical permanece permitida.

## Conteúdo e estado
Posicionamento exclusivo em lojas de suplementos da Grande Vitória. A rota atual apresenta o hero SaaS e o mockup conceitual. Análise real e novas seções dependem de etapas posteriores aprovadas.
