// CNPJ numérico ou alfanumérico (Receita Federal, a partir de julho de 2026):
// 12 posições [0-9A-Z] + 2 dígitos verificadores; cada caractere vale (código ASCII - 48).
// Mesma regra de `privado.cnpj_valido` na migração do Supabase.

const PESOS = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

export function normalizarCnpj(valor: string): string {
  return valor.toUpperCase().replace(/[^0-9A-Z]/g, '');
}

function digitoVerificador(base: string): number {
  const pesos = PESOS.slice(PESOS.length - base.length);
  const soma = [...base].reduce((total, caractere, indice) => total + (caractere.charCodeAt(0) - 48) * pesos[indice], 0);
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

export function cnpjValido(valor: string): boolean {
  const cnpj = normalizarCnpj(valor);
  if (!/^[0-9A-Z]{12}[0-9]{2}$/.test(cnpj) || /^(.)\1{13}$/.test(cnpj)) return false;
  const primeiro = digitoVerificador(cnpj.slice(0, 12));
  const segundo = digitoVerificador(cnpj.slice(0, 12) + primeiro);
  return cnpj.slice(12) === `${primeiro}${segundo}`;
}

export function formatarCnpj(valor: string): string {
  const cnpj = normalizarCnpj(valor);
  if (cnpj.length !== 14) return valor;
  return `${cnpj.slice(0, 2)}.${cnpj.slice(2, 5)}.${cnpj.slice(5, 8)}/${cnpj.slice(8, 12)}-${cnpj.slice(12)}`;
}
