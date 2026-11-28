import { useId, type ReactNode } from 'react';
import styles from './HeroComposition.module.css';

export type HeroFamily =
  | 'editorial-asymmetrical'
  | 'centered-statement'
  | 'split-media'
  | 'typography-first'
  | 'layered'
  | 'minimal-corporate'
  | 'immersive'
  | 'product-led'
  | 'cinematic-media'
  | 'split-immersive'
  | 'portfolio-showcase'
  | 'canvas-ready';

export interface HeroCompositionProps {
  family?: HeroFamily;
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  proof?: ReactNode;
  media?: ReactNode;
  aside?: ReactNode;
  backdrop?: ReactNode;
  foreground?: ReactNode;
  scrollCue?: ReactNode;
  mediaCaption?: ReactNode;
  immersiveAdapter?: ReactNode;
  className?: string;
  contentClassName?: string;
  mediaClassName?: string;
  headingAs?: 'h1' | 'h2';
  id?: string;
}

export function HeroComposition({
  family = 'split-media',
  eyebrow,
  title,
  description,
  actions,
  proof,
  media,
  aside,
  backdrop,
  foreground,
  scrollCue,
  mediaCaption,
  immersiveAdapter,
  className,
  contentClassName,
  mediaClassName,
  headingAs: Heading = 'h1',
  id,
}: HeroCompositionProps) {
  const titleId = useId();

  return (
    <section
      id={id}
      className={[styles.hero, className].filter(Boolean).join(' ')}
      data-family={family}
      aria-labelledby={titleId}
    >
      {backdrop != null && (
        <div className={styles.backdrop} aria-hidden="true">
          {backdrop}
        </div>
      )}

      {immersiveAdapter != null && (
        <div className={styles.immersive} aria-hidden="true">
          {immersiveAdapter}
        </div>
      )}

      <div className={[styles.content, contentClassName].filter(Boolean).join(' ')}>
        {eyebrow != null && <div className={styles.eyebrow}>{eyebrow}</div>}
        <Heading id={titleId}>{title}</Heading>
        {description != null && <div className={styles.description}>{description}</div>}
        {actions != null && <div className={styles.actions}>{actions}</div>}
        {proof != null && <div className={styles.proof}>{proof}</div>}
      </div>

      {media != null && (
        <figure className={[styles.media, mediaClassName].filter(Boolean).join(' ')}>
          {media}
          {mediaCaption != null && <figcaption className={styles.caption}>{mediaCaption}</figcaption>}
        </figure>
      )}

      {aside != null && <aside className={styles.aside}>{aside}</aside>}

      {foreground != null && (
        <div className={styles.foreground} aria-hidden="true">
          {foreground}
        </div>
      )}

      {scrollCue != null && <div className={styles.scrollCue}>{scrollCue}</div>}
    </section>
  );
}
