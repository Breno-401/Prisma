// CSV no padrão do Excel brasileiro: ponto e vírgula, vírgula decimal e aspas só quando preciso.

export type ColunaCsv<T> = { titulo: string; valor: (item: T) => string | number | null | undefined };

function celula(valor: string | number | null | undefined) {
  if (valor == null) return '';
  const texto = typeof valor === 'number' ? valor.toLocaleString('pt-BR', { maximumFractionDigits: 6, useGrouping: false }) : valor;
  return /[";\r\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
}

export function gerarCsv<T>(colunas: ColunaCsv<T>[], linhas: T[]) {
  return [colunas.map((c) => celula(c.titulo)).join(';'), ...linhas.map((linha) => colunas.map((c) => celula(c.valor(linha))).join(';'))].join('\r\n');
}
