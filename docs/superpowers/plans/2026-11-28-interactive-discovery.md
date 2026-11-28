# Descoberta econômica interativa — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Tornar o valor das demonstrações perceptível pela interação, preservando precisão e identidade.
**Architecture:** Comparador com seleção de regime e hipótese de elegibilidade sempre visíveis; cálculos existentes imutáveis. Controles principais de preço e comparação acessíveis sem expansões. Motion finito e específico por grupo, limitado à landing, com redução de movimento e estado inicial visível.
**Tech Stack:** Next.js/React/TypeScript, CSS local, WAAPI, IntersectionObserver, componentes já copiados da BrenoWeb; sem dependências novas.
**Spec:** Briefing do participante em attachments/5cecd77b-5616-40c8-8818-a64b6babc6e1/Texto colado.txt.

## Global Constraints

- Branch breno-lapidacao e worktree existente; sem push/merge/rebase.
- Não alterar backend, autenticação, Supabase, configurações compartilhadas, helpers de cálculo ou física das partículas.
- PT/EN/ES, claro/escuro, teclado, resultados imediatos, preferência reduzida e fallback da inicialização preservados.
- Commits específicos em português com identidade Breno-401 confirmada.

## Motion thesis e desenho

Momento focal: a melhor compra passa de A para B somente quando o visitante explicita a hipótese de crédito no cenário híbrido. Barras representam o custo comparável; destaque, conclusão e valores mudam juntos, sem remontar os cards. Valores reais permanecem disponíveis imediatamente; movimento não fabrica resultados intermediários. Entradas começam na viewport real, com 18–26 px, 560–680 ms e stagger de 80 ms limitado por grupo. Parallax decorativo já existente permanece limitado; nenhuma informação essencial acompanha a rolagem.

## Review Focus

Créditos desabilitados no Simples; hipótese híbrida explícita. Trocas rápidas e mudança de idioma durante a interação. Entrada de seção alta em tela pequena. Movimento reduzido alterado em execução. Valores inválidos e taxas inviáveis conservam avisos e controles.

## Etapas

- [x] Conferir visualmente as seis referências e capturar a experiência anterior no navegador.
- [x] Reorganizar supplier-demo.tsx com radios nativos, elegibilidade visível e resultados contextualizados. Novo CSS exclusivo da landing e traduções exclusivas. Validar A 1000/B 1050 e A 970/B 930; commit lógico.
- [x] Expor custo/preço em pricing-lab.tsx, manter taxas secundárias expansíveis, abrir ProductMockup na seção, mostrar três recursos principais por plano e instrução no XML. Preservar cálculos; validar idiomas/entradas e commit lógico.
- [x] Refinar landing-motion.tsx e landing-value.tsx: cobertura de headings/painéis/indicadores/FAQ, viewport real, entradas únicas e feedback interrompível. Testar observer e preferência reduzida; commit lógico.
- [x] Percorrer a página nos dois temas e mobile, capturar depois, testar interações e CTAs, aplicar segunda rodada e revisão independente Impeccable dentro das ferramentas disponíveis.
- [x] Lint, typecheck, testes, build, diff completo, verificação de escopo, documentação de proveniência/IA e commits finais. Sem publicação automática.

