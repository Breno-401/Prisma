'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import './landing-motion.css';

// Landing adapter to the library Reveal's once-only IntersectionObserver pattern.
// One entrance owner per ancestor chain; financial bars own only their own scale.
const entrances = [
  '.tax-section-heading >h2,.diagnosis-intro >h2,.monitor-layout >div:first-child >h2,.supplier-meaning >h2,.retail-scope h2,.journey-moment h2,.discovery-market >h3,.prisma-faq >h2',
  '.tax-section-heading >p,.diagnosis-intro >p,.monitor-layout >div:first-child >p,.supplier-meaning >p,.retail-scope p,.discovery-market >p',
  '.invoice-workspace,.monitor-preview,.product-analysis,.price-references,.price-composition,.supplier-controls,.supplier-context,.landing-privacy-note',
  '.supplier-offer,.reform-timeline li,.prisma-process li,.plan-comparison >article,.prisma-faq details',
  '.roi-composition >div:first-child >h2,.roi-composition >div:first-child >div >p,.roi-controls,.roi-statement',
  '.prisma-final-cta >div',
];

export function LandingMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const surface=root.current;
    if (!surface) return;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    const active=new Set<Animation>();
    const seen=new WeakSet<Element>();
    const candidates=new Map<HTMLElement,number>();
    for (const selector of entrances) {
      surface.querySelectorAll<HTMLElement>(selector).forEach((element,index)=> {
        const siblings=element.parentElement ? Array.from(element.parentElement.children).filter(sibling=>sibling.matches(selector)) : [];
        const position=siblings.length ? siblings.indexOf(element) : index;
        candidates.set(element,Math.min(position*80,240));
      });
    }
    // A whole workspace never receives an extra entrance on each of its children.
    const owners=new Map([...candidates].filter(([element])=> {
      let parent=element.parentElement;
      while(parent && parent!==surface){if(candidates.has(parent))return false;parent=parent.parentElement;}
      return true;
    }));
    const clear=(element:HTMLElement)=>{delete element.dataset.revealState;};
    const settle=()=>{
      for(const animation of [...active]){try{animation.finish();}catch{animation.cancel();}}
    };
    function enter(element:HTMLElement,delay:number) {
      if(reduced.matches || document.hidden || element.contains(document.activeElement)){clear(element);return;}
      element.dataset.revealState='entering';
      const animation=element.animate([
        {transform:'translate3d(0,20px,0)',opacity:.12},
        {transform:'none',opacity:1},
      ],{duration:600,delay,easing:'cubic-bezier(0.22, 1, 0.36, 1)',fill:'backwards'});
      active.add(animation);
      const release=()=>{active.delete(animation);clear(element);};
      animation.onfinish=release;animation.oncancel=release;
    }
    function revealBars(track:Element) {
      if(reduced.matches || document.hidden)return;
      track.querySelectorAll<HTMLElement>(':scope >span').forEach((bar,index)=>{
        const final=getComputedStyle(bar).transform;
        const start=bar.style.getPropertyValue('--roi-start');
        const animation=bar.animate([
          {transform:start ? 'translateX('+start+') scaleX(0)' : 'scaleX(0)',opacity:.4},
          {transform:final==='none'?'scaleX(1)':final,opacity:1},
        ],{duration:600,delay:index*80,easing:'cubic-bezier(0.22, 1, 0.36, 1)',fill:'backwards'});
        active.add(animation);
        animation.onfinish=()=>{active.delete(animation);};animation.oncancel=animation.onfinish;
      });
    }
    const supported=typeof IntersectionObserver!=='undefined' && typeof Element.prototype.animate==='function';
    const observer=supported ? new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting || seen.has(entry.target))continue;
        seen.add(entry.target);observer?.unobserve(entry.target);
        if(entry.target.matches('.composition-track,.supplier-cost-track'))revealBars(entry.target);
        else enter(entry.target as HTMLElement,owners.get(entry.target as HTMLElement)??0);
      }
    },{rootMargin:'0px 0px -16px 0px',threshold:.08}) : null;
    if(observer && !reduced.matches){
      owners.forEach((_delay,element)=>{
        const rect=element.getBoundingClientRect();
        // Reload/deep links never dim content already presented in this viewport.
        if(rect.top<window.innerHeight){seen.add(element);return;}
        element.dataset.revealState='pending';observer.observe(element);
      });
      surface.querySelectorAll('.composition-track,.supplier-cost-track').forEach(track=>{
        if(track.getBoundingClientRect().top<window.innerHeight){seen.add(track);return;}observer.observe(track);
      });
    }
    function syncPreference(){
      surface!.dataset.landingMotion=reduced.matches?'reduced':'ready';
      if(reduced.matches){settle();owners.forEach((_delay,element)=>{clear(element);seen.add(element);observer?.unobserve(element);});}
    }
    function visibility(){if(document.hidden)settle();}
    const print=window.matchMedia('print');
    const beforePrint=()=>{settle();owners.forEach((_delay,element)=>clear(element));};
    surface.addEventListener('focusin',settle);
    document.addEventListener('visibilitychange',visibility);
    window.addEventListener('beforeprint',beforePrint);
    reduced.addEventListener('change',syncPreference);
    print.addEventListener('change',beforePrint);
    syncPreference();
    return()=>{
      observer?.disconnect();for(const animation of [...active])animation.cancel();
      owners.forEach((_delay,element)=>clear(element));
      surface.removeEventListener('focusin',settle);document.removeEventListener('visibilitychange',visibility);
      window.removeEventListener('beforeprint',beforePrint);reduced.removeEventListener('change',syncPreference);print.removeEventListener('change',beforePrint);
      delete surface.dataset.landingMotion;
    };
  },[]);
  return <div ref={root} className="prisma-landing" data-landing-motion="static">{children}</div>;
}
