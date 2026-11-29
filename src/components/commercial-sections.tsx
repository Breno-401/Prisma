'use client';

import {landingDestinations} from '@/lib/landing-destinations';

import { Check, Plus } from 'lucide-react';
import { useLocale } from './locale-provider';
import { FAQ } from './vendor/sections/faq/FAQ';
import { ButtonLink } from './ui';
import { landingPlans, landingPlanFAQ, landingPlanDisclaimer, landingPlanPriceMessage, landingPlanPriceValues } from '@/lib/landing-plans';
import './faq.css';
import './landing-plans.css';

export function CommercialPlans() {
  const { t, money } = useLocale();
  return <section id="planos" className="section-pad plans-section" aria-labelledby="plans-title"><div className="container">
    <div className="tax-section-heading"><h2 id="plans-title">{t('Inteligência para a sua próxima decisão.')}</h2><p>{t('Duas propostas de plano, ainda em validação. Funcionalidades planejadas, sem cobrança ou contratação nesta página.')}</p></div>
    <div className="plan-comparison">{landingPlans.map(plan=><article key={plan.id}>
      <div className="plan-heading"><div><h3>{plan.name}</h3><p className="plan-audience">{t(plan.audience)}</p></div><div className="plan-price"><strong>{money(plan.monthlyCents / 100)}</strong><span>{t('/mês proposto')}</span></div></div>
      <p className="plan-value">{t(plan.value)}</p>
      <div className="plan-tax"><Check size={16} aria-hidden="true"/><strong>{t('Consulta tributária')}</strong><span>{t('Planejada')}</span></div>
      <details className="plan-details"><summary>{t('Ver funcionalidades propostas')}</summary><ul>{plan.features.filter(feature=>feature!=='Consulta tributária').map(feature=><li key={feature}><Check size={16} aria-hidden="true"/>{t(feature)}</li>)}</ul></details>
      <ButtonLink href={landingDestinations.start} variant="secondary">{t('Começar agora')}</ButtonLink>
    </article>)}</div>
    <p className="plan-disclaimer">{t(landingPlanDisclaimer)}</p>
  </div></section>;
}

export function RetailScope() {
  const { t } = useLocale();
  return <section id="para-sua-loja" className="section-pad retail-scope"><div className="container"><h2>{t('Diferentes negócios. A mesma necessidade de entender seus números.')}</h2><p>{t('Suplementação é o nicho inicial de aplicação e validação proposta. O mecanismo poderá ser adaptado a outros pequenos varejistas; isso não significa cobertura fiscal ou validação já concluída em todos os setores.')}</p><ul>{['Suplementação alimentar','Vestuário','Cosméticos','Pet shops','Comércio de alimentos','Outros pequenos varejistas'].map(label=><li key={label}>{t(label)}</li>)}</ul></div></section>;
}

const questions = [
 ['produto','O que é a Prisma?','Uma plataforma em desenvolvimento de inteligência tributária e precificação. Conecta informações das compras ao contexto da empresa para apoiar decisões comerciais.'],
 ['empresas','Para quais empresas a Prisma foi criada?','Para micro e pequenos varejistas brasileiros. Suplementação é o nicho inicial de aplicação e validação proposta.'],
 ['reforma','Como a Prisma ajuda com a Reforma Tributária?','Permite explorar relações entre custos, créditos elegíveis e preços. As demonstrações são ilustrativas; a análise tributária automatizada ainda é planejada.'],
 ['regime','Preciso mudar meu regime tributário?','Não. A Prisma pretende gerar valor também para empresas que permanecem no Simples Nacional tradicional.'],
 ['notas','Basta importar minhas notas fiscais?','O perfil tributário e econômico da empresa complementa os dados do XML. A importação real ainda não está integrada nesta página.'],
 ['contador','A Prisma substitui meu contador?','Não. A Prisma transforma informações fiscais e financeiras em orientações comerciais. A apuração oficial e as decisões contábeis permanecem sob responsabilidade do profissional habilitado.'],
 ['gestao','Preciso trocar meu sistema de gestão?','Não é a proposta. A Prisma foi concebida como uma camada complementar de inteligência para decisões de compra e preço.'],
 ['planos','Qual é a diferença entre os planos?',landingPlanFAQ],
 ['dados','Como a Prisma trata os dados da minha empresa?','Nesta landing, os cenários são fictícios e os valores editados ficam na memória da página. O navegador guarda tema, idioma e a dispensa do aviso. O tratamento de dados reais terá regras próprias, descritas na política preliminar.'],
 ['compartilhamento','Minhas notas fiscais serão compartilhadas com outros comerciantes?','Esta demonstração não recebe nem compartilha notas reais. A futura inteligência regional deverá preservar notas, margens, fornecedores e estratégias privadas; suas regras e salvaguardas ainda precisam ser implementadas e validadas.'],
 ['exclusao','Posso solicitar a exclusão dos meus dados pessoais?','A LGPD prevê direitos de acesso, correção e eliminação nas hipóteses aplicáveis, com exceções legais de retenção. Você já pode limpar as preferências locais na Política de Cookies. O canal para solicitações sobre a futura operação está pendente de definição.'],
];
export function PrismaFAQ() {
  const { t, money } = useLocale();
  return <div id="duvidas" className="section-pad faq-surface"><div className="container"><FAQ className="prisma-faq" id="faq" title={<><span className="faq-eyebrow" aria-hidden="true">FAQ</span>{t('Tudo o que você precisa saber.')}</>} indicator={<Plus size={18}/>} items={questions.map(([id,question,answer])=>({id,question:t(question),answer:<p>{t(answer)}{id==='planos'&&<> {t(landingPlanPriceMessage,landingPlanPriceValues(money))}</>}</p>}))}/></div></div>;
}
