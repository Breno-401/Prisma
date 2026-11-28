// Adapted from shadcn-landing-page. Copyright (c) 2024 Leopoldo Miranda. MIT; see LICENSE.
import { useId, type ReactNode } from 'react';
import styles from './FAQ.module.css';

export interface FAQItem {
  id: string;
  question: string;
  answer: ReactNode;
}

export interface FAQProps {
  title?: ReactNode;
  description?: ReactNode;
  items: readonly FAQItem[];
  className?: string;
  headingAs?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  id?: string;
  /** Optional consumer-provided disclosure icon; native keyboard behavior is preserved. */
  indicator?: ReactNode;
}

export function FAQ({
  title, description, items, className, headingAs: Heading = 'h2', id, indicator,
}: FAQProps) {
  const titleId = useId();
  const hasTitle = title != null && title !== false && title !== '';
  return (
    <section id={id} className={className} aria-labelledby={hasTitle ? titleId : undefined}>
      {hasTitle && <Heading id={titleId}>{title}</Heading>}
      {description != null && <div>{description}</div>}
      <div className={styles.items}>
        {items.map((item) => (
          <details key={item.id} className={styles.item}>
            <summary className={styles.question}>{item.question}{indicator != null && <span aria-hidden="true">{indicator}</span>}</summary>
            <div className={styles.answer}>{item.answer}</div>
          </details>
        ))}
      </div>
    </section>
  );
}
