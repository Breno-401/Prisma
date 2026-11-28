'use client';

import { useLocale } from './locale-provider';

import { Brand } from './brand';
import { FloatingPillNav } from './vendor/composition/navigation/FloatingPillNav';
import { LanguageSwitcher } from './language-switcher';
import './navigation-controls.css';

export function Navigation() {
  const { t } = useLocale();
  return <FloatingPillNav
    className="prisma-nav"
    brand={{ href: '#inicio', ariaLabel: t("Prisma — início"), content: <Brand/> }}
    navItems={[
      { label: t("Demonstração"), href: '#demonstracao' },
      { label: t("Reforma 2027"), href: '#reforma' },
      { label: t("Como funciona"), href: '#como-funciona' },
    ]}
    primaryAction={{ label: t("Meu diagnóstico"), href: '#analise' }}
    utilities={<LanguageSwitcher/>}
    theme={{ enabled: true, storageKey: 'prisma-theme', lightLabel: t("Mudar para o tema claro"), darkLabel: t("Mudar para o tema escuro") }}
    skipLinkHref="#main-content"
    skipLinkLabel={t('Pular para o conteúdo principal')}
    ariaLabel={t('Navegação principal')}
    menuLabel={t('Abrir menu')}
    closeMenuLabel={t('Fechar menu')}
  />;
}
