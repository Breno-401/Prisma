# PRISMA

Landing institucional em desenvolvimento para lojas independentes de suplementos alimentares da Grande Vitória.

## Executar localmente

Requer Node.js 22.13+ e npm.

```powershell
npm ci
npm run dev
```

Abrir http://127.0.0.1:3000. Não há necessidade de variáveis de ambiente ou serviços externos.

```powershell
npm run lint
npm run typecheck
npm run build
```

O build gera `out/` para hospedagem estática. `next start` não se aplica ao modo de exportação. O projeto ainda não foi publicado; não houve push.

## Estado da entrega

Etapa 01: estrutura, tokens, Manrope auto-hospedada, marca SVG e metadados.

Etapa 02: FloatingPillNav da biblioteca oficial, menu mobile, seletor original com apenas sol/lua, persistência e preferência inicial do sistema. Tokens claros e escuros. Prévia de identidade atualizada ao posicionamento especializado em suplementos.

A rota `/` é uma prévia da identidade e navegação, com paleta exibida para avaliação. Os links da navbar apontam para âncoras temporárias dessa prévia. O hero interativo, os quatro pilares, as simulações, inteligência de valor e demais seções ainda serão implementados nas etapas seguintes. O CTA informa que a análise ainda não está disponível.

Nenhum MVP funcional, autenticação, backend ou banco foi implementado.

## Estrutura

- `src/app/`: página, layout, metadados, favicon e tokens CSS.
- `src/components/brand.tsx`: símbolo e assinatura.
- `src/components/navigation.tsx`: configuração da navbar.
- `src/components/vendor/`: componentes reutilizados da biblioteca.
- `src/components/ui.tsx`: links de ação e títulos.
- `PRODUCT.md`: posicionamento e fatos aprovados.
- `DESIGN.md`: sistema visual implementado.
- `docs/implementation-plan.md`: etapas e pendências.
- `docs/provenance.md`: fontes e adaptações.

## Verificação desta etapa

Lint sem erros/avisos e TypeScript aprovados. Build estático aprovado. Revisão no navegador em 1440px, 390px e viewport estreito de aproximadamente 319px; sem overflow horizontal observado. Menu abre/fecha, Escape devolve foco, links fecham o painel, tema persiste após reload. Console sem erros nas interações verificadas. Inspeção com viewport emulado, sem teste em dispositivo físico ou auditoria WCAG completa.

Não há suíte automatizada nesta etapa de apresentação. A lógica de partículas e os cálculos demonstrativos deverão receber testes nas respectivas implementações.

## Limitações conhecidas

- Marca vetorial reconstruída da imagem; substituir pelo SVG oficial se fornecido.
- Indicador animado específico de scroll não encontrado na `main` consultada. Nenhuma alternativa implementada.
- Arquitetura das partículas localizada no repositório `breno-web`, ainda sem integração à página.
- Impeccable 4.11.1 consultada diretamente; engine indisponível por restrição no cache padrão. Não alegar execução de seus scanners.
- Prévia com `noindex` até concluir o conteúdo e confirmar a publicação.
- MVP depende da aprovação explícita da landing atualizada.
