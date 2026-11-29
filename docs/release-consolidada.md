# Prisma — consolidação demonstrativa

Rodada encerrada em 29/11/2026. Escopo: estabilidade e refinamento da demonstração existente, sem deploy.

## Entregue

- Hero para monitores maiores preserva os breakpoints aprovados, canvas e física das partículas. Adaptação considera largura, altura e proporção, sem escala artificial.
- Navegação interna com recolhimento junto à marca, hover em toda a linha expandida e alvos de 44 × 44 px recolhidos; categorias e contexto mantidos.
- Visão geral prioriza a decisão e mostra Monitor derivado de compras fictícias. Oportunidades distinguem resultado negativo, distância da meta e diferença histórica de compra, com metodologia expansível.
- Nota de exemplo atualiza custos e mostra resumo das consequências. Produtos e fornecedores apresentam saúde econômica e oportunidades antes das consultas detalhadas.
- Preço de referência não é recomendação automática de redução. Simuladores de preço e desconto preservados; valores monetários com duas casas.
- Comparação tributária pública única: desembolso A/B de R$ 1.000,00/R$ 1.050,00; crédito hipotético R$ 30,00/R$ 120,00. Tradicional favorece A em R$ 50,00; híbrido explicitamente elegível favorece B em R$ 40,00. Crédito considerado uma vez, sem desconto no pagamento.
- Viabilidade da assinatura com hipótese editável, planos de R$ 79,90/R$ 149,90 e resultados dinâmicos. Exemplo 200 × R$ 2,00: saldo R$ 320,10/250,10 e 40/75 unidades para compensar a assinatura.
- Preços do catálogo, FAQ e termos atualizados; PT/EN/ES públicos e temas preservados. README com execução e publicação manual.

## Evidência de validação

- `npm run lint`: aprovado.
- `npm run typecheck`: aprovado.
- `npm test`: 79 testes aprovados, incluindo Monitor, cálculo da assinatura, crédito contado uma vez e referências para a meta.
- `npm run build`: aprovado; 21 entradas geradas pelo Next, incluindo páginas utilitárias e detalhes parametrizados. Sem runtime obrigatório no artefato `out/`.
- Chrome instalado, controlado por Playwright, zoom 100%/DPR 1. Comparação anterior/posterior em claro/escuro; 64 combinações de módulos (8 rotas × 4 viewports × 2 temas), sem overflow horizontal da página ou erro de runtime.
- 48 combinações públicas (8 viewports × 3 idiomas × 2 temas), incluindo 331, 402, 1366, 1440, 1536, 1600, 1920 e 2560 px. Alternância, zero, déficit, equilíbrio, extremos e restauração exercitados no navegador.
- Oito fluxos completos: entrada, sidebar, tema, importação/duplicidade, edição/recálculo, oportunidade/precificação, fornecedores/tributário e drawer/teclado.
- Exportação local: 18 páginas de conteúdo, 14 destinos públicos e suas âncoras; oito rotas de módulos abertas diretamente com parâmetros; seis tamanhos desktop do hero.
- Revisão independente dos arquivos atuais não encontrou bloqueador material nos cálculos revisados. Não equivale a homologação contábil.

## Limites e pendências preservadas

Dados, importação e cenários são demonstrativos; não há leitura real de XML, autenticação, persistência, monitoramento externo ou inteligência regional operacional nesta exportação. Recarregar restaura o exemplo. Não há mensuração real de retorno, economia, vendas ou direito ao crédito.

Motores oficiais da Receita **não integrados nem executados**. Foi aplicado o fallback autorizado: [análise técnica, versões, licenças e arquitetura](integrations/receita-rtc.md). São serviços Java 25/SQLite que exigem infraestrutura externa; nenhuma funcionalidade simulada é descrita como integração oficial.

Não houve deploy, homologação em dispositivo físico, Safari/Firefox, medição quantitativa de FPS ou ensaio humano cronometrado de pitch. Melhorias opcionais e mock adicional de inteligência regional foram adiados para preservar a cota.

## Execução e publicação manual

Node 24+, `npm ci`, `npm run dev`. Sem variáveis de ambiente necessárias para esta demonstração. Netlify estático: `npm run build`, pasta `out/`, Node 24. Não usar `next export` nem fallback geral para `index.html`; cada rota tem HTML próprio. A integração oficial futura terá configuração e infraestrutura separadas.

Histórico da equipe preservado; commits novos atribuídos a `brenin401 <brenin401@gmail.com>`. Nenhuma credencial adicionada. A validação final e o push normal da `main` são autorizados pelo usuário; a hospedagem permanece manual.
