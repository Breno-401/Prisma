'use client';

import { useState } from 'react';
import './monitor-prisma.css';
import { FileCode2, ArrowRight, BellRing } from 'lucide-react';
import { useLocale } from './locale-provider';
import { ProcessSequence } from './vendor/composition/process/ProcessSequence';
import { PrismaMark } from './brand';
import { LandingValue } from './landing-value';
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
    <div className="tax-section-heading"><h2 id="reform-title">{t('Seu negócio está preparado para 2027?')}</h2><p>{t('A Reforma Tributária pode mudar custos, créditos e preços. Entenda o impacto nas suas compras antes de decidir.')}</p></div>
    <ProcessSequence className="reform-timeline" showIndex={false} pattern="responsive-horizontal" items={milestones.map(([year,title],index)=>({id:year,title:<button type="button" aria-pressed={active===index} onClick={()=>setActive(index)}><strong>{year}</strong><span>{t(title)}</span></button>,featured:active===index}))}/>
    <div className="reform-detail" aria-live="polite"><p>{t(milestones[active][2])}</p><a href={reformSource} target="_blank" rel="noopener noreferrer">{t('Cronograma oficial · Receita Federal')} <ArrowRight size={14} aria-hidden="true"/></a></div>
  </div></section>;
}

const xml = '<prod>\n  <xProd>Whey Protein 900g</xProd>\n  <qCom>10</qCom>\n  <vProd>800.00</vProd>\n  <vFrete>40.00</vFrete>\n  <vDesc>20.00</vDesc>\n</prod>';

export function InvoiceExperience() {
  const { t, money, units } = useLocale();
  const [stage, setStage] = useState(0);
  const result = pricingReferences(invoiceUnitCost,invoice.expenses,invoice.salesTax,invoice.margin,invoice.currentPrice);
  if (!result.valid) return null;
  const stages = ['Importação','Inteligência tributária','Inteligência econômica'];
  return <section id="prisma" className="section-pad invoice-section" aria-labelledby="invoice-title"><div className="container">
    <div className="tax-section-heading"><h2 id="invoice-title">{t('Da nota fiscal à decisão econômica.')}</h2><p>{t('Veja como uma compra pode orientar seu próximo preço.')}</p></div>

    <div className="invoice-workspace" id="como-funciona" data-particle-quiet>
      <div className="workspace-toolbar"><span><PrismaMark/> PRISMA / XML</span><span>{t('Simulação ilustrativa')}</span></div>
      <p className="invoice-guide">{t('Escolha uma etapa e acompanhe como a informação da compra vira uma referência de preço.')}</p><div className="invoice-steps" role="group" aria-label={t('Etapas da demonstração')}>{stages.map((label,index)=><button type="button" key={label} aria-pressed={stage===index} onClick={()=>setStage(index)}><span>0{index+1}</span>{t(label)}</button>)}</div>
      <div className="invoice-layout"><div className="invoice-document"><div><FileCode2 size={22} aria-hidden="true"/><strong>compra-exemplo.xml</strong></div><pre aria-label={t('Trecho XML ilustrativo')}><code>{xml}</code></pre><p>{t('Trecho didático de uma compra fictícia. Não é uma nota fiscal válida nem uma importação real.')}</p></div>
        <div className="invoice-insight" aria-live="polite" data-stage={stage}>
          {stage===0?<><h3>{t('Informações que já estão na compra')}</h3><dl className="data-ledger">{[['Produto','Whey Protein 900g'],['Fornecedor','Fornecedor ilustrativo A'],['Quantidade','10'],['Valor de aquisição',money(800)],['Frete',money(40)],['Descontos',money(20)],['Classificação fiscal','A conferir no XML'],['Tributos informados','A contextualizar no perfil']].map(([label,value])=><div key={label}><dt>{t(label)}</dt><dd>{t(value)}</dd></div>)}</dl></>:
          stage===1?<><h3>{t('O XML encontra o contexto da empresa.')}</h3><dl className="data-ledger"><div><dt>{t('Regime tributário')}</dt><dd>{t('Simples Nacional tradicional')}</dd></div><div><dt>{t('Despesas variáveis')}</dt><dd>8%</dd></div><div><dt>{t('Possíveis créditos elegíveis')}</dt><dd>{t('Não considerados neste exemplo')}</dd></div><div><dt>{t('Regras e condições comerciais')}</dt><dd>{t('Dependem do perfil e da operação')}</dd></div></dl><p>{t('O perfil tributário e econômico é configurado inicialmente. O XML complementa a análise; não determina sozinho créditos ou um preço ideal.')}</p></>:
          <><h3>{t('Informação fiscal. Decisão comercial.')}</h3><dl className="data-ledger financial-ledger"><div><dt>{t('Custo efetivo estimado')}</dt><dd>{money(invoiceUnitCost)}</dd></div><div><dt>{t('Preço mínimo')}</dt><dd>{money(result.minimum)}</dd></div><div><dt>{t('Preço-alvo · contribuição de 30%')}</dt><dd>{money(result.target!)}</dd></div><div><dt title={t('Contribuição atual por unidade')}>{t('Quanto sobra por venda')}</dt><dd>{money(result.contribution)}</dd></div><div><dt>{t('Margem de contribuição atual')}</dt><dd>{units(Number(((result.currentMargin??0)*100).toFixed(1)))}%</dd></div></dl><p>{t('Frete e desconto alteram o custo unitário de R$ 80 para R$ 82. Esses R$ 2 também entram na decisão de preço.')}</p></>}
          <button className="inline-action" type="button" onClick={()=>setStage((stage+1)%3)}>{stage===2?t('Rever exemplo'):stage===0?t('Explorar uma nota fiscal'):t('Próxima etapa')} <ArrowRight size={16} aria-hidden="true"/></button>
        </div>
      </div>
      <p className="invoice-data-note">{t('Demonstração com dados fictícios. Nenhum arquivo real é enviado.')}</p>
      <p className="workspace-note">{t('Simulação: despesas variáveis de 8%, sem crédito de compra considerado. O preço mínimo cobre os custos modelados; despesas fixas e demanda exigem análise adicional.')}</p>
    </div>
  </div></section>;
}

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
