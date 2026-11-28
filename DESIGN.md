# Sistema visual atual da PRISMA

Documento da base implementada; não descreve hero ou seções que ainda não existem.

## Identidade preservada
Símbolo triangular facetado reconstruído em SVG a partir da referência fornecida. Wordmark PRISMA e assinatura “inteligência de precificação”. Manrope Variable auto-hospedada pelo pacote Fontsource, sem requisição a serviços de fontes no carregamento.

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
FloatingPillNav da biblioteca, indicador ativo, observação de seções, menu mobile e Escape preservados. Tokens `--floating-pill-*` adaptam a marca. Painel mobile abaixo de 64rem.

## Temas e movimento
Preferência em `prisma-theme`; sem valor salvo, usar preferência do sistema. Script no head define `data-theme` antes da pintura. Transições do componente original por 300ms. Movimento reduzido preserva conteúdo, estados e foco. Hero futuro terá fallback estático e pausa própria.

## Conteúdo e estado
Posicionamento exclusivo em lojas de suplementos da Grande Vitória. A rota atual é prévia da base visual e navbar, sem produto funcional. A futura simulação será identificada como ilustrativa.
