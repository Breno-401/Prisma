/** Keep a decimal comma even for whole amounts so the input parser can distinguish grouping from decimals. */
export function formatarParametro(valor: number | null, casas = 2): string {
  return valor == null ? '' : valor.toLocaleString('pt-BR', {
    minimumFractionDigits: Math.min(2, casas),
    maximumFractionDigits: casas,
  });
}
