'use client';

import { useLocale } from './locale-provider';

import { useRef, type RefObject } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import { FileCode2, ReceiptText, Store, Package, ScanLine } from 'lucide-react';
import { AnimatedBeam } from './vendor/diagrams/animated-beam/animated-beam';

const dimensions = [
  { title: 'Suas compras', detail: 'Notas e produtos', icon: FileCode2 },
  { title: 'Seus custos', detail: 'O que entra na conta', icon: Package },
  { title: 'Os tributos', detail: 'Regime e condições', icon: ReceiptText },
  { title: 'O mercado', detail: 'Preços comparáveis', icon: ScanLine },
  { title: 'Os fornecedores', detail: 'O custo além da etiqueta', icon: Store },
];

// Reuses the existing fiscal diagram's AnimatedBeam, visibility and motion model.
export function MechanismFlow() {
  const { t } = useLocale();
  const container = useRef<HTMLDivElement>(null);
  const center = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLDivElement>(null);
  const second = useRef<HTMLDivElement>(null);
  const third = useRef<HTMLDivElement>(null);
  const fourth = useRef<HTMLDivElement>(null);
  const fifth = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const visible = useInView(container, { amount: 0.2 });
  const animate = visible && reduced === false;
  return <figure className="mechanism-figure">
    <div className="mechanism-diagram" ref={container}>
      <div className="mechanism-beams" aria-hidden="true"><AnimatedBeam containerRef={container} fromRef={first} toRef={center} pathColor="#5790d7" pathOpacity={0.3} pathWidth={1} gradientStartColor={animate ? '#0657f9' : 'transparent'} gradientStopColor={animate ? '#06b6f0' : 'transparent'} duration={animate ? 4 : 0} delay={0} repeat={animate ? Infinity : 0}/>
<AnimatedBeam containerRef={container} fromRef={second} toRef={center} pathColor="#5790d7" pathOpacity={0.3} pathWidth={1} gradientStartColor={animate ? '#0657f9' : 'transparent'} gradientStopColor={animate ? '#06b6f0' : 'transparent'} duration={animate ? 4 : 0} delay={0.4} repeat={animate ? Infinity : 0}/>
<AnimatedBeam containerRef={container} fromRef={third} toRef={center} pathColor="#5790d7" pathOpacity={0.3} pathWidth={1} gradientStartColor={animate ? '#0657f9' : 'transparent'} gradientStopColor={animate ? '#06b6f0' : 'transparent'} duration={animate ? 4 : 0} delay={0.8} repeat={animate ? Infinity : 0}/>
<AnimatedBeam containerRef={container} fromRef={fourth} toRef={center} pathColor="#5790d7" pathOpacity={0.3} pathWidth={1} gradientStartColor={animate ? '#0657f9' : 'transparent'} gradientStopColor={animate ? '#06b6f0' : 'transparent'} duration={animate ? 4 : 0} delay={1.2000000000000002} repeat={animate ? Infinity : 0}/>
<AnimatedBeam containerRef={container} fromRef={fifth} toRef={center} pathColor="#5790d7" pathOpacity={0.3} pathWidth={1} gradientStartColor={animate ? '#0657f9' : 'transparent'} gradientStopColor={animate ? '#06b6f0' : 'transparent'} duration={animate ? 4 : 0} delay={1.6} repeat={animate ? Infinity : 0}/></div>
<MechanismSource nodeRef={first} index={0}/>
<MechanismSource nodeRef={second} index={1}/>
<MechanismSource nodeRef={third} index={2}/>
<MechanismSource nodeRef={fourth} index={3}/>
<MechanismSource nodeRef={fifth} index={4}/>
      <div className="mechanism-core" ref={center}><svg viewBox="0 0 240 210" fill="none" aria-hidden="true"><path d="M120 6 233 202H7Z" fill="var(--mechanism-core)" stroke="#319cf4"/><path d="M120 6v127l113 69M120 133 7 202" stroke="#49adf4" opacity=".35"/></svg><div><strong>PRISMA</strong><span>{t("Informação que vira")}<br/>{t("decisão comercial.")}</span></div></div>
      <div className="mechanism-outcomes"><span>{t("Preço sustentável")}</span><span>{t("Fornecedor econômico")}</span><span>{t("Oferta competitiva")}</span></div>
    </div>
    <figcaption>{t("Uma visão do conjunto. Para enxergar o que o preço sozinho não mostra.")}</figcaption>
  </figure>;
}

function MechanismSource({ nodeRef, index }: { nodeRef: RefObject<HTMLDivElement | null>; index: number }) {
  const { t } = useLocale();
  const { title, detail, icon: Icon } = dimensions[index];
  return <div className={`mechanism-source mechanism-source-${index}`} ref={nodeRef}><Icon size={20} aria-hidden="true"/><strong>{t(title)}</strong><span>{t(detail)}</span></div>;
}
