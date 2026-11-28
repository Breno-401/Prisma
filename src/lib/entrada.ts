/**
 * Lê números digitados no formato brasileiro ("1.299,90", "6,5") ou com ponto ("129.90").
 * Vazio vira null; texto inválido ou com casas demais vira undefined.
 */
export function lerDecimal(texto: string, casas = 2): number | null | undefined {
  const limpo = texto.replace(/\s|R\$|%/g, '');
  if (limpo === '') return null;
  const normalizado = limpo.includes(',') ? limpo.replace(/\./g, '').replace(',', '.') : limpo;
  if (!new RegExp(`^\\d+(\\.\\d{1,${casas}})?$`).test(normalizado)) return undefined;
  return Number(normalizado);
}
