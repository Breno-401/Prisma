'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, Download } from 'lucide-react';
import { gerarCsv, type ColunaCsv } from '@/lib/csv';

export type Direcao = 'asc' | 'desc';
export type Ordenacao<C extends string> = { coluna: C; direcao: Direcao };

const comparador = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true });

/**
 * Ordena uma lista por coluna. Valores nulos ficam sempre no fim, em qualquer direção,
 * para que "sem preço" ou "sem custo" não se misturem aos números.
 */
export function useOrdenacao<T, C extends string>(itens: T[], valores: Record<C, (item: T) => string | number | null | undefined>, inicial: Ordenacao<C>) {
  const [ordem, setOrdem] = useState<Ordenacao<C>>(inicial);
  const valor = valores[ordem.coluna];
  const ordenados = [...itens].sort((a, b) => {
    const x = valor(a), y = valor(b);
    if (x == null && y == null) return 0;
    if (x == null) return 1;
    if (y == null) return -1;
    const base = typeof x === 'number' && typeof y === 'number' ? x - y : comparador.compare(String(x), String(y));
    return ordem.direcao === 'asc' ? base : -base;
  });
  const alternar = (coluna: C, direcaoInicial: Direcao = 'asc') =>
    setOrdem((atual) => atual.coluna === coluna ? { coluna, direcao: atual.direcao === 'asc' ? 'desc' : 'asc' } : { coluna, direcao: direcaoInicial });
  return { ordenados, ordem, alternar };
}

/** Cabeçalho de coluna clicável, com aria-sort para leitores de tela. */
export function ThOrdenavel<C extends string>({ coluna, rotulo, ordem, alternar, numerica = false, direcaoInicial }: {
  coluna: C; rotulo: string; ordem: Ordenacao<C>; alternar: (coluna: C, direcaoInicial?: Direcao) => void; numerica?: boolean; direcaoInicial?: Direcao;
}) {
  const ativa = ordem.coluna === coluna;
  const Icone = !ativa ? ArrowUpDown : ordem.direcao === 'asc' ? ArrowUp : ArrowDown;
  return (
    <th scope="col" className={numerica ? 'num' : undefined} aria-sort={ativa ? (ordem.direcao === 'asc' ? 'ascending' : 'descending') : 'none'}>
      <button type="button" className="app-th-ordenar" data-ativa={ativa} onClick={() => alternar(coluna, direcaoInicial ?? (numerica ? 'desc' : 'asc'))}>
        {rotulo}
        <Icone size={13} aria-hidden="true"/>
      </button>
    </th>
  );
}

/** Baixa as linhas visíveis da tabela como CSV (com BOM UTF-8 para o Excel). Tudo acontece no navegador. */
export function BotaoExportar<T>({ nomeArquivo, colunas, linhas, rotulo = 'Exportar CSV' }: { nomeArquivo: string; colunas: ColunaCsv<T>[]; linhas: T[]; rotulo?: string }) {
  function exportar() {
    const blob = new Blob(['﻿' + gerarCsv(colunas, linhas)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = Object.assign(document.createElement('a'), { href: url, download: `${nomeArquivo}.csv` });
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }
  return (
    <button type="button" className="button button-secondary app-botao-exportar" onClick={exportar} disabled={linhas.length === 0}>
      <Download size={16} aria-hidden="true"/>
      {rotulo}
    </button>
  );
}
