# FAQ

Perguntas e respostas com expansão nativa. Status: **adapted**. Export nomeado FAQ; tipos FAQProps e FAQItem.

- Origem: [shadcn-landing-page / FAQ.tsx](../../../references/shadcn-landing-page-main/src/components/FAQ.tsx).
- URL: [leoMirandaa/shadcn-landing-page](https://github.com/leoMirandaa/shadcn-landing-page).
- Licença: [MIT](LICENSE), Copyright (c) 2024 Leopoldo Miranda; preserve o LICENSE ao distribuir.
- Dependências: React/React DOM 18+, TypeScript, tipos React e configuração/tipos de CSS Modules no consumidor. Sem Radix, shadcn, Tailwind, router ou providers. Nada instalado; package.json inalterado.

~~~tsx
import { FAQ } from './library/sections/faq';

<FAQ
  title="Perguntas frequentes"
  items={[
    { id: 'atendimento', question: 'Como solicitar atendimento?',
      answer: <p>Use nosso <a href="/contato">formulário de contato</a>.</p> },
  ]}
  className="minha-secao"
/>
~~~

API: items obrigatório (readonly { id: string, question: string, answer: ReactNode }[]); title, description, className, headingAs e id opcionais. IDs de itens devem ser únicos e estáveis; são chaves React, não IDs HTML. headingAs aceita h2–h6, padrão h2. className é aplicado ao section. --faq-gap e --faq-answer-gap ajustam espaçamento sem impor cores, bordas ou tipografia.

Acessibilidade: details/summary fornece controle, estado expandido, foco e operação por teclado nativos. Marcador nativo preservado e foco visível com currentColor. Respostas estão no HTML e podem ser abertas sem JavaScript. Não há animação; não exige lógica de reduced motion. O título, quando fornecido, nomeia a seção via useId. Forneça pergunta não vazia e conteúdo inline no título; respostas/descrição aceitam composição semântica.

Limitações: todos os itens começam fechados e abrem independentemente (vários podem ficar abertos). Não há modo exclusivo, defaultOpen, controle de estado, navegação por setas ou contato fixo. Ao contrário do accordion original, usa comportamento nativo de disclosure; o consumidor decide se isso atende ao caso. Sem title, a seção não recebe nome acessível automático; componha no contexto de um título externo apropriado. React 18+ por useId; nenhuma hidratação é necessária para abrir/fechar no HTML renderizado. Aparência do marcador varia por navegador. Validação apenas estática, sem build, testes ou execução com tecnologia assistiva.

Adaptação local Prisma: prop opcional indicator (ReactNode) dentro de span aria-hidden permite fornecer o Plus da Lucide já instalada. Sem indicador, a renderização original é preservada. details/summary mantém Enter, Espaço e expansão nativa; animação e apresentação pertencem ao CSS consumidor. A adaptação local foi conferida em navegador e no build da Prisma; o registro de validação estática acima pertence ao componente de origem.
