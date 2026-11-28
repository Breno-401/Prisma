'use client';

import { useLocale } from './locale-provider';

import { Brand } from './brand';
import { FooterComposition } from './vendor/composition/footer/FooterComposition';

export function Footer({homePath=""}:{homePath?:string}) {
  const { t } = useLocale();
  return <div className="footer-surface"><FooterComposition
    className="prisma-footer container"
    pattern="split-footer"
    navigationAriaLabel={t('Navegação do rodapé')}
    brand={<a href={homePath+"#inicio"} aria-label={t("Prisma — voltar ao início")}><Brand signature/></a>}
    statement={<div><p>{t("Inteligência tributária, financeira e comercial para o varejo.")}</p><p className="footer-location">{t("Micro e pequenos varejistas brasileiros")}</p></div>}
    groups={[
      {title:t("Explore a Prisma"),links:[{label:t('Início'),href:homePath+'#inicio'},{label:t('Soluções'),href:homePath+'#prisma'},{label:t("Como funciona"),href:homePath+'#como-funciona'}]},
      {title:t("Conheça a proposta"),links:[{label:t("Planos"),href:homePath+'#planos'},{label:'FAQ',href:homePath+'#faq'},{label:t('Começar'),href:homePath+'#analise'}]},
      {title:t('Privacidade e termos'),links:[{label:t('Política de Privacidade'),href:'/privacidade'},{label:t('Política de Cookies'),href:'/cookies'},{label:t('Termos de Uso'),href:'/termos'},{label:t('Preferências de privacidade'),href:'/cookies#preferencias'}]},
    ]}
    legal={<div className="footer-bottom"><span>{t("© 2026 PRISMA · Enxergue além do preço.")}</span><span>{t("Desenvolvida durante o Hackathon do Varejo 2026.")}<br/>{t("Projeto independente em desenvolvimento.")}</span></div>}
  /></div>;
}
