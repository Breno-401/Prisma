'use client';

import { useState, type CSSProperties } from 'react';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import { useLocale } from './locale-provider';
import { LandingValue } from './landing-value';
import { ButtonLink } from './ui';
import { CTAComposition } from './vendor/composition/cta/CTAComposition';
import { BackgroundSurface } from './vendor/foundations/backgrounds/BackgroundSurface';
import { calculateLandingROI, landingROIPlans, ROI_LIMITS, validROIUnits, validROIImprovement, type LandingROIPlan } from '@/lib/landing-roi';
import './landing-roi.css';

const numeric = (value: string) => value.trim() === '' ? NaN : Number(value);
const progress = (value: number, maximum: number) => ({ '--roi-progress': `${Math.min(100,Math.max(0,value / maximum * 100))}%` } as CSSProperties);
const segment = (ratio: number, start: number) => ({ '--roi-portion': ratio, '--roi-start': `${start * 100}%` } as CSSProperties);

export function LandingROI() {
  const { t, money, units: formatUnits } = useLocale();
  const [volume, setVolume] = useState('200');
  const [improvement, setImprovement] = useState('2.00');
  const [volumeMax, setVolumeMax] = useState(1000);
  const [improvementMax, setImprovementMax] = useState(10);
  const [plan, setPlan] = useState<LandingROIPlan>('essential');
  const count = numeric(volume), addition = numeric(improvement);
  const validCount = validROIUnits(count), validAddition = validROIImprovement(addition);
  const result = calculateLandingROI(count,addition,plan);
  const cents = (value: number | null) => value === null ? '—' : money(value / 100);
  const monthly = cents(result.valid ? result.monthlyBenefitCents : null);
  const annual = cents(result.valid ? result.annualBenefitCents : null);
  const shares = result.valid ? result.shares : { covered: 0, benefit: 0, gap: 0 };
  const reset = () => { setVolume('200');setImprovement('2.00');setPlan('essential');setVolumeMax(1000);setImprovementMax(10); };
  const updateVolume = (value: string) => {
    setVolume(value);
    const next = numeric(value);
    if (validROIUnits(next)) setVolumeMax(previous => Math.max(previous,Math.ceil(next / 1000) * 1000));
  };
  const updateImprovement = (value: string) => {
    setImprovement(value);
    const next = numeric(value);
    if (validROIImprovement(next)) setImprovementMax(previous => Math.max(previous,Math.ceil(next / 10) * 10));
  };

  return <BackgroundSurface mode="clean" className="roi-surface section-pad"><div className="container">
    <CTAComposition id="retorno" className="roi-composition" pattern="media"
      eyebrow={<span className="roi-eyebrow">{t('INTELIGÊNCIA QUE PODE SE PAGAR')}</span>}
      title={t('Quanto a Prisma poderia devolver ao seu negócio?')}
      description={<p>{t('Pequenas melhorias em cada venda podem fazer uma grande diferença no final do mês. Simule quanto uma decisão mais inteligente poderia representar para sua empresa.')}</p>}
      actions={<div className="roi-controls">
        <div className="roi-control">
          <div className="roi-input-line"><label htmlFor="roi-volume">{t('Produtos vendidos por mês')}</label><input id="roi-volume" type="number" inputMode="numeric" min="0" max={ROI_LIMITS.units} step="1" value={volume} data-long={volume.length > 6} onChange={event => updateVolume(event.target.value)} aria-invalid={!validCount} aria-describedby={!validCount?'roi-volume-help roi-error':'roi-volume-help'}/></div>
          <input className="roi-slider" type="range" min="0" max={volumeMax} step="1" value={validCount ? count : 0} onChange={event => setVolume(event.target.value)} aria-label={t('Ajustar quantidade de produtos')} aria-valuetext={validCount ? formatUnits(count) : t('Informe uma quantidade válida')} style={progress(validCount ? count : 0,volumeMax)}/>
          <div className="roi-range-scale" aria-hidden="true"><span>0</span><span>{formatUnits(volumeMax)}</span></div>
          <p id="roi-volume-help">{t('Considere apenas as unidades beneficiadas pela melhoria simulada.')}</p>
        </div>
        <div className="roi-control">
          <div className="roi-input-line"><label htmlFor="roi-improvement">{t('Contribuição adicional por produto')}</label><div className="roi-currency-input"><span aria-hidden="true">R$</span><input id="roi-improvement" type="number" inputMode="decimal" min="0" max={ROI_LIMITS.improvement} step="0.01" value={improvement} data-long={improvement.length > 4} onChange={event => updateImprovement(event.target.value)} aria-invalid={!validAddition} aria-describedby={!validAddition?'roi-addition-help roi-error':'roi-addition-help'}/></div></div>
          <input className="roi-slider" type="range" min="0" max={improvementMax} step="0.01" value={validAddition ? addition : 0} onChange={event => setImprovement(event.target.value)} aria-label={t('Ajustar contribuição adicional por produto')} aria-valuetext={validAddition ? money(addition) : t('Informe uma melhoria válida')} style={progress(validAddition ? addition : 0,improvementMax)}/>
          <div className="roi-range-scale" aria-hidden="true"><span>{money(0)}</span><span>{money(improvementMax)}</span></div>
          <p id="roi-addition-help">{t('Hipótese de melhoria por unidade: compra, preço ou despesas variáveis. Esse ganho não é atribuído automaticamente à Prisma.')}</p>
        </div>
        <fieldset className="roi-plans"><legend>{t('Plano selecionado')}</legend><div>{landingROIPlans.map(item => <label key={item.id}><input type="radio" name="roi-plan" value={item.id} checked={plan === item.id} onChange={() => setPlan(item.id)}/><span><strong>{item.name}</strong><span>{money(item.monthlyCents / 100)} {t('/mês proposto')}</span></span></label>)}</div></fieldset>
        <p className="roi-plan-note">{t('Trocar o plano mantém sua hipótese de melhoria. Isso não significa que os planos gerem o mesmo resultado na prática.')}</p>
        <button type="button" className="inline-action roi-reset" onClick={reset}><RotateCcw size={14} aria-hidden="true"/>{t('Restaurar exemplo')}</button>
      </div>}
      media={<div className="roi-statement" data-state={result.valid ? result.kind : 'invalid'} data-particle-quiet>
        <header><span>PRISMA / {t('Retorno econômico')}</span><span>{t('Simulação ilustrativa')}</span></header>
        <div className="roi-primary" aria-live="polite" aria-atomic="true"><span>{t('Benefício potencial após assinatura')}</span><strong data-long={monthly.length > 16}><LandingValue>{monthly}</LandingValue></strong><span>{t('por mês')}</span></div>
        <dl className="roi-ledger"><div><dt>{t('Contribuição adicional mensal estimada')}</dt><dd><LandingValue>{cents(result.valid ? result.additionalMonthlyCents : null)}</LandingValue></dd></div><div><dt>{t('Investimento mensal na Prisma')}</dt><dd><LandingValue>{cents(result.valid ? result.subscriptionCents : null)}</LandingValue></dd></div></dl>
        <div className="roi-chart"><p>{t('Como a hipótese se divide')}</p><div className="composition-track roi-track" aria-hidden="true"><span className="roi-covered" style={segment(shares.covered,0)}/><span className="roi-benefit" style={segment(shares.benefit,shares.covered)}/><span className="roi-gap" style={segment(shares.gap,shares.covered+shares.benefit)}/></div><div className="roi-chart-legend"><span><i className="roi-covered"/>{result.valid && result.kind === 'negative' ? t('Parcela coberta') : t('Assinatura')}</span><span><i className={result.valid && result.kind === 'negative'?'roi-gap':'roi-benefit'}/>{result.valid && result.kind === 'negative' ? t('Falta para cobrir') : t('Benefício potencial')}</span></div></div>
        <div className="roi-annual"><span>{t('Saldo anual condicionado')}</span><strong data-long={annual.length > 16}><LandingValue>{annual}</LandingValue></strong><p>{t('Mantendo volume, melhoria e assinatura por 12 meses.')}</p></div>
        <div className="roi-context" id="roi-error" role={!result.valid?'alert':undefined}>
          {!result.valid ? <p>{t('Informe uma quantidade inteira entre 0 e 1.000.000 e uma melhoria entre R$ 0,00 e R$ 10.000,00, com até duas casas decimais.')}</p>
            : result.kind === 'positive' ? <p>{t('Com a melhoria simulada, {count} vendas seriam suficientes para compensar sua assinatura.',{count:formatUnits(result.breakEvenUnits!)})}</p>
              : result.kind === 'balanced' ? <p>{t('Esta hipótese apenas cobre a assinatura. Não há saldo adicional.')}</p>
                : <p>{t('Neste cenário, faltam {amount} por mês para cobrir a assinatura.',{amount:money(-result.monthlyBenefitCents / 100)})}</p>}
          <p className="roi-threshold">{result.valid && result.kind !== 'positive' ? t('Referência teórica de unidades para equilíbrio') : t('Vendas para compensar a assinatura')}: <strong>{result.valid && result.breakEvenUnits !== null ? formatUnits(result.breakEvenUnits) : '—'}</strong></p>
          {result.valid && result.breakEvenUnits === null && <p>{t('Sem contribuição adicional por unidade, não há compensação nesta hipótese.')}</p>}
        </div>
        <div className="roi-conversion"><ButtonLink href="#analise">{t('Quero descobrir minhas oportunidades')}<ArrowUpRight size={17} aria-hidden="true"/></ButtonLink><p>{t('Conheça a demonstração ilustrativa, sem cadastro ou contratação.')}</p></div>
      </div>}
      footer={<p className="roi-disclaimer">{t('Simulação ilustrativa baseada nas premissas informadas. Os resultados dependem das decisões adotadas, do volume de vendas e das condições reais da empresa. Não representam lucro líquido nem garantia de retorno.')}</p>}
    />
  </div></BackgroundSurface>;
}
