'use client';

// Particles from breno-web-library @ 07103a8 (Magic UI, MIT).
// Original circle distribution, edge fading and multidirectional drift retained.
// Lifecycle adapted for one global layer: 30fps, bounded DPR/density, quiet areas,
// theme updates, reduced motion and document visibility without React mouse renders.
import { useEffect, useRef, type ComponentPropsWithoutRef } from 'react';

type Circle = { x: number; y: number; size: number; alpha: number; targetAlpha: number; dx: number; dy: number };
interface ParticlesProps extends ComponentPropsWithoutRef<'div'> { quantity?: number; size?: number; color?: string }

export function Particles({ className = '', quantity = 145, size = 0.45, color = '#4797f5', ...props }: ParticlesProps) {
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
    const circleParams = (): Circle => ({
      x: Math.random() * width, y: Math.random() * height,
      size: Math.floor(Math.random() * 2) * 0.55 + size,
      alpha: 0, targetAlpha: Math.random() * 0.45 + 0.1,
      dx: (Math.random() - 0.5) * 0.1, dy: (Math.random() - 0.5) * 0.1,
    });
    const updateColor = () => { ink = getComputedStyle(root).getPropertyValue('--ambient-color').trim() || color; };
    const resize = () => {
      const rect = root.getBoundingClientRect();
      width = rect.width; height = rect.height;
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      surface.width = Math.round(width * dpr); surface.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(quantity * (width < 600 ? 0.4 : width < 1000 ? 0.7 : 1));
      circles = Array.from({ length: count }, circleParams);
      root.dataset.pointCount = String(count);
      measure = true;
    };
    const markMeasure = () => { measure = true; };
    const draw = (time: number) => {
      frame = 0;
      if (document.hidden || motion.matches) { sync(); return; }
      if (time - lastTime >= 1000 / 30) {
        const step = Math.min((time - lastTime) / (1000 / 60), 3);
        lastTime = time;
        if (measure) {
          quiet = Array.from(document.querySelectorAll('h1,h2,h3,p,label,button,table,.tax-flow,.volume-comparison,[data-particle-quiet]'))
            .map(element => element.getBoundingClientRect()).filter(rect => rect.width && rect.bottom > 0 && rect.top < height);
          measure = false;
        }
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = ink;
        circles.forEach((circle, index) => {
          const edge = Math.min(circle.x - circle.size, width - circle.x - circle.size, circle.y - circle.size, height - circle.y - circle.size);
          circle.alpha = Math.min(circle.targetAlpha, circle.alpha + 0.02 * step);
          let attenuation = 1;
          for (const rect of quiet) {
            const dx = Math.max(rect.left - circle.x, 0, circle.x - rect.right);
            const dy = Math.max(rect.top - circle.y, 0, circle.y - rect.bottom);
            attenuation = Math.min(attenuation, 0.12 + Math.min(1, Math.hypot(dx, dy) / 70) * 0.88);
          }
          ctx.globalAlpha = circle.alpha * Math.max(0, Math.min(edge / 35, 1)) * attenuation;
          ctx.beginPath(); ctx.arc(circle.x, circle.y, circle.size, 0, Math.PI * 2); ctx.fill();
          circle.x += circle.dx * step; circle.y += circle.dy * step;
          if (circle.x < -circle.size || circle.x > width + circle.size || circle.y < -circle.size || circle.y > height + circle.size) circles[index] = circleParams();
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
