# Verificação de contribuidores — 28/11/2026

## Resultado

A branch padrão é `main`, com ponta remota e local idênticas: `a5973f014cf61f7e08ed987b9024b154f5c171d6`. Todos os seus 74 commits possuem Author e Committer `Breno-401 <brenin401@gmail.com>`, associados pela API do GitHub ao login `Breno-401`. Não há trailers `Co-authored-by` nesse histórico. Menções ao Codex em duas mensagens de documentação são descrições legítimas da assistência, não atribuições de coautoria, e foram mantidas.

A configuração local e as identidades efetivas usam o mesmo nome e e-mail, confirmado anteriormente pelo participante como verificado. A branch `breno-lapidacao` contém os commits locais da landing sobre essa base, também com identidade pessoal. Nenhum commit foi reescrito nesta verificação: não existe metadado incorreto a corrigir na main atual.

Foram comparados, commit a commit, hashes, árvores de arquivos, pais, mensagens, nomes, e-mails e instantes das datas de autor/committer do histórico remoto com os objetos Git locais. Os 74 registros correspondem. Árvore da main: `2387fea8f56b1e5b79850765e43856d6177994b4`. A verificação de autoria não alterou código ou conteúdo desse histórico. A correção visual posterior das partículas é uma alteração independente e intencional na branch de lapidação.

## Por que o Codex ainda aparece

A página pública do repositório ainda mostrou `@codex` na lista Contributors, apesar do histórico padrão já corrigido. A hipótese sustentada pela divergência é cache das estatísticas após a reescrita anterior, não um novo commit incorreto na main. A [documentação do GitHub](https://docs.github.com/en/repositories/viewing-activity-and-data-for-your-repository/viewing-a-projects-contributors#contributor-data-is-stale-after-history-changes) informa que as estatísticas podem levar cerca de 24 horas para atualizar e orienta contatar o suporte se continuarem incorretas depois desse período.

A correção de autoria e sua publicação ocorreram neste mesmo dia. Não foi tentada exclusão de conta/contribuidor, manipulação de cache, mudança artificial de arquivos ou nova reescrita para tentar forçar a atualização. O endpoint de contributors não é disponibilizado pelo conector utilizado; a exibição foi conferida na página pública, e os metadados foram obtidos pela API de commits.

## Histórico antigo e contribuição do Mateus

A branch remota `plataforma-fase-0` permanece em `79d140962c9d6e2d517022bdb56b7fd26eb23392`. Seu commit `receba` é de `mateusfoice`, associado a `mateusalvescosta`, e foi integralmente preservado. Seus 29 ancestrais antigos ainda usam `Codex <codex@openai.com>` em Author e Committer porque a branch nasceu antes da correção anterior. Esses registros não pertencem ao histórico atual da main. A documentação do GitHub indica que contribuições exclusivamente fora da branch padrão não entram no gráfico de contribuidores.

As branches locais de backup da operação anterior também preservam 44 commits originais do Codex por definição. Não foram apagadas nem publicadas. Não se deve fazer merge indiscriminado do histórico antigo sobre a main corrigida: isso pode reintroduzir os commits e atribuições anteriores. Qualquer alinhamento da branch da plataforma precisa ser coordenado com Mateus, com backup de seu trabalho e revisão das alterações humanas, sem resolução automática dos arquivos dele.

### Commits antigos ainda alcançáveis na branch da plataforma

| Commit antigo | Correspondente já corrigido na main | Mensagem preservada |
| --- | --- | --- |
| `bfc8ab67a337` | `5b1a2ce96318` | docs: documenta landing completa e componentes reutilizados |
| `e9c03b54ab1b` | `7da7637bb2ec` | fix: melhora leitura do diferencial em dispositivos móveis |
| `bd76a392e628` | `32a8f384ac0c` | style: conecta navbar às seções completas da landing |
| `c28b316f57f3` | `00d606813c99` | feat: adiciona chamada final e footer institucional |
| `7a43e96c9b03` | `a8a6ec23aaaf` | feat: apresenta dimensões da inteligência Prisma |
| `e78495f3588d` | `3965c83b0ca5` | feat: implementa jornada de precificação da biblioteca |
| `f04fef5e99b6` | `ffde408e2111` | feat: apresenta inteligência especializada em suplementação |
| `302938f7f93e` | `c1aae9fc6331` | feat: adiciona seção editorial de prejuízo invisível |
| `2dfc651d6a9f` | `f404cc253714` | feat: implementa simulador de custos entre fornecedores |
| `05bc29c06317` | `0a50873ea089` | feat: adiciona seção sobre reforma tributária de 2027 |
| `f45f4e1f0c08` | `7792820e87a4` | refactor: separa demonstração financeira e recompõe hero |
| `3691499367e1` | `c58ede66299a` | fix: sincroniza viewport das partículas após hidratação |
| `82aaaca79bfb` | `fe85aaa6e2c3` | refactor: integra motor original de partículas ao hero |
| `630586e5748c` | `eb459b5d0504` | docs: audita hero e sistema original de partículas |
| `0cafe74c31bb` | `6f8c36380026` | fix: mantém paleta das partículas durante o carregamento |
| `80c6e2fb3096` | `99082e7f6cac` | style: refina navbar e hierarquia visual da interface |
| `896750ba77b3` | `1ad3d760b460` | feat: integra indicador animado de scroll ao hero |
| `c6e23bd7e705` | `6e624520c6db` | feat: adiciona mockup conceitual do produto ao hero |
| `efbff087b380` | `e6486ca6b36e` | refactor: reconstrói hero com foco em proposta de valor |
| `f3fe97aa9f71` | `eb89a6274a8a` | feat: adapta sistema de partículas à logo Prisma |
| `306fd1b97f1b` | `3e86cbbd448b` | fix: corrige aplicação da marca Prisma na landing page |
| `77a483bb4e92` | `628145a6c972` | docs: registra identidade e acompanhamento das etapas |
| `7c5cfa460954` | `08d635c6170d` | refactor: especializa posicionamento da Prisma no varejo de suplementos |
| `bc8a8110f56d` | `67d75241b5b6` | chore: configura lint e compatibilidade das ferramentas |
| `eec80822ddd2` | `f23e33d2b5cf` | fix: exibe apenas ícones no seletor de tema |
| `e8e363a4b4b8` | `652fe2d68d47` | feat: implementa temas claro e escuro |
| `5ae5f84be6a8` | `18dbe2528182` | feat: integra seletor de tema da biblioteca |
| `d4131f19249a` | `230534d212f7` | feat: integra navbar da biblioteca de componentes |
| `021f6f35c903` | `3a8a235b79fd` | chore: inicializa base visual do projeto Prisma |

## Backups e evidências

Criadas sem sobrescrever referências existentes: `backup/contribuidores-20261128-main` em `a5973f0` e `backup/contribuidores-20261128-lapidacao` em `83d5046`. Bundle completo das referências locais validado com `git bundle verify`: `../auditoria-contribuidores-20261128/historico-local.bundle`. A pasta também contém `remote-snapshot.json`, `commits-remotos.csv` e `verification.json`. O snapshot inclui os metadados da branch remota do Mateus; seu código não foi alterado ou importado.

## Procedimento remoto seguro

1. Manter a main atual; nenhuma correção adicional de histórico ou force push é necessária neste estado.
2. Aguardar a atualização das estatísticas por aproximadamente 24 horas desde a publicação da correção anterior. Persistindo a divergência, o proprietário pode abrir um pedido em https://support.github.com/ com o repositório, a ponta da main, o CSV e a confirmação de que todos os seus commits estão associados a Breno-401. Nenhum pedido foi enviado automaticamente.
3. Coordenar separadamente a base da plataforma com Mateus antes de integrar seu trabalho. Preservar seus commits, alterações pendentes, configurações e funcionalidades.
4. Se futuramente houver metadados incorretos novos, reexaminar a ponta remota atual, criar backups e uma referência corrigida isolada, comparar o conteúdo de cada commit e obter autorização explícita antes de publicar qualquer reescrita. O formato seria `git push --force-with-lease=refs/heads/main:<HASH_REMOTO_RECONFIRMADO> origin <REF_CORRIGIDA_REVISADA>:refs/heads/main`. Os marcadores não são comandos prontos para execução; uma ponta alterada exige nova análise, nunca remoção do lease. Essa operação não foi preparada nem é indicada para o estado atual.

`CODEX_ASSISTANCE.md` e as declarações existentes foram preservados. Não se afirma conformidade com edital não fornecido. Não houve push, force push, merge, rebase, reset, exclusão de branch ou alteração na aplicação interna.
