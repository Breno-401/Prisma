'use client';

import {landingDestinations} from '@/lib/landing-destinations';

import {useEffect,useRef,useState} from 'react';
import {FileCode2,ArrowRight} from 'lucide-react';
import {useLocale} from './locale-provider';
import {LandingValue} from './landing-value';
import {PrismaMark} from './brand';
import {landingPlans} from '@/lib/landing-plans';
import {taxCreditDemo,type TaxCreditScenario} from '@/lib/tax-credit-demo';
import './tax-consultation.css';

const journey=['Importe suas notas fiscais.','Confirme o perfil tributário da sua empresa.','Identifique possíveis créditos e oportunidades.','Valide com seu contador para a apuração fiscal.'];
const source='https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2026/setembro/simples-nacional-2027-entenda-os-novos-prazos-e-faca-sua-escolha-com-consciencia-e-tranquilidade/';

export function TaxCreditConsultation() {
  const {t,money}=useLocale();
  const [scenario,setScenario]=useState<TaxCreditScenario>('simples');
  const [eligible,setEligible]=useState(false);
  const [analysis,setAnalysis]=useState<ReturnType<typeof taxCreditDemo>|null>(null);
  const workspace=useRef<HTMLDivElement>(null);
  const amount=(value:number|undefined)=>value===undefined?'—':money(value/100);
  const choose=(next:TaxCreditScenario)=>{setScenario(next);setAnalysis(null);if(next==='simples')setEligible(false);};
  useEffect(()=>{
    if(!analysis||!workspace.current)return;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    if(reduced.matches||document.hidden)return;
    const animations=[...workspace.current.querySelectorAll<HTMLElement>('[data-tax-reveal]')].flatMap((node,index)=>node.animate?[node.animate([{opacity:.45,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:240,delay:index*35,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'})]:[]);
    const finish=()=>{if(reduced.matches||document.hidden)animations.forEach(animation=>animation.finish());};
    reduced.addEventListener('change',finish);document.addEventListener('visibilitychange',finish);
    return()=>{reduced.removeEventListener('change',finish);document.removeEventListener('visibilitychange',finish);animations.forEach(animation=>animation.cancel());};
  },[analysis]);
  return <section id="prisma" className="section-pad invoice-section tax-consultation" aria-labelledby="invoice-title"><div className="container">
    <div className="tax-section-heading"><h2 id="invoice-title">{t('Quanto dessa compra pode virar crédito tributário?')}</h2><p>{t('Descubra o que uma nota fiscal pode revelar sobre os impostos da sua empresa.')}</p></div>
    <div ref={workspace} className="invoice-workspace tax-consultation-workspace" id="como-funciona" data-particle-quiet>
      <div className="workspace-toolbar"><span><PrismaMark/> PRISMA / {t('Consulta tributária')}</span><span>{t('Simulação ilustrativa')}</span></div>
      <div className="tax-consultation-grid">
        <div className="tax-consultation-input">
          <div className="tax-invoice"><div><FileCode2 size={20} aria-hidden="true"/><span>nota-fiscal-exemplo.xml</span></div><span>{t('Valor da compra')}</span><strong>{money(1000)}</strong><span>{t('Mercadoria destinada à revenda')}</span></div>
          <fieldset className="tax-scenario"><legend>{t('Selecione seu cenário tributário')}</legend><div><label><input type="radio" name="tax-consultation-scenario" checked={scenario==='simples'} onChange={()=>choose('simples')}/><span>{t('Simples tradicional')}</span></label><label><input type="radio" name="tax-consultation-scenario" checked={scenario==='regular'} onChange={()=>choose('regular')}/><span>{t('Simples híbrido')}<small>{t('IBS/CBS no regime regular')}</small></span></label></div></fieldset>
          <label className="tax-eligibility"><input type="checkbox" disabled={scenario==='simples'} checked={eligible} onChange={e=>{setEligible(e.target.checked);setAnalysis(null);}}/><span>{t('Simular crédito integralmente elegível')}<small>{t('Hipótese a confirmar com seu contador. Não autoriza o aproveitamento de créditos.')}</small></span></label>
          <button type="button" className="button button-primary tax-analyze" onClick={()=>setAnalysis(taxCreditDemo(scenario,eligible))}>{t('Analisar nota fiscal')}<ArrowRight size={16} aria-hidden="true"/></button>
          <p className="tax-data-note">{t('Demonstração com dados fictícios. Nenhum arquivo real é enviado.')}</p>
        </div>
        <div className="tax-consultation-result" data-analyzed={!!analysis}>
          <div className="tax-credit-primary" data-tax-reveal aria-live="polite" aria-atomic="true"><span>{t('Redução hipotética no valor a recolher')}</span><strong><LandingValue>{amount(analysis?.usedCreditCents)}</LandingValue></strong><span>{!analysis?t('Escolha o cenário e analise a nota fictícia.'):analysis.scenario==='simples'?t('Sem créditos próprios de IBS/CBS nesta compra.'):analysis.usedCreditCents>0?t('Condicionada à elegibilidade e à confirmação fiscal.'):t('Nenhum crédito sem a hipótese de elegibilidade.')}</span></div>
          <dl className="tax-credit-ledger"><div data-tax-reveal><dt>{t('Tributos a pagar antes do crédito')}</dt><dd><LandingValue>{amount(analysis?.debitCents)}</LandingValue></dd></div><div data-tax-reveal><dt>{t('Crédito elegível utilizado')}</dt><dd><LandingValue>{amount(analysis?.usedCreditCents)}</LandingValue></dd></div><div data-tax-reveal><dt>{t('Tributos restantes a pagar')}</dt><dd><LandingValue>{amount(analysis?.remainingCents)}</LandingValue></dd></div></dl>
          <div className="tax-credit-track" aria-hidden="true"><span className="tax-still-due" style={{transform:'scaleX('+(analysis?.remainingShare??0)+')'}}/><span className="tax-credit-used" style={{transform:'translateX('+((analysis?.remainingShare??0)*100)+'%) scaleX('+(analysis?.creditShare??0)+')'}}/></div>
          <p className="tax-credit-meaning">{t('Crédito tributário não é dinheiro depositado na sua conta. Quando elegível e aproveitável, ele pode reduzir o valor dos tributos correspondentes que sua empresa precisa pagar.')}</p>
          <details className="tax-credit-assumptions"><summary>{t('Entender as premissas')}</summary><p>{t('R$ 300 de débitos e R$ 120 de crédito são valores hipotéticos de um mesmo tributo no período. Não resultam de uma alíquota oficial aplicada à compra. IBS e CBS devem ser calculados separadamente em uma análise real.')}</p><p>{t('Porte empresarial não determina direito a crédito. Esta demonstração não apura, compensa tributos ou altera regimes e não recomenda o híbrido com base em uma compra.')}</p><a href={source} target="_blank" rel="noopener noreferrer">{t('Opção de IBS/CBS no regime regular · Receita Federal')}</a></details>
        </div>
      </div>
      <div className="tax-next" data-visible={!!analysis} aria-hidden={!analysis} data-tax-reveal><ol>{journey.map((step,index)=><li key={step}><span>{'0'+(index+1)}</span>{t(step)}</li>)}</ol><div><a className="inline-action" href={landingDestinations.invoices} tabIndex={analysis?0:-1}>{t('Analisar minhas notas fiscais')}<ArrowRight size={15} aria-hidden="true"/></a><p>{t('Importação real em desenvolvimento. Explore a plataforma com dados fictícios.')}</p></div></div>
      <p className="tax-plan-note">{t('Consulta prevista nos planos {micro} e {epp}.',{micro:landingPlans[0].name,epp:landingPlans[1].name})}</p>
    </div>
  </div></section>;
}
