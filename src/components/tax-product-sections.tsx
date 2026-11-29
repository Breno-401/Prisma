'use client';

import { useState, type CSSProperties } from 'react';
import './segmented-motion.css';
import './monitor-prisma.css';
import { ArrowRight, BellRing } from 'lucide-react';
import { useLocale } from './locale-provider';
import { ProcessSequence } from './vendor/composition/process/ProcessSequence';
import { LandingValue } from './landing-value';
import { pricingReferences } from '@/lib/pricing-references';

const reformSource = 'https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/acoes-e-programas/reforma-tributaria-do-consumo/entenda/entenda-a-reforma-tributaria-do-consumo';
const milestones = [
  ['2026', 'Adaptação e testes', 'Ano de testes da CBS e do IBS.'],
  ['2027', 'Novas etapas', 'Entrada da CBS e extinção do PIS/Cofins, conforme a transição legal.'],
  ['2029–2032', 'Transição progressiva', 'Substituição gradual do ICMS e do ISS pelo IBS.'],
  ['2033', 'Novo modelo', 'Conclusão prevista da transição geral, com vigência integral do novo modelo.'],
];

export function ReformTimeline() {
  const { t } = useLocale();
  const [active, setActive] = useState(1);
  return <section id="reforma" className="section-pad reform-section" aria-labelledby="reform-title"><div className="container">
    <div className="tax-section-heading"><h2 id="reform-title">{t('Seu negócio está preparado para 2027?')}</h2><p>{t('A Reforma Tributária pode mudar custos, créditos e preços. Entenda o impacto nas suas compras antes de decidir.')}</p></div>
    <div className="reform-selection" style={{'--timeline-index':active,'--timeline-mobile-x':active%2,'--timeline-mobile-y':Math.floor(active/2)} as CSSProperties}><ProcessSequence className="reform-timeline" showIndex={false} pattern="responsive-horizontal" items={milestones.map(([year,title],index)=>({id:year,title:<button type="button" aria-pressed={active===index} onClick={()=>setActive(index)}><strong>{year}</strong><span>{t(title)}</span></button>,featured:active===index}))}/></div>
    <div className="reform-detail" aria-live="polite"><p key={active} className="reform-description">{t(milestones[active][2])}</p><a href={reformSource} target="_blank" rel="noopener noreferrer">{t('Cronograma oficial · Receita Federal')} <ArrowRight size={14} aria-hidden="true"/></a></div>
  </div></section>;
}

export {TaxCreditConsultation as InvoiceExperience} from './tax-credit-consultation';

export function OpportunityMonitor() {
  const { t, money, units } = useLocale();
  const [changed, setChanged] = useState(true);
  const old = pricingReferences(80,0.08,0,0.3,129.9);
  const cost = changed ? 86 : 80;
  const next = pricingReferences(cost,0.08,0,0.3,129.9);
  if (!old.valid||!next.valid) return null;
  const reduction = old.contribution - next.contribution;
  const increase = (cost - 80) / 80 * 100;
  return <section id="monitor" className="section-pad monitor-section" aria-labelledby="monitor-title"><div className="container monitor-layout">
    <div><h2 id="monitor-title">{t('Quando seus custos mudam, você precisa saber.')}</h2><p>{t('Identifique mudanças nos seus custos antes que elas comprometam suas margens.')}</p><p className="monitor-status">{t('Monitoramento contínuo é uma funcionalidade planejada. Valores ilustrativos.')}</p></div>
    <div className="monitor-preview monitor-notification" data-particle-quiet data-changed={changed}>
      <header><span><BellRing size={17} aria-hidden="true"/> {t('Monitor Prisma')}</span><span>{changed?t('Cenário atualizado'):t('Cenário anterior')}</span></header>
      <div className="monitor-impact" aria-live="polite" aria-atomic="true"><strong><LandingValue>{money(reduction * 100)}</LandingValue></strong><span>{t('de contribuição a menos em 100 vendas')}</span></div>
      <p className="monitor-per-sale"><strong><LandingValue>{money(reduction)}</LandingValue></strong> {t('a menos por venda, mantendo o preço atual.')}</p>
      <div className="monitor-cost-change"><span>{t('Custo anterior')}<strong>{money(80)}</strong></span><span>{t('Novo custo')}<strong><LandingValue>{money(cost)}</LandingValue></strong></span><span className="monitor-cost-increase"><LandingValue>{'+'+units(Number(increase.toFixed(1)))+'%'}</LandingValue><span>{t('no custo')}</span></span></div>
      <div className="monitor-impact-track" aria-hidden="true"><span className="monitor-base"/><span className="monitor-delta" style={{transform:'scaleX('+((cost-80)/86)+')'}}/></div>
      <div className="monitor-target"><span>{t('Novo preço-alvo estimado')}</span><strong><LandingValue>{money(next.target!)}</LandingValue></strong></div>
      <button type="button" className="inline-action" aria-pressed={!changed} onClick={()=>setChanged(!changed)}>{changed?t('Ver cenário anterior'):t('Ver cenário atualizado')} <ArrowRight size={16} aria-hidden="true"/></button>
      <p className="monitor-assumptions">{t('Hipótese: preço atual de R$ 129,90, despesas de 8% e contribuição-alvo de 30%, sem tributos adicionais ou créditos. Não é previsão de vendas nem garantia de recuperação da contribuição.')}</p>
    </div>
  </div></section>;
}
