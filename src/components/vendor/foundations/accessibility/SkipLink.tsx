import type { ReactNode } from 'react';
import styles from './accessibility.module.css';

export interface SkipLinkProps {
  href?: `#${string}`;
  children?: ReactNode;
  className?: string;
}

export function SkipLink({
  href = '#main-content',
  children = 'Pular para o conteúdo principal',
  className,
}: SkipLinkProps) {
  return (
    <a href={href} className={[styles.skipLink, className].filter(Boolean).join(' ')}>
      {children}
    </a>
  );
}
