# Idiomas e controles da navbar

Português, inglês e espanhol, com padrão em português e preferência salva em `prisma-locale`. Os controles aparecem na ordem idioma → tema → CTA Meu diagnóstico, dentro da navbar. O seletor de tema continua exibindo somente sol/lua, com as animações originais.

## Reaproveitamento

O catálogo e as áreas de navegação da breno-web-library foram consultados, sem localizar um seletor de idioma exportado. A implementação original foi encontrada no projeto BrenoWeb e essa origem foi informada antes da integração:

- https://github.com/Breno-401/breno-web/blob/main/src/components/LanguageSwitcher.tsx
- https://github.com/Breno-401/breno-web/blob/main/src/components/language/LanguagePopover.tsx
- https://github.com/Breno-401/breno-web/blob/main/src/components/language/LanguagePopover.module.css

`LanguagePopover` e CSS foram reutilizados diretamente, com diretiva client no Next.js. Opções, rádio selecionado, setas, Home/End, Escape, clique externo, retorno de foco e microinterações originais preservados. O wrapper conecta as opções originais ao contexto Prisma. Cores e fonte são adaptadas por variáveis locais. No mobile, o menu abre acima dos controles, com espaço para manter todas as opções visíveis.

`FloatingPillNav` ganhou um slot de utilitários e um grupo de ações, mantendo seus links, indicador, comportamento mobile e toggle. Os nomes acessíveis do tema e do rodapé recebem traduções por propriedades. Nenhum botão foi aninhado no link do CTA.

## Tradução

`locale-provider.tsx` mantém a preferência por store externo React, atualiza o idioma do documento e oferece traduções e formatação numérica. Funciona com armazenamento indisponível durante a sessão e pode sincronizar eventos de armazenamento entre abas. O português continua sendo a cópia canônica e a renderização estática inicial; o idioma salvo é aplicado na hidratação. Não há rotas ou metadados SEO separados por idioma.

`src/lib/translations.ts` contém os textos revisáveis em inglês e espanhol, incluindo navbar, hero, situações, diagnóstico, orientações, erros, diagramas, comparadores, ressalvas e rodapé. Parâmetros financeiros são interpolados, sem tradução automática externa ou troca de moeda: os exemplos permanecem em BRL. A formatação segue o idioma; os cálculos e hipóteses não mudam. Trocar o idioma preserva os valores editados e as seleções da simulação.

## Validação

Lint, TypeScript, 24 testes e build estático aprovados. Os quatro testes novos cobrem idiomas permitidos, espaços e parâmetros, cobertura das mensagens literais e formatação em BRL sem conversão. Regras fiscais e modelo físico das partículas sem alterações.

Navegador: três idiomas, seleção por teclado, Home, Escape e retorno de foco; idioma e tema preservados após reload; edição de compra de R$80 para R$70 mantida ao trocar de inglês para espanhol. Menu e controles conferidos em desktop, 390 e 319px, nos dois temas. Sem rolagem horizontal, corte das opções ou erros de console observados na versão final. Emulação, sem teste em aparelho físico.

Prévia: http://127.0.0.1:3000. Sem novas dependências, serviços de tradução ou push automático.
