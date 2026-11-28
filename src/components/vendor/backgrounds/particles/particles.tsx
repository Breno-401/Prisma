'use client';

// Particles from breno-web-library @ 07103a8 (Magic UI, MIT).
// Original renderer/lifecycle reused with BrenoWeb's star depth and twinkle.
// Ambient drift now expands and orbits; the logo's physical model is unchanged.
// Lifecycle adapted for one global layer: 30fps, bounded DPR/density, quiet areas,
// theme updates, reduced motion and document visibility without React mouse renders.
import { useEffect, useRef, type ComponentPropsWithoutRef } from 'react';
import { createStar, getStarVisual, type StarPoint } from '../../brenoweb/connectaParticleModel';
import { advanceAmbientStar } from '@/lib/ambient-particle-motion';

type Circle = StarPoint & { visibility: number };
interface ParticlesProps extends ComponentPropsWithoutRef<'div'> { quantity?: number; size?: number; color?: string }

export function Particles({ className = '', quantity = 260, size = 0.8, color = '#4797f5', ...props }: ParticlesProps) {
  const container = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const root = container.current;
    const surface = canvas.current;
    const ctx = surface?.getContext('2d');
    if (!root || !surface || !ctx) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0, height = 0, frame = 0, lastTime = 0;
    let circles: Circle[] = [];
    let ink = color;
    let measure = true;
    let quiet: DOMRect[] = [];
    const circleParams = (recycle = false): Circle => {
      const star = createStar();
      return { ...star, x: recycle ? 0.18 + star.x * 0.64 : star.x, y: recycle ? 0.18 + star.y * 0.64 : star.y, visibility: 0 };
    };
    const updateColor = () => { ink = getComputedStyle(root).getPropertyValue('--ambient-color').trim() || color; };
    const resize = () => {
      const rect = root.getBoundingClientRect();
      width = rect.width; height = rect.height;
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      surface.width = Math.round(width * dpr); surface.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(quantity * (width < 600 ? 0.5 : width < 1000 ? 0.7 : 1));
      circles = Array.from({ length: count }, () => circleParams());
      root.dataset.pointCount = String(count);
      root.dataset.motion = 'outward-orbit';
      measure = true;
    };
    const markMeasure = () => { measure = true; };
    const draw = (time: number) => {
      frame = 0;
      if (document.hidden || motion.matches) { sync(); return; }
      if (time - lastTime >= 1000 / 30) {
        const elapsed = Math.min(time - lastTime, 64);
        lastTime = time;
        if (measure) {
          quiet = Array.from(document.querySelectorAll('h1,h2,h3,p,label,button,table,.tax-flow,.volume-comparison,[data-particle-quiet]'))
            .map(element => element.getBoundingClientRect()).filter(rect => rect.width && rect.bottom > 0 && rect.top < height);
          measure = false;
        }
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = ink;
        circles.forEach((circle, index) => {
          const visual = getStarVisual(circle, time, width, height);
          const radius = visual.size * size;
          const edge = Math.min(visual.x - radius, width - visual.x - radius, visual.y - radius, height - visual.y - radius);
          circle.visibility = Math.min(1, circle.visibility + elapsed / 900);
          let attenuation = 1;
          for (const rect of quiet) {
            const dx = Math.max(rect.left - visual.x, 0, visual.x - rect.right);
            const dy = Math.max(rect.top - visual.y, 0, visual.y - rect.bottom);
            attenuation = Math.min(attenuation, 0.12 + Math.min(1, Math.hypot(dx, dy) / 70) * 0.88);
          }
          ctx.globalAlpha = circle.visibility * visual.alpha * Math.max(0, Math.min(edge / 35, 1)) * attenuation;
          ctx.beginPath(); ctx.arc(visual.x, visual.y, radius, 0, Math.PI * 2); ctx.fill();
          const next = advanceAmbientStar(circle, elapsed, width, height);
          circle.x = next.x; circle.y = next.y;
          if (circle.x < -0.02 || circle.x > 1.02 || circle.y < -0.02 || circle.y > 1.02) circles[index] = circleParams(true);
        });
        ctx.globalAlpha = 1;
      }
      frame = requestAnimationFrame(draw);
    };
    const sync = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      root.dataset.animating = String(!document.hidden && !motion.matches);
      if (motion.matches) ctx.clearRect(0, 0, width, height);
      if (!document.hidden && !motion.matches) { lastTime = performance.now(); frame = requestAnimationFrame(draw); }
    };
    resize(); updateColor(); sync();
    const theme = new MutationObserver(updateColor);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const observer = new ResizeObserver(resize);
    observer.observe(root);
    window.addEventListener('scroll', markMeasure, { passive: true });
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', sync);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      observer.disconnect(); theme.disconnect();
      window.removeEventListener('scroll', markMeasure);
      document.removeEventListener('visibilitychange', sync);
      motion.removeEventListener('change', sync);
    };
  }, [quantity, size, color]);
  return <div ref={container} className={`pointer-events-none ${className}`} aria-hidden="true" {...props}><canvas ref={canvas}/></div>;
}
