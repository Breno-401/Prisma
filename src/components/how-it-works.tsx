'use client';

import { useLocale } from './locale-provider';

import { ProcessSequence } from './vendor/composition/process/ProcessSequence';
export function HowItWorks() {
  const { t } = useLocale();
  return <div className="journey-moment"><div className="container"><p className="journey-difference">{t("Uma calculadora encontra um preço. ")}<strong>{t("A Prisma encontra um caminho para que esse preço funcione.")}</strong></p><ProcessSequence id="como-funciona" className="prisma-process" pattern="responsive-horizontal" title={t("Enxergue oportunidades. Decida com fundamento.")} items={[
    {id:'custos',title:t("Entenda seus custos."),description:t("Importe suas compras e compreenda quanto cada produto realmente custa.")},
    {id:'precos',title:t("Conheça seu mercado."),description:t("Compare fornecedores, produtos e condições comerciais.")},
    {id:'estrategia',title:t("Precifique com estratégia."),description:t("Simule preços, descontos e ofertas antes de tomar decisões.")},
  ]} closingStatement={<p className="fine-print">{t("Jornada proposta. Importação de notas e orientação automatizada ainda não estão operacionais. A Prisma é inteligência para decisões de preço, não um ERP ou sistema completo de estoque.")}</p>}/></div></div>;
}
