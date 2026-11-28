'use client';

import { Brand } from './brand';
import { FloatingPillNav } from './vendor/composition/navigation/FloatingPillNav';

export function Navigation() {
  return <FloatingPillNav
    className="prisma-nav"
    brand={{ href: '#inicio', ariaLabel: 'Prisma — início', content: <Brand/> }}
    navItems={[
      { label: 'Início', href: '#inicio' },
      { label: 'Como funciona', href: '#como-funciona' },
      { label: 'Benefícios', href: '#beneficios' },
      { label: 'Para quem', href: '#para-quem' },
    ]}
    primaryAction={{ label: 'Começar', href: '#demonstracao' }}
    theme={{ enabled: true, storageKey: 'prisma-theme' }}
    skipLinkHref="#main-content"
  />;
}
