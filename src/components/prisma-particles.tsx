'use client';

import { useEffect, useRef } from 'react';
import { useInView } from 'motion/react';
import { acquirePointerPublisher } from '@/lib/pointer-publisher';
import { PrismaMark } from './brand';
import { ConnectaParticleField } from './vendor/brenoweb/ConnectaParticleField';
import './vendor/brenoweb/connecta-particle-lab.css';
import './prisma-particles.css';

export function PrismaParticles({ variant = 'identity' }: { variant?: 'identity' | 'convergence' }) {
  const source = variant === 'identity' ? '/prisma-symbol.svg' : '/prisma-convergence.svg';
  const stage = useRef<HTMLDivElement>(null);
  const near = useInView(stage, { once: true, margin: '160px' });
  useEffect(acquirePointerPublisher, []);

  return <div ref={stage} className={`particle-composition prisma-particle-stage particle-${variant}`}>
    <div className="particle-field">
      <div className="particle-static" aria-hidden="true">{variant === 'identity' ? <PrismaMark/> : <ConvergenceMark/>}</div>
      {(variant === 'identity' || near) && <ConnectaParticleField presentation="hero" silhouetteSrc={source} prismaMask ambient={false} renderPadding={90} framingScale={variant === 'identity' ? 1.12 : 1}/>}
    </div>
  </div>;
}

function ConvergenceMark() {
  return <svg viewBox="0 0 160 110" fill="none" aria-hidden="true"><path d="M13 28 67 55 13 82M30 10 81 55 30 100M58 5 97 55 58 105" stroke="#a5d8ff" strokeWidth="1.5"/><path d="m97 18 45 37-45 37-29-37Z" fill="#a5d8ff"/><path d="m97 18 0 74 45-37Z" fill="#06b6f0"/><path d="m68 55 29-37v37Z" fill="#ffffff"/></svg>;
}
