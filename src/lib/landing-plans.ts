// Commercial catalog exclusive to the public landing; no access or tax rules.
export const landingPlans = [
  {
    id: 'micro', name: 'Prisma Micro', monthlyCents: 7990,
    audience: 'Para microempreendedores individuais e microempresas (MEI e ME).',
    value: 'Inteligência econômica acessível para pequenos negócios.',
    features: ['Consulta tributária','Importação e análise de notas fiscais','Inteligência de precificação','Análise de custos e margens','Comparação de fornecedores','Simulação de cenários econômicos'],
  },
  {
    id: 'epp', name: 'Prisma EPP', monthlyCents: 14990,
    audience: 'Para empresas de pequeno porte.',
    value: 'Inteligência econômica e comercial para operações mais amplas.',
    features: ['Consulta tributária','Todas as funcionalidades do Prisma Micro','Inteligência de mercado','Comparação regional de preços','Referências históricas de mercado','Monitoramento ampliado de oportunidades econômicas'],
  },
] as const;
export const landingPlanFAQ = 'Prisma Micro é proposto para MEI e microempresas; Prisma EPP, para empresas de pequeno porte, com inteligência de mercado ampliada. Ambos incluem consulta tributária planejada. Porte não define regime tributário; a análise depende das condições da empresa e não substitui o contador.';
export const landingPlanDisclaimer = 'Porte empresarial não é regime tributário. A consulta planejada deve considerar o enquadramento e as condições da empresa, sem substituir a orientação contábil profissional.';

export const landingPlanPriceMessage = 'Mensalidades propostas: Prisma Micro {micro}/mês; Prisma EPP {epp}/mês.';
export const landingPlanPriceValues = (money: (amount: number) => string) => ({ micro: money(landingPlans[0].monthlyCents / 100), epp: money(landingPlans[1].monthlyCents / 100) });
