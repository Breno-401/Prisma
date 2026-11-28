# Correção local de autoria — 28/11/2026

Operação solicitada e autorizada por Breno-401. Foram examinados os 46 commits alcançáveis por todas as referências locais, em repositório não superficial. A conexão autenticada do GitHub identificou Breno-401 (ID 206904032), nome de perfil Breno Clemente Pereira e e-mail brenin401@gmail.com. O participante confirmou anteriormente que esse endereço é verificado. A configuração local usa `user.name=Breno-401` e `user.email=brenin401@gmail.com`; autor e committer efetivos foram conferidos.

44 commits tinham autor e committer exatamente `Codex <codex@openai.com>` e foram corrigidos para `Breno-401 <brenin401@gmail.com>`. Os dois commits restantes já usavam essa identidade e não tiveram seus dados de autoria modificados. Não foram encontradas outras identidades nem trailers de coautoria ao Codex. As mensagens foram preservadas integralmente, inclusive referências legítimas à ferramenta.

## Preservação e backups

Antes da reescrita foram criadas estas branches locais:

- `backup/autoria-20261128-main`: `0b46adcbc09f3b861de0d1793c646c4d709b9ab4`.
- `backup/autoria-20261128-feat-prisma-landing`: `bfc8ab67a33702b061c76fa5e246a60f033bbc2e`.

Em `../correcao-autoria-20261128/`, fora do repositório e dentro da pasta de entregas, estão o bundle `historico-anterior.bundle`, o índice original, patches binários preparados e não preparados, cópias dos arquivos não rastreados, o estado anterior, o resultado da verificação e o mapeamento completo entre hashes antigos e novos. Esses backups contêm o histórico original e, portanto, ainda exibem a antiga identidade do Codex por definição. Não devem ser publicados como branches do produto.

As branches existentes mantiveram seus nomes e relações:

| Branch | Antes | Após correção, antes do novo commit de documentação |
| --- | --- | --- |
| `main` | `0b46adcbc09f3b861de0d1793c646c4d709b9ab4` | `448c36a633a83170e5595826e530a3b303c091d9` |
| `feat/prisma-landing` | `bfc8ab67a33702b061c76fa5e246a60f033bbc2e` | `5b1a2ce963189de8ae57c1441098cf086ead1019` |

A verificação comparou as árvores Git de todos os 46 pares de commits, as mensagens em bytes, datas originais com fuso e a correspondência de todos os pais. Tudo permaneceu idêntico, exceto a identidade autorizada e os hashes/referências necessários para representar o novo histórico. Os hashes dos dois commits já atribuídos a Breno também mudaram porque seus ancestrais mudaram. Não havia assinaturas Git nos commits examinados.

O índice e os hashes SHA-256 de todos os arquivos rastreados e não rastreados foram comparados antes e depois da correção. Os patches preparados e não preparados e o estado de trabalho permaneceram iguais. Não houve stash, checkout, reset, exclusão de branch ou alteração de código. O novo commit de documentação altera exclusivamente este arquivo e `CODEX_ASSISTANCE.md`, depois da comprovação de igualdade da correção.

## Histórico remoto — não modificado

A conexão GitHub confirmou em 28/11/2026 que a ponta de `main` é `bfc8ab67a33702b061c76fa5e246a60f033bbc2e`, também presente no histórico local examinado. A consulta direta via Git HTTPS falhou no provedor de credenciais Schannel do Windows; a confirmação foi feita pelo conector autenticado. A referência local `origin/main` foi preservada. Nenhum push foi executado.

Publicar essa correção exige autorização separada e coordenação com os demais desenvolvedores: os hashes publicados serão substituídos, links e bases de PRs podem ficar antigos e clones existentes precisarão ser reconciliados. Backups e alterações pendentes dos colaboradores devem ser preservados antes de sincronizar; não se recomenda merge automático do histórico antigo sobre o corrigido.

O comando abaixo é apenas uma proposta para uma autorização futura. A condição explicita a ponta remota confirmada; se outra pessoa atualizar `main`, o push deve falhar. Nesse caso, interromper e analisar as contribuições novas; não trocar o hash esperado sem revisão e não usar `--force`.

```powershell
git push --force-with-lease=refs/heads/main:bfc8ab67a33702b061c76fa5e246a60f033bbc2e origin refs/heads/main:refs/heads/main
```

A proteção de branch do GitHub também pode impedir essa atualização e deve ser respeitada. O comando publica somente os commits de `main`; as alterações locais pendentes da landing não entram no push. A atribuição exibida no GitHub só poderá refletir o novo histórico depois de sua publicação; a associação depende do e-mail verificado na conta, confirmado pelo participante.

### Publicação autorizada posteriormente

Após receber o resumo e autorizar explicitamente o push, o participante autorizou a atualização remota. Em 28/11/2026, o comando acima foi executado com sucesso: `main` passou de `bfc8ab67a33702b061c76fa5e246a60f033bbc2e` para `b325a94cfc04a908f4f8fc1e7fd1bcfa4a6f9f25`. O lease explícito foi mantido. Os backups não foram publicados e as alterações pendentes da landing não foram incluídas. A consulta inicial ao GitHub confirmou a ponta esperada antes do envio. A execução exigiu o contexto do usuário Windows e confiança restrita ao caminho deste repositório, aplicada somente durante o comando; nenhuma exceção global de diretório seguro foi configurada.

## Assistência de IA

O uso do Codex permanece declarado separadamente em `CODEX_ASSISTANCE.md`. Corrigir a identidade Git não elimina essa declaração nem substitui a responsabilidade de revisão do participante. O edital não foi fornecido: não se afirma conformidade com requisitos não examinados, sendo necessário confrontar a declaração com o edital aplicável antes da submissão.
