'use client';

import { useLocale } from './locale-provider';

import { useRef } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import { FileCode2, ChartNoAxesCombined, ReceiptText } from 'lucide-react';
import { AnimatedBeam } from './vendor/diagrams/animated-beam/animated-beam';
import { PrismaMark } from './brand';

export function TaxFlow() {
  const { t } = useLocale();
  const container = useRef<HTMLDivElement>(null);
  const xml = useRef<HTMLDivElement>(null);
  const market = useRef<HTMLDivElement>(null);
  const tax = useRef<HTMLDivElement>(null);
  const prisma = useRef<HTMLDivElement>(null);
  const price = useRef<HTMLDivElement>(null);
  const supplier = useRef<HTMLDivElement>(null);
  const offer = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const visible = useInView(container, { amount: 0.2 });
  const animate = visible && reduced === false;
  const edges = [[xml, tax], [market, tax], [tax, prisma], [prisma, price], [prisma, supplier], [prisma, offer]];
  return <figure className="tax-flow-figure">
    <div ref={container} className="tax-flow" aria-label={t("Fluxo conceitual: notas fiscais e mercado convergem na Prisma para orientar preço, fornecedor e oferta")}>
      <div className="diagram-beams" aria-hidden="true">{edges.map(([from, to], index) => <AnimatedBeam key={index} containerRef={container} fromRef={from} toRef={to} pathColor="#77a5ed" pathOpacity={0.35} pathWidth={1.5} gradientStartColor={animate ? '#0657f9' : 'transparent'} gradientStopColor={animate ? '#06b6f0' : 'transparent'} duration={animate ? 4 : 0} delay={index * 0.35} repeat={animate ? Infinity : 0}/>)}</div>
      <div className="flow-inputs"><div ref={xml} className="flow-node"><FileCode2 size={20} aria-hidden="true"/><strong>{t("XML de compra")}</strong><span>{t("Produtos, custos e tributos")}</span></div><div ref={market} className="flow-node"><ChartNoAxesCombined size={20} aria-hidden="true"/><strong>{t("Mercado")}</strong><span>{t("Preços e condições")}</span></div></div>
      <div ref={tax} className="flow-node flow-processing"><ReceiptText size={20} aria-hidden="true"/><strong>{t("Inteligência tributária")}</strong><span>{t("Regime, classificação fiscal e créditos potenciais")}</span></div>
      <div ref={prisma} className="flow-core"><PrismaMark/><div><strong>PRISMA</strong><span>{t("Inteligência econômica de precificação")}</span></div></div>
      <div className="flow-outputs"><div ref={price} className="flow-node"><strong>{t("Preço")}</strong><span>{t("Sustentável")}</span></div><div ref={supplier} className="flow-node"><strong>{t("Fornecedor")}</strong><span>{t("Mais econômico")}</span></div><div ref={offer} className="flow-node"><strong>{t("Oferta")}</strong><span>{t("Competitiva")}</span></div></div>
    </div>
    <figcaption>{t("Da nota fiscal à decisão de preço.")}</figcaption>
  </figure>;
}
