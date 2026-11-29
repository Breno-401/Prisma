// Preliminary copy for the public landing only.
export const institutionalDocuments = {
  "privacidade": {
    "title": "Política de Privacidade",
    "sections": [
      [
        "escopo",
        "Escopo e responsável",
        "Esta versão descreve a landing pública da Prisma. Identificação jurídica do controlador, CNPJ quando aplicável, contato de privacidade e eventual encarregado ainda precisam ser definidos pela equipe. Não envie dados pessoais ou fiscais por canais públicos para tentar exercer um direito."
      ],
      [
        "dados",
        "Dados e finalidades",
        "Esta landing não possui cadastro, upload de XML, processamento fiscal real ou envio dos valores dos simuladores a um servidor. Os cenários iniciais são fictícios; entradas editadas são usadas na memória da página para calcular as simulações. Tema e idioma podem ser lembrados no navegador."
      ],
      [
        "bases",
        "Bases legais e limites",
        "As preferências servem à apresentação solicitada pelo visitante, não a publicidade. Antes de operar com dados reais, a equipe deverá documentar finalidade e base legal para cada tratamento — inclusive execução de contrato, obrigação legal ou consentimento, quando cabíveis — e validar o enquadramento das preferências com assessoria jurídica. Não há autorização genérica para novos usos."
      ],
      [
        "notas",
        "Notas fiscais e confidencialidade",
        "Notas podem identificar pessoas e revelar condições comerciais. A demonstração usa dados fictícios e não oferece envio de arquivos. O processamento futuro dependerá de controles de acesso, minimização e regras de retenção. Não está autorizado o envio de notas reais a serviços externos de IA ou APIs não aprovadas. Inteligência regional futura deverá impedir a exposição de notas, margens, fornecedores e estratégias privadas de outros clientes; essas salvaguardas ainda exigem implementação."
      ],
      [
        "retencao",
        "Armazenamento e retenção",
        "Valores simulados não são persistidos por esta landing. Tema e idioma permanecem no localStorage até a limpeza pelo visitante ou pelo navegador. O provedor que vier a hospedar o site poderá tratar registros técnicos, como IP e horário de acesso. Provedor, finalidade, base legal e prazo desses registros precisam ser confirmados antes da publicação operacional. Não se declara aqui um prazo de retenção ainda não definido. O fechamento do aviso informativo também é lembrado localmente, sem representar consentimento para rastreamento."
      ],
      [
        "prestadores",
        "Prestadores e transferências",
        "Não foram identificados analytics ou rastreadores opcionais no código desta landing. Fontes e assets são servidos pelo próprio projeto; links para fontes oficiais abrem sites externos com políticas próprias. Os prestadores da operação e eventuais transferências internacionais, suas finalidades e salvaguardas devem ser identificados antes do uso de dados reais. Esta página não comprova a configuração da aplicação interna."
      ],
      [
        "direitos",
        "Direitos e solicitações",
        "A LGPD prevê, nas condições aplicáveis, confirmação de tratamento, acesso, correção, informação sobre compartilhamento, portabilidade, oposição, revogação do consentimento e anonimização, bloqueio ou eliminação. A eliminação pode ter exceções legais de conservação. Você pode limpar as preferências na Política de Cookies. Canal privado, verificação de identidade, prazos e fluxo para demais solicitações são pendências da equipe antes da operação comercial."
      ]
    ]
  },
  "cookies": {
    "title": "Política de Cookies",
    "sections": [
      [
        "inventario",
        "O que esta landing utiliza",
        "A landing usa localStorage para tema (prisma-theme), idioma (prisma-locale) e fechamento do aviso informativo (prisma-privacy-notice-v1). Esses registros permanecem neste navegador até sua limpeza e não autorizam rastreamento opcional."
      ],
      [
        "opcionais",
        "Sem categorias opcionais fictícias",
        "Não foram encontrados cookies criados pela landing, publicidade, pixels ou analytics opcionais. Por isso não exibimos um banner de aceitar ou recusar rastreamento inexistente. Esta conclusão vale para esta versão do código; a hospedagem final e futuras integrações precisam ser verificadas antes da publicação."
      ],
      [
        "duracao",
        "Duração e controle",
        "As duas preferências permanecem neste navegador até sua remoção. Você pode alterá-las na navbar, apagá-las nos controles desta página ou limpar os dados do site no navegador. As simulações não são salvas por esta landing. Nenhuma dessas escolhas bloqueia o acesso ao conteúdo."
      ],
      [
        "mudancas",
        "Se novas ferramentas forem adicionadas",
        "Antes de ativar uma ferramenta opcional, a equipe deverá revisar a necessidade de consentimento, informar finalidade, fornecedor e duração e disponibilizar escolhas equivalentes e revogáveis quando cabíveis. Não será suficiente adicionar um aviso sem controlar o carregamento das ferramentas."
      ]
    ]
  },
  "termos": {
    "title": "Termos de Uso",
    "sections": [
      [
        "natureza",
        "Uma demonstração para apoiar decisões",
        "A Prisma é uma proposta de inteligência tributária e precificação para o varejo. Esta landing oferece demonstrações ilustrativas de apoio à decisão econômica. Não realiza contratação, cobrança, importação fiscal real ou aconselhamento tributário individualizado. Funcionalidades propostas e planejadas são identificadas no conteúdo."
      ],
      [
        "resultados",
        "Simulações e responsabilidade",
        "Os resultados dependem das hipóteses e da qualidade das informações utilizadas. Contribuição não é lucro líquido; projeções condicionais não garantem vendas, economia tributária ou rentabilidade. A análise tributária não substitui contador ou outro profissional habilitado. A equipe deverá manter informações claras, corrigir problemas identificados e respeitar as responsabilidades e os direitos previstos na legislação aplicável."
      ],
      [
        "uso",
        "Uso responsável das demonstrações",
        "Utilize apenas valores fictícios ou informações que tenha autorização para usar. Não envie dados fiscais reais a canais públicos, serviços externos de IA ou APIs não autorizadas. Não tente acessar informações de terceiros nem comprometer o funcionamento do site. As marcas e componentes reutilizados conservam suas licenças e créditos."
      ],
      [
        "operacao",
        "Antes da operação comercial",
        "Planos de R$ 49,90 e R$ 99,90 mensais são propostas em validação. Disponibilidade de funcionalidades, cobertura regional, regras de contratação, suporte, cancelamento, identificação do fornecedor e políticas da aplicação interna ainda precisam ser definidos e informados antes de uma oferta operacional. Estes termos preliminares não eliminam direitos legais nem representam isenção absoluta de responsabilidade."
      ]
    ]
  }
} as const;
export type InstitutionalDocument = keyof typeof institutionalDocuments;
