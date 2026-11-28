'use client';

import { useLocale } from './locale-provider';

import { Brand } from './brand';
import { FooterComposition } from './vendor/composition/footer/FooterComposition';

export function Footer() {
  const { t } = useLocale();
  return <div className="footer-surface"><FooterComposition
    className="prisma-footer container"
    pattern="split-footer"
    navigationAriaLabel={t('Navegação do rodapé')}
    brand={<a href="#inicio" aria-label={t("Prisma — voltar ao início")}><Brand signature/></a>}
    statement={<div><p>{t("Inteligência tributária, financeira e comercial para o varejo.")}</p><p className="footer-location">{t("Micro e pequenos varejistas brasileiros")}</p></div>}
    groups={[
      {title:t("Explore a Prisma"),links:[{label:t("Do XML ao preço"),href:'#prisma'},{label:t("Inteligência tributária"),href:'#reforma'},{label:t("Fornecedores"),href:'#fornecedores'}]},
      {title:t("Conheça a proposta"),links:[{label:t("Para sua empresa"),href:'#para-sua-loja'},{label:t("Como funciona"),href:'#como-funciona'},{label:t("Planos"),href:'#planos'}]},
    ]}
    legal={<div className="footer-bottom"><span>{t("© 2026 PRISMA · Enxergue além do preço.")}</span><span>{t("Desenvolvida durante o Hackathon do Varejo 2026.")}<br/>{t("Projeto independente em desenvolvimento.")}</span></div>}
  /></div>;
}
