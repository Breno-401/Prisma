'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import './landing-motion.css';

type Entrance = { selector: string; distance: number; duration: number; stagger?: number; delay?: number };
// Timing follows the library's Reveal/RevealGroup. This landing-only controller
// leaves the initial DOM visible and never changes the shared component.
const entrances: Entrance[] = [
  { selector: '.roi-composition >div:first-child >h2', distance: 24, duration: 640 },
  { selector: '.roi-composition >div:first-child >div >p', distance: 18, duration: 600, delay: 80 },
  { selector: '.roi-controls', distance: 18, duration: 620 },
  { selector: '.roi-statement', distance: 24, duration: 680 },
  { selector: '.tax-section-heading >h2,.diagnosis-intro >h2,.monitor-layout >div:first-child >h2,.supplier-meaning >h2,.retail-scope h2,.journey-moment h2,.discovery-market >h3', distance: 24, duration: 640 },
  { selector: '.tax-section-heading >p,.diagnosis-intro >p,.monitor-layout >div:first-child >p,.supplier-meaning >p,.retail-scope p,.discovery-market >p', distance: 18, duration: 600, delay: 80 },
  { selector: '.invoice-workspace,.monitor-preview', distance: 24, duration: 680 },
  { selector: '.product-chrome,.product-heading,.diagnostic-modes,.scenario-grid', distance: 18, duration: 620 },
  { selector: '.supplier-controls,.analysis-toolbar,.analysis-controls', distance: 18, duration: 580 },
  { selector: '.supplier-offer,.price-references >div,.scenario-results >div,.monthly-opportunity >div', distance: 22, duration: 650, stagger: 80 },
  { selector: '.price-composition,.supplier-context', distance: 16, duration: 600 },
  { selector: '.reform-timeline li', distance: 20, duration: 560, stagger: 80 },
  { selector: '.prisma-process li', distance: 24, duration: 620, stagger: 90 },
  { selector: '.plan-comparison >article', distance: 26, duration: 680, stagger: 100 },
  { selector: '.prisma-faq >h2', distance: 22, duration: 620 },
  { selector: '.prisma-faq details', distance: 12, duration: 560, stagger: 60 },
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

    function animate(element: Element, distance: number, duration: number, delay = 0, bar = false, feedback = false) {
      if (reduced.matches || document.hidden || !element.animate || element.contains(document.activeElement)) return;
      const compact = window.innerWidth < 768 || constrained;
      const travel = compact ? Math.min(distance,16) : distance;
      const finalBarTransform = bar ? getComputedStyle(element).transform : 'none';
      const barStart = bar ? (element as HTMLElement).style?.getPropertyValue('--roi-start') : '';
      const keyframes: Keyframe[] = bar
        ? [{ transform: barStart ? `translateX(${barStart}) scaleX(0)` : 'scaleX(.08)', opacity: .4 }, { transform: finalBarTransform === 'none' ? 'scaleX(1)' : finalBarTransform, opacity: 1 }]
        : [{ transform: `translate3d(0,${travel}px,0)`, opacity: feedback ? 1 : .18 }, { transform: 'translate3d(0,0,0)', opacity: 1 }];
      const animation = element.animate(keyframes, {
        duration: compact ? Math.min(duration,600) : duration,
        delay: compact ? Math.min(delay,80) : delay,
        easing: 'cubic-bezier(.16,1,.3,1)',
        fill: 'backwards',
      });
      active.add(animation);
      const release = () => active.delete(animation);
      animation.onfinish = release;
      animation.oncancel = release;
    }

    for (const entrance of entrances) {
      surface.querySelectorAll(entrance.selector).forEach((element,index) => {
        const siblings = element.parentElement ? Array.from(element.parentElement.children).filter(sibling => sibling.matches(entrance.selector)) : [];
        const groupIndex = siblings.length ? siblings.indexOf(element) : index;
        recipes.set(element,{ ...entrance, delay: (entrance.delay??0)+Math.min(groupIndex*(entrance.stagger??0),240) });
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
    },{ rootMargin: '0px 0px -24px 0px', threshold: .12 });
    recipes.forEach((_recipe,element) => observer?.observe(element));
    tracks.forEach(track => observer?.observe(track));
    if (closing) observer?.observe(closing);
    const stateSurfaces = surface.querySelectorAll('.invoice-insight,.supplier-context,.monitor-preview');
    const stages = stateSurfaces.length ? new MutationObserver(records => {
      new Set(records.map(record => record.target)).forEach(element => animate(element as Element,6,300,0,false,true));
    }) : null;
    stateSurfaces.forEach(element => stages?.observe(element,{ attributes: true,attributeFilter: ['data-stage','data-result','data-changed'] }));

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
