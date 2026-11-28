import { useId, type ReactNode } from 'react';
import styles from './CTAComposition.module.css';

export type CTAPattern =
  | 'solid-statement'
  | 'split'
  | 'editorial'
  | 'minimal'
  | 'contact-led'
  | 'message-first'
  | 'asymmetric-contact'
  | 'contrast-surface'
  | 'signature-moment'
  | 'media';

export interface CTACompositionProps {
  title: ReactNode;
  description?: ReactNode;
  supportingStatement?: ReactNode;
  actions?: ReactNode;
  contact?: ReactNode;
  utility?: ReactNode;
  media?: ReactNode;
  eyebrow?: ReactNode;
  footer?: ReactNode;
  pattern?: CTAPattern;
  className?: string;
  headingAs?: 'h2' | 'h3' | 'h4' | 'h5';
  id?: string;
}

export function CTAComposition({
  title,
  description,
  supportingStatement,
  actions,
  contact,
  utility,
  media,
  eyebrow,
  footer,
  pattern = 'split',
  className,
  headingAs: Heading = 'h2',
  id,
}: CTACompositionProps) {
  const titleId = useId();

  return (
    <section
      id={id}
      className={[styles.cta, className].filter(Boolean).join(' ')}
      data-pattern={pattern}
      aria-labelledby={titleId}
    >
      <div className={styles.copy}>
        {eyebrow != null && <div className={styles.eyebrow}>{eyebrow}</div>}
        <Heading id={titleId}>{title}</Heading>
        {description != null && <div>{description}</div>}
        {supportingStatement != null && <div className={styles.supporting}>{supportingStatement}</div>}
      </div>

      {actions != null && <div className={styles.actions}>{actions}</div>}
      {contact != null && <div className={styles.contact}>{contact}</div>}
      {utility != null && <div className={styles.utility}>{utility}</div>}
      {media != null && <div className={styles.media}>{media}</div>}
      {footer != null && <div className={styles.footer}>{footer}</div>}
    </section>
  );
}
