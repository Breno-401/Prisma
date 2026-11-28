'use client';

import { useEffect, useState } from 'react';

export type NavigationScrollState =
  | 'transparent'
  | 'surfaced'
  | 'compact'
  | 'bordered'
  | 'blurred'
  | 'hidden';

export interface NavigationScrollOptions {
  surfacedAt?: number;
  compactAt?: number;
  hideAfter?: number;
  revealDelta?: number;
  allowHide?: boolean;
}

export interface NavigationScrollSnapshot {
  state: NavigationScrollState;
  scrolled: boolean;
  direction: 'up' | 'down' | 'idle';
  y: number;
}

export function useNavigationScrollState({
  surfacedAt = 24,
  compactAt = 96,
  hideAfter = 240,
  revealDelta = 12,
  allowHide = false,
}: NavigationScrollOptions = {}): NavigationScrollSnapshot {
  const [snapshot, setSnapshot] = useState<NavigationScrollSnapshot>({
    state: 'transparent',
    scrolled: false,
    direction: 'idle',
    y: 0,
  });

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const delta = y - lastY;
      const direction = Math.abs(delta) < revealDelta
        ? 'idle'
        : delta > 0 ? 'down' : 'up';

      let state: NavigationScrollState = 'transparent';
      if (y >= compactAt) state = 'compact';
      else if (y >= surfacedAt) state = 'surfaced';

      if (allowHide && y >= hideAfter && direction === 'down') state = 'hidden';

      setSnapshot({
        state,
        scrolled: y >= surfacedAt,
        direction,
        y,
      });
      lastY = y;
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [allowHide, compactAt, hideAfter, revealDelta, surfacedAt]);

  return snapshot;
}
