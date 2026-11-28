import { useId, type CSSProperties, type ReactNode } from 'react';
import styles from './ProcessSequence.module.css';

export type ProcessPattern =
  | 'numbered-editorial'
  | 'split-process'
  | 'split-narrative'
  | 'progressive-focus'
  | 'featured-step'
  | 'process-canvas'
  | 'compact-flow'
  | 'stepped-panels'
  | 'responsive-horizontal'
  | 'visual-process';

export interface ProcessSequenceItem {
  id: string;
  title: ReactNode;
  eyebrow?: ReactNode;
  description?: ReactNode;
  meta?: ReactNode;
  content?: ReactNode;
  visual?: ReactNode;
  footer?: ReactNode;
  featured?: boolean;
}

export interface ProcessRenderContext {
  item: ProcessSequenceItem;
  index: number;
  number: ReactNode;
  copy: ReactNode;
  content: ReactNode;
  visual: ReactNode;
  footer: ReactNode;
}

export interface ProcessSequenceProps {
  title?: ReactNode;
  eyebrow?: ReactNode;
  description?: ReactNode;
  intro?: ReactNode;
  supportingStatement?: ReactNode;
  progress?: ReactNode;
  visual?: ReactNode;
  footer?: ReactNode;
  closingStatement?: ReactNode;
  items: readonly ProcessSequenceItem[];
  pattern?: ProcessPattern;
  className?: string;
  headingAs?: 'h2' | 'h3' | 'h4' | 'h5';
  id?: string;
  showIndex?: boolean;
  renderIndex?: (index: number, item: ProcessSequenceItem) => ReactNode;
  renderItem?: (context: ProcessRenderContext) => ReactNode;
}

const itemHeadings = { h2: 'h3', h3: 'h4', h4: 'h5', h5: 'h6' } as const;

export function ProcessSequence({
  title,
  eyebrow,
  description,
  intro,
  supportingStatement,
  progress,
  visual,
  footer,
  closingStatement,
  items,
  pattern = 'numbered-editorial',
  className,
  headingAs: Heading = 'h2',
  id,
  showIndex = true,
  renderIndex,
  renderItem,
}: ProcessSequenceProps) {
  const titleId = useId();
  const hasTitle = title != null && title !== false && title !== '';
  const ItemHeading = itemHeadings[Heading];

  const indexContent = (item: ProcessSequenceItem, index: number) =>
    renderIndex ? renderIndex(index, item) : String(index + 1).padStart(2, '0');

  return (
    <section
      id={id}
      className={[styles.section, className].filter(Boolean).join(' ')}
      data-pattern={pattern}
      data-show-index={showIndex ? 'true' : 'false'}
      aria-labelledby={hasTitle ? titleId : undefined}
    >
      <header className={styles.heading}>
        {eyebrow != null && <div className={styles.eyebrow}>{eyebrow}</div>}
        {hasTitle && <Heading id={titleId}>{title}</Heading>}
        {description != null && <div>{description}</div>}
        {intro != null && <div className={styles.intro}>{intro}</div>}
        {supportingStatement != null && <div className={styles.supporting}>{supportingStatement}</div>}
      </header>

      {progress != null && <div className={styles.progress}>{progress}</div>}
      {visual != null && <div className={styles.sectionVisual}>{visual}</div>}

      <ol className={styles.items}>
        {items.map((item, index) => {
          const number = showIndex ? (
            <span className={styles.number} aria-hidden="true">{indexContent(item, index)}</span>
          ) : null;
          const copy = (
            <div className={styles.copy}>
              {item.eyebrow != null && <div className={styles.itemEyebrow}>{item.eyebrow}</div>}
              <ItemHeading>{item.title}</ItemHeading>
              {item.description != null && <div>{item.description}</div>}
              {item.meta != null && <div className={styles.meta}>{item.meta}</div>}
            </div>
          );
          const content = item.content != null ? <div className={styles.content}>{item.content}</div> : null;
          const itemVisual = item.visual != null ? <div className={styles.visual}>{item.visual}</div> : null;
          const itemFooter = item.footer != null ? <div className={styles.itemFooter}>{item.footer}</div> : null;

          return (
            <li
              key={item.id}
              className={styles.item}
              data-featured={item.featured || undefined}
              style={{ '--process-offset': `${index * 0.75}rem` } as CSSProperties}
            >
              {renderItem
                ? renderItem({ item, index, number, copy, content, visual: itemVisual, footer: itemFooter })
                : (
                  <>
                    {number}
                    {copy}
                    {content}
                    {itemVisual}
                    {itemFooter}
                  </>
                )}
            </li>
          );
        })}
      </ol>

      {closingStatement != null && <div className={styles.closing}>{closingStatement}</div>}
      {footer != null && <footer className={styles.footer}>{footer}</footer>}
    </section>
  );
}
