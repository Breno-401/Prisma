import type { CSSProperties, ReactNode } from 'react';
import styles from './SectionTransition.module.css';

export type SectionTransitionMode =
  | 'soft-fade'
  | 'surface-handoff'
  | 'overlap'
  | 'panel-emerge'
  | 'chapter'
  | 'mask'
  | 'atmospheric'
  | 'clip-reveal'
  | 'panel-takeover'
  | 'foreground-pass'
  | 'edge-reveal';

export interface SectionTransitionProps {
  children?: ReactNode;
  className?: string;
  mode?: SectionTransitionMode;
  strength?: 'subtle' | 'base' | 'strong';
  height?: string;
  decorative?: boolean;
}

export function SectionTransition({
  children,
  className,
  mode = 'soft-fade',
  strength = 'base',
  height,
  decorative = true,
}: SectionTransitionProps) {
  return (
    <div
      className={[styles.transition, className].filter(Boolean).join(' ')}
      data-mode={mode}
      data-strength={strength}
      aria-hidden={decorative ? true : undefined}
      style={height ? ({ '--section-transition-height': height } as CSSProperties) : undefined}
    >
      {children}
    </div>
  );
}
