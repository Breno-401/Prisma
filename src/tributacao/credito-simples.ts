import { lerDecimal } from '../lib/entrada.ts';
import { CREDITO_FORNECEDOR_SIMPLES_PADRAO } from './parametros.ts';

/** Hipótese da consulta demonstrativa; nenhuma origem representa crédito fiscal confirmado. */
export type HipoteseCreditoSimples = { valor: string; origem: 'estimativa' | 'manual' };

export function creditoSimplesInicial(): HipoteseCreditoSimples {
  return {
    valor: CREDITO_FORNECEDOR_SIMPLES_PADRAO.toLocaleString('pt-BR', { maximumFractionDigits: 4 }),
    origem: 'estimativa',
  };
}

export function editarCreditoSimples(valor: string): HipoteseCreditoSimples {
  return { valor, origem: 'manual' };
}

/** Zero é válido; ausência é null; texto inválido, excesso de precisão ou fora de [0,100] é undefined. */
export function lerCreditoSimples(estado: HipoteseCreditoSimples): number | null | undefined {
  const valor = lerDecimal(estado.valor, 4);
  return valor != null && (!Number.isFinite(valor) || valor < 0 || valor > 100) ? undefined : valor;
}
