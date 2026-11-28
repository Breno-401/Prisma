import type { ReactNode } from 'react';
import styles from './FooterComposition.module.css';

export type FooterPattern =
  | 'minimal'
  | 'editorial'
  | 'contact-first'
  | 'oversized-brand'
  | 'split-footer'
  | 'utility-footer';

export interface FooterLink {
  href: string;
  label: ReactNode;
}

export interface FooterGroup {
  title?: ReactNode;
  links: readonly FooterLink[];
}

export interface FooterCompositionProps {
  brand: ReactNode;
  statement?: ReactNode;
  contact?: ReactNode;
  groups?: readonly FooterGroup[];
  utility?: ReactNode;
  legal?: ReactNode;
  pattern?: FooterPattern;
  className?: string;
  navigationAriaLabel?: string;
}

export function FooterComposition({
  brand,
  statement,
  contact,
  groups,
  utility,
  legal,
  pattern = 'minimal',
  className,
  navigationAriaLabel = 'Navegação do rodapé',
}: FooterCompositionProps) {
  return (
    <footer
      className={[styles.footer, className].filter(Boolean).join(' ')}
      data-pattern={pattern}
    >
      <div className={styles.brand}>{brand}</div>
      {statement != null && <div className={styles.statement}>{statement}</div>}
      {contact != null && <div className={styles.contact}>{contact}</div>}

      {groups?.length ? (
        <nav className={styles.groups} aria-label={navigationAriaLabel}>
          {groups.map((group, groupIndex) => (
            <div key={groupIndex} className={styles.group}>
              {group.title != null && <div className={styles.groupTitle}>{group.title}</div>}
              <ul>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      ) : null}

      {utility != null && <div className={styles.utility}>{utility}</div>}
      {legal != null && <div className={styles.legal}>{legal}</div>}
    </footer>
  );
}
