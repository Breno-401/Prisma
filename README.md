# PRISMA | Inteligência tributária e precificação para o varejo

Enxergue além do preço. Landing pública com demonstrações econômicas e uma plataforma demonstrativa com dados fictícios.

## Executar localmente

Node.js 24+ e npm. Esta versão demonstrativa não precisa de variáveis de ambiente.

```powershell
npm ci
npm run dev -- --port 3001
```

Landing: http://127.0.0.1:3001. Plataforma: http://127.0.0.1:3001/plataforma, sem login obrigatório.

```powershell
npm run lint
npm run typecheck
npm test
npm run build
```

O build exporta as páginas e assets para `out/`, incluindo as rotas de módulos e detalhes das notas fictícias. A plataforma do Mateus foi integrada a partir do PR #1, commit `500fc16`, preservando seus arquivos e histórico.

## Experiência pública

- Hero e CTA final preservam o Prisma triangular interativo e a física original da BrenoWeb.
- Primeiro acesso em tema claro; uma escolha explícita de claro/escuro continua persistida. Landing em PT/EN/ES, com valores em BRL.
- Timeline tributária e uma comparação compartilhada de fornecedores: A custa R$ 1.000,00, B R$ 1.050,00. No tradicional, A tem R$ 50,00 de vantagem. No híbrido com créditos hipotéticos integralmente elegíveis de R$ 30,00/R$ 120,00, os custos econômicos são R$ 970,00/R$ 930,00 e B tem R$ 40,00 de vantagem. O pagamento ao fornecedor não muda; não há crédito oficial ou economia garantida.
- Comparação de fornecedores, precificação e diagnóstico com controles editáveis; detalhes secundários expansíveis. Contribuição não equivale a lucro líquido.
- Monitor Prisma destaca R$ 600,00 de contribuição a menos em 100 vendas na mudança de custo de R$ 80,00 para R$ 86,00. Monitoramento contínuo é planejado, sem recuperação garantida.
- Simulador de viabilidade da assinatura imediatamente antes dos planos; Prisma Micro R$ 79,90/mês e Prisma EPP R$ 149,90/mês. Catálogo central em `src/lib/landing-plans.ts`, com consulta tributária planejada nos dois planos.
- FAQ, políticas e aviso de privacidade compacto no canto inferior direito. Não há categorias fictícias de consentimento: preferências locais e dispensa do aviso são os três registros de apresentação.

Os CTAs comerciais usam `src/lib/landing-destinations.ts`: entrada `/plataforma`, oportunidades `/plataforma/oportunidades` e notas `/plataforma/notas`. A plataforma demonstrativa permanece em português, com o idioma do documento ajustado por rota sem apagar a preferência da landing.

## Plataforma demonstrativa consolidada

- Importação da nota fictícia atualiza custos e análises da sessão; XML/ZIP reais não são processados. O resumo mostra os produtos e as alterações identificadas.
- Monitor Prisma compara compras históricas fictícias mantendo o preço atual constante. Não é serviço de monitoramento externo e não inventa histórico de vendas.
- Oportunidades distinguem resultado negativo, diferença para a meta e diferença histórica de compra. Efeitos sobrepostos não são somados ao Monitor.
- Produtos e fornecedores priorizam ações; precificação mantém o preço atual quando ele já supera a referência da meta. Simuladores de preço e desconto continuam editáveis.
- Hipóteses tributárias editáveis contam o crédito uma vez. Não há integração oficial com os motores da Receita nesta versão. Regras, versões, licenças MIT e arquitetura necessária estão em [docs/integrations/receita-rtc.md](docs/integrations/receita-rtc.md).
- Dados e edições ficam somente na memória da sessão; recarregar restaura o exemplo. Inteligência regional, integrações reais, autenticação e persistência não estão operacionais nesta demonstração.

## Publicação manual

Não há deploy automatizado nesta entrega. Para a exportação estática, o comando de build é `npm run build` e o diretório publicável é `out/`. Não executar o comando legado `next export`: o projeto já utiliza `output: 'export'`.

Na configuração manual do Netlify, selecionar Node.js 24 e o modo de site estático. Se a integração Git ativar um plugin de runtime Next, consultar a configuração de exportação estática da plataforma; a documentação também lista `NETLIFY_NEXT_PLUGIN_SKIP=true` para dispensá-lo nesse modo. Não são necessárias chaves do Supabase ou outras variáveis da aplicação para esta demonstração. Não adicionar uma regra genérica que transforme todas as rotas em `index.html`: os módulos possuem HTML próprio.

Referências: [configuração de frameworks do Netlify](https://docs.netlify.com/build/frameworks/overview/) e [configuração de build](https://docs.netlify.com/build/configure-builds/overview/). A publicação hospedada e sua validação final serão manuais; nenhuma configuração externa foi alterada.

## Validação, limites e autoria

Relatório desta consolidação: `docs/release-consolidada.md`; histórico público anterior: `docs/release-publica.md`. A verificação inclui fórmulas, temas, idiomas, teclado, navegação e recarga de rotas na versão de desenvolvimento e na exportação estática local.

As regras de movimento reduzido estão implementadas. A ferramenta de captura temporal retornou frames idênticos e não comprovou fluidez ou FPS; a revisão independente de motion permanece em HOLD/recapture para essa evidência. Não se afirma uma medição quantitativa de performance ou uma homologação temporal completa.

Commits sob responsabilidade de Breno-401 usam `brenin401@gmail.com`, confirmado pelo participante. A assistência por IA permanece declarada em `CODEX_ASSISTANCE.md`. O trabalho e os commits do Mateus são preservados. Histórico de autoria em `docs/authorship-correction.md`; fontes e limites tributários em `docs/reposicionamento-tributario.md`; plataforma em `docs/plataforma.md`. Documentos de pivôs anteriores são registros históricos.
