export const REGIMES = {
  simples_nacional: 'Simples Nacional',
  lucro_presumido: 'Lucro Presumido',
  lucro_real: 'Lucro Real',
} as const;

export type RegimeTributario = keyof typeof REGIMES;

export type Loja = {
  id: string;
  nome: string;
  cnpj: string;
  regime: RegimeTributario;
  municipio: string | null;
  uf: string;
};

export function regimeValido(valor: unknown): valor is RegimeTributario {
  return typeof valor === 'string' && Object.hasOwn(REGIMES, valor);
}
