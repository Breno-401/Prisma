'use client';

import { useEffect } from 'react';
import { PrismaMark } from './brand';
import { ConnectaParticleField } from './vendor/brenoweb/ConnectaParticleField';
import { clearSharedPointerPosition, publishSharedPointerPosition } from './vendor/brenoweb/sharedPointerPosition';
import './vendor/brenoweb/connecta-particle-lab.css';
import './prisma-particles.css';

export function PrismaParticles() {
  useEffect(() => {
    const publish = (event: PointerEvent) => publishSharedPointerPosition({
      clientX: event.clientX,
      clientY: event.clientY,
      pointerType: event.pointerType,
    });
    window.addEventListener('pointermove', publish, { passive: true });
    window.addEventListener('blur', clearSharedPointerPosition);
    document.addEventListener('pointerleave', clearSharedPointerPosition);
    return () => {
      window.removeEventListener('pointermove', publish);
      window.removeEventListener('blur', clearSharedPointerPosition);
      document.removeEventListener('pointerleave', clearSharedPointerPosition);
      clearSharedPointerPosition();
    };
  }, []);

  return <div className="particle-composition prisma-particle-stage">
    <div className="particle-field">
      <div className="particle-static" aria-hidden="true"><PrismaMark/></div>
      <ConnectaParticleField presentation="hero" silhouetteSrc="/prisma-symbol.svg" prismaMask/>
    </div>
  </div>;
}
