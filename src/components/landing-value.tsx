'use client';

import { useEffect, useRef } from 'react';

// The real formatted value is always rendered. Motion only acknowledges a change.
export function LandingValue({ children }: { children: string }) {
  const node = useRef<HTMLSpanElement>(null);
  const previous = useRef(children);
  useEffect(() => {
    const changed = previous.current !== children;
    previous.current = children;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!changed || reduced.matches || !node.current?.animate || document.hidden) return;
    const highlight = getComputedStyle(node.current).getPropertyValue('--landing-value-highlight').trim();
    const animation = node.current.animate([
      { backgroundColor: highlight || 'transparent', opacity: 1, transform: 'translateY(5px)' },
      { backgroundColor: 'transparent', opacity: 1, transform: 'translateY(0)' },
    ],{ duration: 420,easing: 'cubic-bezier(.16,1,.3,1)' });
    const finishForPreference = () => { if (reduced.matches) animation.finish(); };
    const finishWhenHidden = () => { if (document.hidden) animation.finish(); };
    const print = window.matchMedia('print');
    const finishForPrint = () => { if (print.matches) animation.finish(); };
    reduced.addEventListener('change',finishForPreference);
    print.addEventListener('change',finishForPrint);
    document.addEventListener('visibilitychange',finishWhenHidden);
    return () => {
      reduced.removeEventListener('change',finishForPreference);
      print.removeEventListener('change',finishForPrint);
      document.removeEventListener('visibilitychange',finishWhenHidden);
      animation.cancel();
    };
  },[children]);
  return <span ref={node} className="landing-value">{children}</span>;
}
