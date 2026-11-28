import type { ReactNode } from 'react';
import styles from './BackgroundSurface.module.css';

export type BackgroundMode =
  | 'clean'
  | 'solid-editorial'
  | 'atmospheric'
  | 'radial'
  | 'linear'
  | 'grid'
  | 'noise'
  | 'layered'
  | 'vignette'
  | 'spotlight'
  | 'mesh'
  | 'edge-glow'
  | 'directional-light'
  | 'soft-blur-fields'
  | 'media-backed';

export interface BackgroundSurfaceProps {
  children: ReactNode;
  className?: string;
  mode?: BackgroundMode;
  decorativeClassName?: string;
  media?: ReactNode;
}

export function BackgroundSurface({
  children,
  className,
  mode = 'clean',
  decorativeClassName,
  media,
}: BackgroundSurfaceProps) {
  return (
    <div className={[styles.surface, className].filter(Boolean).join(' ')} data-background={mode}>
      {media != null && (
        <div className={styles.media} aria-hidden="true">
          {media}
        </div>
      )}
      <div
        className={[styles.decoration, decorativeClassName].filter(Boolean).join(' ')}
        aria-hidden="true"
      />
      <div className={styles.content}>{children}</div>
    </div>
  );
}
