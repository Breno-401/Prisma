'use client';

import { Check } from 'lucide-react';
import { useLocale } from './locale-provider';
import { FAQ } from './vendor/sections/faq/FAQ';
import { ButtonLink } from './ui';

const essential = ['Importação de XML','Inteligência tributária','Precificação individual de produtos','Análise de custos efetivos','Comparação econômica de fornecedores','Simulações financeiras','Alertas de margem'];
const intelligence = ['Pesquisa de preços de mercado','Comparação com concorrentes','Análise de competitividade','Histórico de preços','Identificação de oportunidades comerciais','Comparação de produtos equivalentes'];
export function CommercialPlans() {
  const { t, money } = useLocale();
  return <section id="planos" className="section-pad plans-section" aria-labelledby="plans-title"><div className="container"><div className="tax-section-heading"><h2 id="plans-title">{t('Inteligência para a sua próxima decisão.')}</h2><p>{t('Duas propostas de plano, ainda em validação. Funcionalidades planejadas, sem cobrança ou contratação nesta página.')}</p></div><div className="plan-comparison">{[false,true].map(advanced=><article key={String(advanced)}><h3>Prisma {advanced?'Intelligence':'Essencial'}</h3><p>{advanced?t('Para compreender sua empresa e o mercado em que atua.'):t('Para compreender seus custos, impostos e preços.')}</p><div className="plan-price"><strong>{money(advanced?99.9:49.9)}</strong><span>{t('/mês proposto')}</span></div><div className="plan-preview"><span>{advanced?t('Inteligência de mercado'):t('Inteligência da empresa')}</span><strong>{advanced?t('Comparar'):t('Compreender')}</strong><span>{advanced?t('Concorrência e oportunidades'):t('Custos, impostos e preços')}</span></div><details className="plan-details"><summary>{t('Ver funcionalidades propostas')}</summary>{advanced&&<p className="plan-includes">{t('Tudo do Essencial, mais:')}</p>}<ul>{(advanced?intelligence:essential).map(feature=><li key={feature}><Check size={16} aria-hidden="true"/>{t(feature)}</li>)}</ul></details><ButtonLink href="#analise" variant="secondary">{advanced?t('Conhecer o Intelligence'):t('Conhecer o Essencial')}</ButtonLink></article>)}</div></div></section>;
}

export function RetailScope() {
  const { t } = useLocale();
  return <section id="para-sua-loja" className="section-pad retail-scope"><div className="container"><h2>{t('Diferentes negócios. A mesma necessidade de entender seus números.')}</h2><p>{t('Suplementação é o nicho inicial de aplicação e validação proposta. O mecanismo poderá ser adaptado a outros pequenos varejistas; isso não significa cobertura fiscal ou validação já concluída em todos os setores.')}</p><ul>{['Suplementação alimentar','Vestuário','Cosméticos','Pet shops','Comércio de alimentos','Outros pequenos varejistas'].map(label=><li key={label}>{t(label)}</li>)}</ul></div></section>;
}

const questions = [
 ['contador','A Prisma substitui meu contador?','Não. A Prisma transforma informações fiscais e financeiras em orientações comerciais. A apuração oficial e as decisões contábeis permanecem sob responsabilidade do profissional habilitado.'],
 ['regime','Preciso mudar meu regime tributário?','Não. A Prisma pretende gerar valor também para empresas que permanecem no Simples Nacional tradicional.'],
 ['nota','Basta importar uma nota fiscal?','A nota fiscal fornece informações sobre a compra. O perfil tributário e econômico da empresa complementa a análise.'],
 ['impostos','A Prisma garante redução de impostos?','Não. O aproveitamento de créditos e os efeitos tributários dependem das regras legais e da situação específica da empresa.'],
 ['sistema','Preciso substituir meu sistema de gestão?','Não é essa a proposta. A Prisma pretende atuar como uma camada complementar de inteligência econômica.'],
];
export function PrismaFAQ() {
  const { t } = useLocale();
  return <div className="section-pad faq-surface"><div className="container"><FAQ className="prisma-faq" id="duvidas" title={t('Dúvidas simples. Respostas claras.')} items={questions.map(([id,question,answer])=>({id,question:t(question),answer:<p>{t(answer)}</p>}))}/></div></div>;
}
