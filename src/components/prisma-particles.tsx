'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { PrismaMark } from './brand';
import { applyPointerSpring, createPrismaTargets } from '@/lib/particle-model';

export function PrismaParticles() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    if (typeof ResizeObserver === 'undefined' || typeof IntersectionObserver === 'undefined') return;
    const context = canvas.getContext('2d');
    if (!context) return;
    const ctx = context;
    const host = root;
    const surface = canvas;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = media.matches;
    let frame = 0;
    let visible = true;
    let width = 1;
    let height = 1;
    let ratio = 1;
    let lastTime = 0;
    let time = 0;
    let pointer = { x: -10000, y: -10000 };
    let particles: ReturnType<typeof makeParticles> = [];
    let colors: string[] = [];
    const lowPower = (navigator.hardwareConcurrency || 4) <= 4;
    const frameInterval = lowPower ? 1000 / 30 : 1000 / 60;

    function makeParticles(count: number) {
      return createPrismaTargets(count).map(point => ({
        ...point,
        offset: { x: 0, y: 0 },
        velocity: { x: 0, y: 0 },
      }));
    }

    function readColors() {
      const style = getComputedStyle(host);
      const fallback = ['#063e9d', '#0786fa', '#0657f9', '#8ccfff'];
      colors = ['--particle-left', '--particle-right', '--particle-base', '--particle-inner'].map((name, index) => style.getPropertyValue(name).trim() || fallback[index]);
    }

    function stop() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
    }

    function draw(timestamp: number) {
      frame = 0;
      if (!visible || document.hidden || reduced || paused) return;
      const delta = lastTime ? timestamp - lastTime : frameInterval;
      if (delta < frameInterval - 1) {
        frame = requestAnimationFrame(draw);
        return;
      }
      lastTime = timestamp;
      time += Math.min(delta, 50) / 1000;
      const steps = Math.max(1, Math.min(3, Math.round(delta / (1000 / 60))));
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const scale = width * 0.008;
      const yaw = Math.sin(time * 0.32) * 0.065;
      const sway = Math.sin(time * 0.72) * 1.6;
      const centerX = width * 0.5;
      const centerY = height * 0.48;
      for (const particle of particles) {
        const x = centerX + ((particle.x - 50) * Math.cos(yaw) + particle.z * Math.sin(yaw) * 60) * scale + Math.sin(time * 0.8 + particle.phase) * 0.8;
        const y = centerY + (particle.y - 42) * scale + sway + Math.cos(time * 0.6 + particle.phase) * 0.6;
        let alpha = 1;
        for (let step = 0; step < steps; step++) {
          // Scale the original interaction radius to the symbol's local coordinates.
          const localScale = 0.62;
          const result = applyPointerSpring(
            { x: particle.offset.x / localScale, y: particle.offset.y / localScale },
            { x: particle.velocity.x / localScale, y: particle.velocity.y / localScale },
            { x: x / localScale, y: y / localScale },
            { x: pointer.x / localScale, y: pointer.y / localScale },
            Math.sin(particle.phase) * 0.5,
          );
          particle.offset = { x: result.offset.x * localScale, y: result.offset.y * localScale };
          particle.velocity = { x: result.velocity.x * localScale, y: result.velocity.y * localScale };
          alpha = result.alphaFactor;
        }
        ctx.globalAlpha = (0.65 + Math.sin(time * 1.4 + particle.phase) * 0.18) * alpha;
        ctx.fillStyle = colors[particle.facet];
        const size = (lowPower ? 2.5 : 2.1) + particle.z * 1.5;
        ctx.fillRect(x + particle.offset.x, y + particle.offset.y, size, size);
      }
      ctx.globalAlpha = 1;
      host.dataset.ready = 'true';
      frame = requestAnimationFrame(draw);
    }

    function sync() {
      stop();
      if (reduced || paused) {
        host.dataset.ready = 'false';
        return;
      }
      if (visible && !document.hidden) frame = requestAnimationFrame(draw);
    }

    function resize() {
      readColors();
      const bounds = host.getBoundingClientRect();
      width = Math.max(1, bounds.width);
      height = Math.max(1, bounds.height);
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      surface.width = Math.round(width * ratio);
      surface.height = Math.round(height * ratio);
      const count = lowPower || width < 280 ? 1200 : 2600;
      particles = makeParticles(count);
      host.dataset.particleCount = String(count);
      sync();
    }

    function move(event: PointerEvent) {
      const bounds = host.getBoundingClientRect();
      pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    }

    function leave() { pointer = { x: -10000, y: -10000 }; }
    function motionChanged() { reduced = media.matches; sync(); }
    function visibilityChanged() { leave(); sync(); }

    readColors();
    const themeObserver = new MutationObserver(readColors);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const sizeObserver = new ResizeObserver(resize);
    sizeObserver.observe(host);
    const visibilityObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, { threshold: 0.01 });
    visibilityObserver.observe(host);
    host.addEventListener('pointermove', move, { passive: true });
    host.addEventListener('pointerdown', move, { passive: true });
    host.addEventListener('pointerleave', leave);
    host.addEventListener('pointercancel', leave);
    host.addEventListener('pointerup', leave);
    window.addEventListener('blur', leave);
    media.addEventListener('change', motionChanged);
    document.addEventListener('visibilitychange', visibilityChanged);
    resize();

    return () => {
      stop();
      host.dataset.ready = 'false';
      themeObserver.disconnect();
      sizeObserver.disconnect();
      visibilityObserver.disconnect();
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerdown', move);
      host.removeEventListener('pointerleave', leave);
      host.removeEventListener('pointercancel', leave);
      host.removeEventListener('pointerup', leave);
      window.removeEventListener('blur', leave);
      media.removeEventListener('change', motionChanged);
      document.removeEventListener('visibilitychange', visibilityChanged);
    };
  }, [paused]);

  return <div className="particle-composition">
    <div ref={rootRef} className="particle-field" aria-hidden="true">
      <div className="particle-static"><PrismaMark/></div>
      <canvas ref={canvasRef}/>
    </div>
    <div className="particle-tools">
      <span className="particle-hint"><span className="pointer-hint-desktop">Interaja com o símbolo</span><span className="pointer-hint-touch">Toque no símbolo</span></span>
      <button type="button" aria-pressed={paused} aria-label={paused ? 'Retomar animação do símbolo' : 'Pausar animação do símbolo'} onClick={() => setPaused(value => !value)}>{paused ? <Play size={13}/> : <Pause size={13}/>}</button>
    </div>
  </div>;
}
