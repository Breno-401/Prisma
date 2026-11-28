# PRISMA

Landing institucional em desenvolvimento para lojas independentes de suplementos alimentares da Grande Vitória.

Estado mais recente: **Etapa 01 de auditoria concluída, aguardando aprovação para corrigir as partículas**. O frontend continua exibindo a versão auditada. Relatório e plano de reaproveitamento em `docs/audits/2026-11-28-hero-particles.md`. O novo briefing determina separar o diagnóstico do hero após a correção do efeito.

## Executar localmente

Requer Node.js 24+ e npm, incluindo execução nativa de TypeScript nos testes.

```powershell
npm ci
npm run dev
```

Abrir http://127.0.0.1:3000. Não há necessidade de variáveis de ambiente ou serviços externos.

```powershell
npm run lint
npm run typecheck
npm test
npm run build
```

O build gera `out/` para hospedagem estática. `next start` não se aplica ao modo de exportação. O projeto ainda não foi publicado; não houve push.

## Estado da entrega

Etapa 01: estrutura, tokens, Manrope auto-hospedada, marca SVG e metadados.

Etapa 02: FloatingPillNav da biblioteca oficial, menu mobile, seletor original com apenas sol/lua, persistência e preferência inicial do sistema. Tokens claros e escuros.

Etapa 03, após correção de direção: hero de produto com proposta de valor especializada, marca limpa, partículas interativas e mockup conceitual. Paleta retirada da interface. Navbar compacta. CTAs e indicador de scroll levam à simulação dentro do hero.

O mockup apresenta o exemplo de whey fornecido pelo usuário, com cenários predefinidos. Radios alteram a explicação, sem análise de produtos reais ou consulta ao mercado. Valores identificados como simulação ilustrativa. As demais seções não foram iniciadas: aguardar aprovação do hero.

Nenhum MVP funcional, autenticação, backend ou banco foi implementado.

## Estrutura

- `src/app/`: página, layout, metadados, favicon e tokens CSS.
- `src/components/brand.tsx`: símbolo e assinatura.
- `src/components/navigation.tsx`: configuração da navbar.
- `src/components/hero.tsx` e `hero.css`: composição do hero.
- `src/components/prisma-particles.tsx`: Canvas, interação e pausa.
- `src/components/product-mockup.tsx`: demonstração com cenários fixos.
- `src/lib/particle-model.ts`: facetas e mola reutilizada.
- `src/lib/pricing-example.ts`: dados e contas do exemplo ilustrativo.
- `src/components/vendor/`: componentes reutilizados da biblioteca.
- `src/components/ui.tsx`: links de ação e títulos.
- `PRODUCT.md`: posicionamento e fatos aprovados.
- `DESIGN.md`: sistema visual implementado.
- `docs/implementation-plan.md`: etapas e pendências.
- `docs/provenance.md`: fontes e adaptações.

## Verificação desta etapa

Lint sem erros/avisos e TypeScript aprovados. Build estático aprovado. Revisão no navegador em 1440px, 390px e viewport estreito de aproximadamente 319px; sem overflow horizontal observado. Menu abre/fecha, Escape devolve foco, links fecham o painel, tema persiste após reload. Console sem erros nas interações verificadas. Inspeção com viewport emulado, sem teste em dispositivo físico ou auditoria WCAG completa.

Quatro testes automatizados verificam amostragem e orçamento de partículas, dispersão/retorno da mola e valores/volume compensatório da simulação. A revisão estática independente foi restrita aos quatro arquivos do Canvas/modelo/mockup/cálculo e não identificou questão material. Não equivale a auditoria integral de acessibilidade ou performance.

## Limitações conhecidas

- Marca vetorial reconstruída da imagem; substituir pelo SVG oficial se fornecido.
- Indicador específico de scroll não encontrado na biblioteca. Chevron do hero original breno-web reutilizado, com animação local discreta, conforme limitação informada.
- Interação mobile implementada com Pointer Events; não testada em dispositivo físico.
- Impeccable 4.11.1 consultada diretamente; engine indisponível por restrição no cache padrão. Não alegar execução de seus scanners.
- Prévia com `noindex` até concluir o conteúdo e confirmar a publicação.
- MVP depende da aprovação explícita da landing atualizada.
