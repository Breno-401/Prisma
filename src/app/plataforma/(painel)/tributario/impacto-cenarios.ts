import { precoSugerido } from '../../../../lib/demo/motor.ts';
import type { Cenario, Parametros } from '../../../../lib/tipos-api.ts';

/** Reuse the pricing engine with the scenario's gross sales tax rate. Purchase credit is already in effective cost. */
export function referenciaDaMeta(cenario: Cenario, parametros: Parametros, margem: number): number | null {
  if (cenario.preco <= 0 || cenario.custoEfetivo < 0) return null;
  const referencia = precoSugerido(cenario.custoEfetivo, {
    ...parametros,
    impostosVenda: cenario.tributosSobreVenda / cenario.preco * 100,
  }, margem);
  return referencia != null && Number.isFinite(referencia) ? referencia : null;
}
