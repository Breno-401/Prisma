const MOEDA = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const MOEDA_PRECISA = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2, maximumFractionDigits: 4 });
const NUMERO = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 4 });
const PERCENTUAL = new Intl.NumberFormat('pt-BR', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
const DATA = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'America/Sao_Paulo' });

export const moeda = (valor: number) => MOEDA.format(valor);
/** Para custos unitários, que podem ter mais de 2 casas. */
export const moedaPrecisa = (valor: number) => MOEDA_PRECISA.format(valor);
export const numero = (valor: number) => NUMERO.format(valor);
export const percentual = (valor: number) => PERCENTUAL.format(valor);
export const data = (iso: string) => DATA.format(new Date(iso));

export function documento(valor: string) {
  if (valor.length === 14) return `${valor.slice(0, 2)}.${valor.slice(2, 5)}.${valor.slice(5, 8)}/${valor.slice(8, 12)}-${valor.slice(12)}`;
  if (valor.length === 11) return `${valor.slice(0, 3)}.${valor.slice(3, 6)}.${valor.slice(6, 9)}-${valor.slice(9)}`;
  return valor;
}
