'use client';

import { Brand } from './brand';
import { FloatingPillNav } from './vendor/composition/navigation/FloatingPillNav';

export function Navigation() {
  return <FloatingPillNav
    className="prisma-nav"
    brand={{ href: '#inicio', ariaLabel: 'Prisma — início', content: <Brand/> }}
    navItems={[
      { label: 'A Prisma', href: '#inicio' },
      { label: 'Demonstração', href: '#demonstracao' },
      { label: 'Para sua loja', href: '#para-sua-loja' },
    ]}
    primaryAction={{ label: 'Analisar preços', href: '#analise' }}
    theme={{ enabled: true, storageKey: 'prisma-theme' }}
    skipLinkHref="#main-content"
  />;
}
