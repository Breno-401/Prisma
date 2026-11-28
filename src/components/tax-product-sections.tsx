'use client';

import { useState } from 'react';
import { FileCode2, ArrowRight, BellRing } from 'lucide-react';
import { useLocale } from './locale-provider';
import { ProcessSequence } from './vendor/composition/process/ProcessSequence';
import { TaxFlow } from './tax-flow';
import { pricingReferences, invoiceExample as invoice, invoiceUnitCost } from '@/lib/pricing-references';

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
    <div className="tax-section-heading"><h2 id="reform-title">{t('Seu negócio está preparado para 2027?')}</h2><p>{t('A Reforma Tributária transforma os impostos sobre o consumo. Custos de aquisição, condições comerciais, créditos e estratégias de preço podem mudar. O pequeno empresário não precisa enfrentar essa transformação sozinho.')}</p></div>
    <ProcessSequence className="reform-timeline" showIndex={false} pattern="responsive-horizontal" items={milestones.map(([year,title],index)=>({id:year,title:<button type="button" aria-pressed={active===index} onClick={()=>setActive(index)}><strong>{year}</strong><span>{t(title)}</span></button>,featured:active===index}))}/>
    <div className="reform-detail" aria-live="polite"><p>{t(milestones[active][2])}</p><a href={reformSource} target="_blank" rel="noopener noreferrer">{t('Cronograma oficial · Receita Federal')} <ArrowRight size={14} aria-hidden="true"/></a></div>
  </div></section>;
}

const xml = '<prod>\n  <xProd>Whey Protein 900g</xProd>\n  <qCom>10</qCom>\n  <vProd>800.00</vProd>\n  <vFrete>40.00</vFrete>\n  <vDesc>20.00</vDesc>\n</prod>';

export function InvoiceExperience() {
  const { t, money } = useLocale();
  const [stage, setStage] = useState(0);
  const result = pricingReferences(invoiceUnitCost,invoice.expenses,invoice.salesTax,invoice.margin,invoice.currentPrice);
  if (!result.valid) return null;
  const stages = ['Importação','Inteligência tributária','Inteligência econômica'];
  return <section id="prisma" className="section-pad invoice-section" aria-labelledby="invoice-title"><div className="container">
    <div className="tax-section-heading"><h2 id="invoice-title">{t('Sua nota fiscal sabe mais sobre seu negócio do que você imagina.')}</h2><p>{t('Da nota fiscal à decisão de preço.')}</p></div>
    <div className="invoice-workspace" data-particle-quiet>
      <div className="workspace-toolbar"><span><FileCode2 size={18} aria-hidden="true"/> PRISMA / XML</span><span>{t('Simulação ilustrativa')}</span></div>
      <div className="invoice-steps" role="group" aria-label={t('Etapas da demonstração')}>{stages.map((label,index)=><button type="button" key={label} aria-pressed={stage===index} onClick={()=>setStage(index)}><span>0{index+1}</span>{t(label)}</button>)}</div>
      <div className="invoice-layout"><div className="invoice-document"><div><FileCode2 size={22} aria-hidden="true"/><strong>compra-exemplo.xml</strong></div><pre aria-label={t('Trecho XML ilustrativo')}><code>{xml}</code></pre><p>{t('Trecho didático de uma compra fictícia. Não é uma nota fiscal válida nem uma importação real.')}</p></div>
        <div className="invoice-insight" aria-live="polite">
          {stage===0?<><h3>{t('Informações que já estão na compra')}</h3><dl className="data-ledger">{[['Produto','Whey Protein 900g'],['Fornecedor','Fornecedor ilustrativo A'],['Quantidade','10'],['Valor de aquisição',money(800)],['Frete',money(40)],['Descontos',money(20)],['Classificação fiscal','A conferir no XML'],['Tributos informados','A contextualizar no perfil']].map(([label,value])=><div key={label}><dt>{t(label)}</dt><dd>{t(value)}</dd></div>)}</dl></>:
          stage===1?<><h3>{t('O XML encontra o contexto da empresa.')}</h3><dl className="data-ledger"><div><dt>{t('Regime tributário')}</dt><dd>{t('Simples Nacional tradicional')}</dd></div><div><dt>{t('Despesas variáveis')}</dt><dd>8%</dd></div><div><dt>{t('Possíveis créditos elegíveis')}</dt><dd>{t('Não considerados neste exemplo')}</dd></div><div><dt>{t('Regras e condições comerciais')}</dt><dd>{t('Dependem do perfil e da operação')}</dd></div></dl><p>{t('O perfil tributário e econômico é configurado inicialmente. O XML complementa a análise; não determina sozinho créditos ou um preço ideal.')}</p></>:
          <><h3>{t('Informação fiscal. Decisão comercial.')}</h3><dl className="data-ledger financial-ledger"><div><dt>{t('Custo efetivo estimado')}</dt><dd>{money(invoiceUnitCost)}</dd></div><div><dt>{t('Preço mínimo')}</dt><dd>{money(result.minimum)}</dd></div><div><dt>{t('Preço-alvo · contribuição de 30%')}</dt><dd>{money(result.target!)}</dd></div><div><dt>{t('Contribuição atual por unidade')}</dt><dd>{money(result.contribution)}</dd></div></dl><p>{t('Frete e desconto alteram o custo unitário de R$ 80 para R$ 82. Esses R$ 2 também entram na decisão de preço.')}</p></>}
          <button className="inline-action" type="button" onClick={()=>setStage((stage+1)%3)}>{stage===2?t('Rever exemplo'):t('Próxima etapa')} <ArrowRight size={16} aria-hidden="true"/></button>
        </div>
      </div>
      <details className="invoice-flow" open><summary>{t('Veja as informações atravessando a Prisma')}</summary><TaxFlow/></details>
      <p className="workspace-note">{t('Simulação: despesas variáveis de 8%, sem crédito de compra considerado. O preço mínimo cobre os custos modelados; despesas fixas e demanda exigem análise adicional.')}</p>
    </div>
  </div></section>;
}

export function PricingLab() {
  const { t, money } = useLocale();
  const [values, setValues] = useState({cost:'80',expenses:'8',tax:'0',margin:'30',price:'129.90'});
  const result = pricingReferences(Number(values.cost||NaN),Number(values.expenses||NaN)/100,Number(values.tax||NaN)/100,Number(values.margin||NaN)/100,Number(values.price||NaN));
  const fields = [['cost','Custo efetivo de aquisição'],['expenses','Despesas variáveis (%)'],['tax','Tributos sobre a venda (%)'],['margin','Contribuição desejada (%)'],['price','Preço atual']] as const;
  return <div id="analise" className="pricing-lab" data-particle-quiet><div className="pricing-inputs">{fields.map(([key,label])=><label key={key} htmlFor={`reference-${key}`}><span>{t(label)}</span><input id={`reference-${key}`} type="number" min="0" max={['expenses','tax','margin'].includes(key)?'100':'1000000'} step="0.01" value={values[key]} onChange={e=>setValues({...values,[key]:e.target.value})}/></label>)}</div>
    {result.valid?<div aria-live="polite"><div className="price-references">{[['Preço mínimo',money(result.minimum),'Custos e despesas variáveis'],['Preço-alvo',result.target===null?'—':money(result.target),'Conforme a contribuição desejada'],['Referência de mercado',money(99.9),'Concorrente hipotético, sem pesquisa real']].map(([label,value,detail])=><div key={label}><span>{t(label)}</span><strong>{value}</strong><p>{t(detail)}</p></div>)}</div><div className="reference-contribution"><span>{t('Contribuição atual por unidade')}</span><strong>{money(result.contribution)}</strong><div className="reference-track" aria-hidden="true"><span style={{width:`${Math.min(100,Math.max(0,(result.currentMargin??0)*100))}%`}}/></div></div>{result.target===null&&<p className="pricing-error">{t('A margem desejada não cabe nessas premissas. Reduza as taxas ou a margem para calcular um alvo finito.')}</p>}</div>:<p role="alert" className="pricing-error">{t('Informe valores válidos. A soma de despesas e tributos deve ser menor que 100%.')}</p>}
    <p className="fine-print">{t('Taxas são hipóteses editáveis, não alíquotas oficiais. Zero no campo de tributos não significa isenção. Contribuição não é lucro líquido; preços não garantem demanda ou competitividade.')}</p>
  </div>;
}

export function OpportunityMonitor() {
  const { t, money } = useLocale();
  const [changed, setChanged] = useState(true);
  const old = pricingReferences(80,0.08,0,0.3,129.9);
  const next = pricingReferences(changed?86:80,0.08,0,0.3,129.9);
  if (!old.valid||!next.valid) return null;
  return <section className="section-pad monitor-section" aria-labelledby="monitor-title"><div className="container monitor-layout"><div><h2 id="monitor-title">{t('Quando seus custos mudam, você precisa saber.')}</h2><p>{t('Novas notas e mudanças nas regras aplicáveis poderão sinalizar produtos que merecem revisão. Monitoramento contínuo é uma funcionalidade planejada.')}</p></div><div className="monitor-preview" data-particle-quiet><header><span><BellRing size={17} aria-hidden="true"/> {t('Monitor Prisma')}</span><span>{t('Prévia conceitual')}</span></header><h3>{changed?t('Seu custo de aquisição mudou. Manter o preço atual pode comprometer sua margem.'):t('Nenhuma mudança nesta hipótese.')}</h3><dl className="data-ledger"><div><dt>{t('Custo anterior')}</dt><dd>{money(80)}</dd></div><div><dt>{t('Novo custo')}</dt><dd>{money(changed?86:80)}</dd></div><div><dt>{t('Preço-alvo anterior')}</dt><dd>{money(old.target!)}</dd></div><div><dt>{t('Novo preço-alvo estimado')}</dt><dd>{money(next.target!)}</dd></div></dl><p>{changed?t('Motivo: uma nova compra hipotética muda o custo. O alvo mantém contribuição desejada de 30% e despesas de 8%, sem tributos adicionais ou créditos considerados.'):t('Cenário de referência: custo e preço-alvo permanecem iguais. As demais premissas são mantidas.')}</p><button type="button" className="inline-action" onClick={()=>setChanged(!changed)}>{changed?t('Ver cenário anterior'):t('Simular nova nota')} <ArrowRight size={16} aria-hidden="true"/></button></div></div></section>;
}
