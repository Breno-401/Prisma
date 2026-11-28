'use client';

import { Brand } from './brand';
import { FloatingPillNav } from './vendor/composition/navigation/FloatingPillNav';

export function Navigation() {
  return <FloatingPillNav
    className="prisma-nav"
    brand={{ href: '#inicio', ariaLabel: 'Prisma — início', content: <Brand/> }}
    navItems={[
      { label: 'Demonstração', href: '#demonstracao' },
      { label: 'Reforma 2027', href: '#reforma' },
      { label: 'Como funciona', href: '#como-funciona' },
    ]}
    primaryAction={{ label: 'Analisar preços', href: '#analise' }}
    theme={{ enabled: true, storageKey: 'prisma-theme' }}
    skipLinkHref="#main-content"
  />;
}
