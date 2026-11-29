# Correção da apresentação do aviso de privacidade

Branch `breno-lapidacao`, base `7b2e6f1`. Conferência realizada em `http://127.0.0.1:3001/`.

## Causa

O componente existente estava integrado e renderizado no DOM, mas somente como um bloco estático antes do XML. No início da página, sua posição era aproximadamente y=1460px em uma viewport de 720px de altura. Não havia implementação de aviso flutuante. O footer oferecia um link para outra página, sem reabrir um painel na landing.

A resposta HTTP local continha o componente atualizado e não enviava Set-Cookie. O bloco tinha display flex, opacidade 1, position static, z-index auto e ancestrais com overflow visible. Ele apareceu corretamente ao navegar até Soluções. Não havia condição de consentimento no componente nem erro de hidratação registrado no console. Portanto, a ausência na primeira tela não era causada por uma preferência de cookies anterior. O fundo tinha z-index 10; isso não explicava a posição abaixo da dobra.

## Correção

O mesmo `PrivacyNote` ganhou apresentação flutuante e um controlador de estado da landing. Seu uso contextual junto ao XML permanece. A integração está na rota pública e nas páginas institucionais, com CSS isolado dos blocos e do scroll reveal. Nenhuma outra seção, cálculo, física de partículas ou funcionalidade interna foi alterada.

Conforme o ajuste posterior do participante, o aviso fica no canto inferior **direito**, até 500px de largura, com disposição mais horizontal. O painel usa superfície Prisma, escudo, borda discreta e z-index 90, acima das partículas. No mobile há 12px de margem, largura relativa à área disponível e rolagem interna se necessária. O cálculo de largura considera a barra de rolagem; foi corrigido um corte inicial de aproximadamente 3px na borda esquerda do mobile. Movimento reduzido desativa a entrada de 220ms.

Não foram encontrados cookies opcionais nesta versão. Assim, o aviso é informativo: Entendi, Preferências de privacidade e link para a política. Aceitar todos/recusar categorias não se aplicam e não foram simulados.

`prisma-privacy-notice-v1=dismissed` guarda apenas o fechamento do aviso. Não autoriza analytics nem publicidade. A atualização do inventário das políticas explica esse terceiro registro local, separado das preferências de tema/idioma. Armazenamento indisponível não impede a leitura ou a dispensa na sessão.

O footer contém um botão real que reabre o painel independentemente da dispensa. Nele é possível escolher tema e idioma, salvar e aplicar por recarga, restaurar as preferências de apresentação ou reexibir o aviso. O controle de reset remove apenas as chaves da landing; não limpa sessões de outros módulos. O painel não bloqueia a página, recebe foco somente quando solicitado e Escape devolve o foco ao botão do footer.

## Verificação

- Sessão da aplicação sem tema/idioma gravados e sem registro de fechamento: aviso visível depois de recarregar a porta 3001.
- Dispensa por Entendi e teclado; aviso ausente após recarga.
- Reabertura pelo footer em desktop/mobile e nas páginas institucionais; foco no título e retorno ao footer por Escape.
- Alteração para claro/inglês e escuro/espanhol, com valores efetivamente reaplicados depois da recarga; restauração para português conferida.
- Aviso nos dois temas, viewport desktop de 960px e mobile de 390px, sem cortes no estado final. Conferida também a geometria fixa em 1280px; as capturas usam larguras que cabem integralmente na superfície do navegador embutido.
- Links para Privacidade, Cookies e Termos abriram as páginas correspondentes. O link do aviso permite ler a política sem manter o painel sobre o texto.
- Lint, typecheck, 46 testes e build passaram. Dois novos testes cobrem primeira visita, registro inválido, persistência da ciência e armazenamento bloqueado. As políticas e traduções continuam cobertas pela suíte.

Capturas efetivamente produzidas em navegador: `outputs/privacy-evidence/aviso-claro-desktop.jpg`, `aviso-escuro-desktop.jpg`, `aviso-claro-mobile.jpg`, `aviso-escuro-mobile.jpg` e `painel-mobile.jpg`. Elas são entregáveis locais fora da árvore Git do projeto. Não são imagens geradas ou reconstruções da interface.

O override temporário de viewport foi removido ao encerrar a validação. Sem push. A nova solicitação de iniciar a primeira versão no tema claro e o briefing de simplificação editorial serão tratados em alterações posteriores, preservando esta correção.
