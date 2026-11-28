import type { ComponentProps, ReactNode } from 'react';

export function ButtonLink({ children, className = '', variant = 'primary', ...props }: ComponentProps<'a'> & { variant?: 'primary' | 'secondary' | 'light'; children: ReactNode }) {
  return <a {...props} className={`button button-${variant} ${className}`}>{children}</a>;
}

export function SectionHeading({ children, description }: { children: ReactNode; description?: string }) {
  return <div className="section-heading"><h2>{children}</h2>{description && <p>{description}</p>}</div>;
}
