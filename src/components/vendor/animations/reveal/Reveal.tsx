'use client';

import {
  Children,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import styles from './Reveal.module.css';

export type RevealDirection = 'up' | 'down' | 'left' | 'right' | 'none';
export type RevealVariant = 'fade' | 'rise' | 'slide' | 'scale' | 'media';

export interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  direction?: RevealDirection;
  variant?: RevealVariant;
  distance?: number;
  once?: boolean;
  threshold?: number;
  rootMargin?: string;
}

export interface RevealGroupProps extends Omit<RevealProps, 'children' | 'delay'> {
  children: ReactNode;
  delay?: number;
  stagger?: number;
}

const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function Reveal({
  children,
  className,
  delay = 0,
  duration = 0.28,
  direction = 'up',
  variant = 'rise',
  distance = 24,
  once = true,
  threshold = 0.12,
  rootMargin = '0px 0px -8% 0px',
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(true);

  const safeDelay = Number.isFinite(delay) ? Math.max(0, delay) : 0;
  const safeDuration = Number.isFinite(duration) ? Math.max(0, duration) : 0;
  const safeDistance = Number.isFinite(distance) ? Math.max(0, Math.min(96, distance)) : 24;
  const safeThreshold = Number.isFinite(threshold) ? Math.max(0, Math.min(1, threshold)) : 0.12;

  useIsomorphicLayoutEffect(() => {
    const element = ref.current;
    if (!element || safeDuration === 0) {
      setActive(true);
      return;
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof IntersectionObserver === 'undefined') {
      setActive(true);
      return;
    }

    setActive(false);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setActive(true);
        if (once) observer.disconnect();
      } else if (!once) {
        setActive(false);
      }
    }, { threshold: safeThreshold, rootMargin });

    observer.observe(element);
    return () => observer.disconnect();
  }, [once, rootMargin, safeDuration, safeThreshold]);

  const cssVariables = {
    '--reveal-delay': `${safeDelay}s`,
    '--reveal-duration': `${safeDuration}s`,
    '--reveal-distance': `${safeDistance}px`,
  } as CSSProperties;

  return (
    <div
      ref={ref}
      className={[styles.root, className].filter(Boolean).join(' ')}
      data-active={active}
      data-direction={direction}
      data-variant={variant}
      style={cssVariables}
      onFocusCapture={() => setActive(true)}
    >
      {children}
    </div>
  );
}

export function RevealGroup({
  children,
  delay = 0,
  stagger = 0.08,
  ...props
}: RevealGroupProps) {
  const safeStagger = Number.isFinite(stagger) ? Math.max(0, stagger) : 0.08;
  return (
    <>
      {Children.map(children, (child, index) => (
        <Reveal {...props} delay={delay + index * safeStagger}>
          {child}
        </Reveal>
      ))}
    </>
  );
}
