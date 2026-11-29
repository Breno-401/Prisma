'use client';

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { FORNECEDORES, LOJA, NOTA_PARA_IMPORTAR, NOTAS, NOTAS_VENDA, PARAMETROS_INICIAIS, PRODUTOS, TRIBUTARIOS_INICIAIS } from '@/lib/demo/dados';
import { custoItem, type EstadoDemo } from '@/lib/demo/motor';
import type { Parametros, ParametrosTributarios, ResultadoImportacao } from '@/lib/tipos-api';

type ContextoDemo = {
  estado: EstadoDemo;
  definirPreco: (produtoId: string, preco: number | null) => void;
  definirMargem: (produtoId: string, margem: number | null) => void;
  definirParametros: (parametros: Parametros) => void;
  definirTributarios: (parametros: ParametrosTributarios) => void;
  /** Simula a leitura dos arquivos: o primeiro traz a nota fictícia pendente; os demais já constam. */
  importar: (nomes: string[]) => ResultadoImportacao;
};

const Contexto = createContext<ContextoDemo | null>(null);

/** Estado da demonstração, só na memória do navegador: recarregar a página volta ao início. */
export function ProvedorDemo({ children }: { children: ReactNode }) {
  const [precos, setPrecos] = useState<Record<string, number | null>>({});
  const [margens, setMargens] = useState<Record<string, number | null>>({});
  const [parametros, setParametros] = useState<Parametros>(PARAMETROS_INICIAIS);
  const [tributarios, setTributarios] = useState<ParametrosTributarios>(TRIBUTARIOS_INICIAIS);
  const [importada, setImportada] = useState(false);

  const estado = useMemo<EstadoDemo>(() => ({
    loja: LOJA,
    fornecedores: FORNECEDORES,
    produtos: PRODUTOS,
    notas: importada ? [...NOTAS, NOTA_PARA_IMPORTAR] : NOTAS,
    notasVenda: NOTAS_VENDA,
    precos,
    margens,
    parametros,
    tributarios,
  }), [importada, precos, margens, parametros, tributarios]);

  const valor = useMemo<ContextoDemo>(() => ({
    estado,
    definirPreco: (id, preco) => setPrecos((atual) => ({ ...atual, [id]: preco })),
    definirMargem: (id, margem) => setMargens((atual) => ({ ...atual, [id]: margem })),
    definirParametros: setParametros,
    definirTributarios: (novos) => setTributarios({ ...novos, personalizados: true }),
    importar: (nomes) => {
      const fornecedor = FORNECEDORES.find((f) => f.id === NOTA_PARA_IMPORTAR.fornecedorId)!;
      const valorTotal = Math.round(NOTA_PARA_IMPORTAR.itens.reduce((total, item) => total + custoItem(item).custoTotal, 0) * 100) / 100;
      const arquivos = nomes.map((arquivo, indice) => {
        const nova = indice === 0 && !importada;
        return {
          arquivo,
          situacao: nova ? 'IMPORTADA' as const : 'DUPLICADA' as const,
          mensagem: nova ? null : 'Esta nota já tinha sido importada.',
          notaId: nova ? NOTA_PARA_IMPORTAR.id : null,
          numero: NOTA_PARA_IMPORTAR.numero,
          fornecedor: fornecedor.nomeFantasia,
          itens: NOTA_PARA_IMPORTAR.itens.length,
          valorTotal,
        };
      });
      if (!importada && nomes.length > 0) setImportada(true);
      return {
        importadas: arquivos.filter((a) => a.situacao === 'IMPORTADA').length,
        duplicadas: arquivos.filter((a) => a.situacao === 'DUPLICADA').length,
        comErro: 0,
        arquivos,
      };
    },
  }), [estado, importada]);

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useDemo(): ContextoDemo {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('useDemo precisa estar dentro de ProvedorDemo.');
  return contexto;
}
