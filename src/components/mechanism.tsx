'use client';

import { useLocale } from './locale-provider';

import { MechanismFlow } from './mechanism-flow';

export function Mechanism() {
  const { t } = useLocale();
  return <section id="prisma" className="mechanism-section section-pad" aria-labelledby="mechanism-title"><div className="container"><div className="moment-heading"><h2 id="mechanism-title">{t("O preço é apenas")}<br/><span>{t("a ponta do iceberg.")}</span></h2><p>{t("Custos, tributos e mercado contam partes da história. A Prisma reúne essas informações para você avaliar o melhor caminho.")}</p></div><MechanismFlow/><p className="mechanism-proposal">{t("Visão conceitual da plataforma. Importação de notas e pesquisa de mercado ainda não estão conectadas nesta demonstração.")}</p></div></section>;
}
