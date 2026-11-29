'use client';

import {landingDestinations} from '@/lib/landing-destinations';

import { useLocale } from './locale-provider';

import { Brand } from './brand';
import { FloatingPillNav } from './vendor/composition/navigation/FloatingPillNav';
import { LanguageSwitcher } from './language-switcher';
import './navigation-controls.css';

export function Navigation({homePath=""}:{homePath?:string}) {
  const { t } = useLocale();
  return <FloatingPillNav
    className="prisma-nav"
    brand={{ href: homePath+'#inicio', ariaLabel: t("Prisma — início"), content: <Brand/> }}
    navItems={[
      { label: t('Início'), href: homePath+'#inicio' },
      { label: t('Soluções'), href: homePath+'#prisma' },
      { label: t("Como funciona"), href: homePath+'#como-funciona' },
      { label: t('Planos'), href: homePath+'#planos' },
      { label: 'FAQ', href: homePath+'#faq' },
    ]}
    primaryAction={{ label: t('Começar'), href: landingDestinations.start }}
    utilities={<LanguageSwitcher/>}
    theme={{ enabled: true, initialTheme: 'light', storageKey: 'prisma-theme', lightLabel: t("Mudar para o tema claro"), darkLabel: t("Mudar para o tema escuro") }}
    skipLinkHref="#main-content"
    skipLinkLabel={t('Pular para o conteúdo principal')}
    ariaLabel={t('Navegação principal')}
    menuLabel={t('Abrir menu')}
    closeMenuLabel={t('Fechar menu')}
  />;
}
