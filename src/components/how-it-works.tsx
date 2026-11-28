'use client';

import { useLocale } from './locale-provider';

import { ProcessSequence } from './vendor/composition/process/ProcessSequence';
export function HowItWorks() {
  const { t } = useLocale();
  return <div className="journey-moment"><div className="container"><p className="journey-difference">{t("Informações da compra. ")}<strong>{t("Contexto para decidir.")}</strong></p><ProcessSequence id="como-funciona" className="prisma-process" pattern="responsive-horizontal" title={t("Da nota fiscal à decisão de preço.")} items={[
    {id:'custos',title:t("Configure sua empresa."),description:t("Informe seu perfil tributário e as principais condições econômicas do negócio.")},
    {id:'precos',title:t("Importe suas notas fiscais."),description:t("A Prisma extrai e organiza as informações das suas compras.")},
    {id:'estrategia',title:t("Tome decisões melhores."),description:t("Entenda seus custos, avalie cenários tributários e descubra quais preços merecem atenção.")},
  ]} closingStatement={<p className="fine-print">{t("Jornada proposta. Perfil da empresa e XML se complementam. Importação real e orientação automatizada ainda não estão operacionais nesta landing.")}</p>}/></div></div>;
}
