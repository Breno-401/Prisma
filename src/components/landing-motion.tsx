'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import './landing-motion.css';

type Entrance = { selector: string; distance: number; duration: number; stagger?: number };
// Timing follows the library's Reveal/RevealGroup. This landing-only controller
// leaves the initial DOM visible and never changes the shared component.
const entrances: Entrance[] = [
  { selector: '.tax-section-heading,.diagnosis-intro,.monitor-layout >div:first-child', distance: 12, duration: 560 },
  { selector: '.supplier-meaning,.retail-scope h2', distance: 0, duration: 500 },
  { selector: '.invoice-workspace,.product-analysis', distance: 18, duration: 620 },
  { selector: '.supplier-interaction,.monitor-preview', distance: 16, duration: 580 },
  { selector: '.reform-timeline li', distance: 12, duration: 480, stagger: 45 },
  { selector: '.prisma-process li', distance: 16, duration: 540, stagger: 60 },
  { selector: '.plan-comparison >article', distance: 18, duration: 600, stagger: 75 },
  { selector: '.prisma-faq >h2,.prisma-faq >div', distance: 0, duration: 520 },
];

export function LandingMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const surface = root.current;
    if (!surface) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktop = window.matchMedia('(min-width: 1025px) and (hover: hover) and (pointer: fine)');
    const constrained = navigator.hardwareConcurrency>0 && navigator.hardwareConcurrency<=4;
    const active = new Set<Animation>();
    const seen = new WeakSet<Element>();
    const recipes = new Map<Element, { distance: number; duration: number; delay: number }>();
    let frame: number | null = null;

    function finish() {
      for (const animation of [...active]) {
        try { animation.finish(); } catch { animation.cancel(); }
      }
    }

    function animate(element: Element, distance: number, duration: number, delay = 0, bar = false) {
      if (reduced.matches || document.hidden || !element.animate || element.contains(document.activeElement)) return;
      const compact = window.innerWidth < 768 || constrained;
      const travel = compact ? Math.min(distance,12) : distance;
      const keyframes: Keyframe[] = bar
        ? [{ transform: 'scaleX(.35)', opacity: .75 }, { transform: 'scaleX(1)', opacity: 1 }]
        : [{ transform: `translate3d(0,${travel}px,0)`, opacity: .72 }, { transform: 'translate3d(0,0,0)', opacity: 1 }];
      const animation = element.animate(keyframes, {
        duration: compact ? Math.min(duration,520) : duration,
        delay: compact ? Math.min(delay,60) : delay,
        easing: 'cubic-bezier(.16,1,.3,1)',
        fill: 'none',
      });
      active.add(animation);
      const release = () => active.delete(animation);
      animation.onfinish = release;
      animation.oncancel = release;
    }

    for (const entrance of entrances) {
      surface.querySelectorAll(entrance.selector).forEach((element,index) => {
        recipes.set(element,{ ...entrance, delay: Math.min(index*(entrance.stagger??0),150) });
      });
    }
    const closing = surface.querySelector('.final-cta-surface');
    const tracks = surface.querySelectorAll('.composition-track,.supplier-cost-track');
    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting || seen.has(entry.target)) continue;
        seen.add(entry.target);
        observer?.unobserve(entry.target);
        if (entry.target === closing) {
          const parts = entry.target.querySelectorAll('.prisma-final-cta >div');
          parts.forEach((part,index) => animate(part,index===2?24:16,index===2?700:620,index*60));
        } else if (entry.target.matches('.composition-track,.supplier-cost-track')) {
          entry.target.querySelectorAll(':scope >span').forEach((bar,index) => animate(bar,0,520,index*25,true));
        } else {
          const recipe = recipes.get(entry.target);
          if (recipe) animate(entry.target,recipe.distance,recipe.duration,recipe.delay);
        }
      }
    },{ rootMargin: '0px 0px 32px 0px', threshold: .01 });
    recipes.forEach((_recipe,element) => observer?.observe(element));
    tracks.forEach(track => observer?.observe(track));
    if (closing) observer?.observe(closing);
    const insight = surface.querySelector('.invoice-insight');
    const stages = insight ? new MutationObserver(() => animate(insight,8,260)) : null;
    if (insight) stages?.observe(insight,{ attributes: true,attributeFilter: ['data-stage'] });

    function measureDepth() {
      frame = null;
      if (reduced.matches || !desktop.matches || constrained || document.hidden) {
        surface!.style.removeProperty('--landing-ambient-depth');
        surface!.style.removeProperty('--landing-closing-depth');
        return;
      }
      const extent = Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
      const progress = Math.min(1,Math.max(0,window.scrollY/extent));
      surface!.style.setProperty('--landing-ambient-depth',`${(-16*progress).toFixed(2)}px`);
      if (closing) {
        const bounds = closing.getBoundingClientRect();
        const depth = Math.max(-18,Math.min(18,(bounds.top+bounds.height/2-window.innerHeight/2)*-.035));
        surface!.style.setProperty('--landing-closing-depth',`${depth.toFixed(2)}px`);
      }
    }
    function scheduleDepth() {
      if (frame===null && !document.hidden) frame=window.requestAnimationFrame(measureDepth);
    }
    function syncPreference() {
      surface!.dataset.landingMotion = reduced.matches ? 'reduced' : 'ready';
      if (reduced.matches) finish();
      scheduleDepth();
    }
    function onVisibility() {
      if (document.hidden) {
        finish();
        if (frame!==null) window.cancelAnimationFrame(frame);
        frame=null;
      } else scheduleDepth();
    }
    function onPrint(event: MediaQueryListEvent) { if (event.matches) finish(); }
    const print = window.matchMedia('print');
    surface.addEventListener('focusin',finish);
    window.addEventListener('scroll',scheduleDepth,{ passive: true });
    window.addEventListener('resize',scheduleDepth);
    document.addEventListener('visibilitychange',onVisibility);
    reduced.addEventListener('change',syncPreference);
    desktop.addEventListener('change',scheduleDepth);
    print.addEventListener('change',onPrint);
    syncPreference();

    return () => {
      observer?.disconnect();
      stages?.disconnect();
      for (const animation of [...active]) animation.cancel();
      if (frame!==null) window.cancelAnimationFrame(frame);
      surface.removeEventListener('focusin',finish);
      window.removeEventListener('scroll',scheduleDepth);
      window.removeEventListener('resize',scheduleDepth);
      document.removeEventListener('visibilitychange',onVisibility);
      reduced.removeEventListener('change',syncPreference);
      desktop.removeEventListener('change',scheduleDepth);
      print.removeEventListener('change',onPrint);
      surface.style.removeProperty('--landing-ambient-depth');
      surface.style.removeProperty('--landing-closing-depth');
      delete surface.dataset.landingMotion;
    };
  },[]);

  return <div ref={root} className="prisma-landing" data-landing-motion="static">{children}</div>;
}
