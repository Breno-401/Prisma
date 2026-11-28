'use client';

import { useEffect, useRef } from 'react';
import { useInView } from 'motion/react';
import { acquirePointerPublisher } from '@/lib/pointer-publisher';
import { PrismaMark } from './brand';
import { ConnectaParticleField } from './vendor/brenoweb/ConnectaParticleField';
import './vendor/brenoweb/connecta-particle-lab.css';
import './prisma-particles.css';

export function PrismaParticles({ variant = 'identity' }: { variant?: 'identity' | 'signature' }) {
  const source = '/prisma-symbol.svg';
  const stage = useRef<HTMLDivElement>(null);
  const near = useInView(stage, { once: true, margin: '160px' });
  useEffect(acquirePointerPublisher, []);

  return <div ref={stage} className={`particle-composition prisma-particle-stage particle-${variant}`}>
    <div className="particle-field">
      <div className="particle-static" aria-hidden="true"><PrismaMark/></div>
      <noscript><style>{'.prisma-particle-stage .particle-static { opacity: 1; }'}</style></noscript>
      {(variant === 'identity' || near) && <ConnectaParticleField presentation="hero" silhouetteSrc={source} prismaMask ambient={false} renderPadding={90} framingScale={variant === 'identity' ? 1.18 : 1.1}/>}
    </div>
  </div>;
}
