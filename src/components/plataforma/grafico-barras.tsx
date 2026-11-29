'use client';

import Link from 'next/link';
import { useId } from 'react';

export type BarraDado = {
  id: string;
  rotulo: string;
  valor: number;
  /** Linha extra no tooltip e na tabela (ex.: situação, participação). */
  detalhe?: string;
  href?: string;
};

/**
 * Barras horizontais de uma série só (um tom, sem legenda: o título diz o que é).
 * Base em zero, aceita valores negativos, linha de referência opcional (ex.: meta),
 * valor ao lado de cada barra, tooltip no hover/foco e visão em tabela.
 */
export function GraficoBarras({ titulo, descricao, dados, formatar, referencia, rotuloValor }: {
  titulo: string;
  descricao?: string;
  dados: BarraDado[];
  formatar: (valor: number) => string;
  referencia?: { valor: number; rotulo: string };
  rotuloValor: string;
}) {
  const id = useId();
  const valores = [...dados.map((d) => d.valor), referencia?.valor ?? 0, 0];
  const minimo = Math.min(...valores), maximo = Math.max(...valores);
  const amplitude = maximo - minimo || 1;
  const pos = (valor: number) => ((valor - minimo) / amplitude) * 100;
  const zero = pos(0);

  return (
    <figure className="app-cartao app-grafico" aria-labelledby={`${id}-titulo`}>
      <figcaption className="app-grafico-cabecalho">
        <h2 id={`${id}-titulo`}>{titulo}</h2>
        {descricao && <p>{descricao}</p>}
      </figcaption>

      <div className="app-grafico-area" style={{ ['--zero' as string]: `${zero}%` }}>
        {referencia && (
          <div className="app-grafico-linha app-grafico-legenda-ref" aria-hidden="true">
            <span/>
            <span className="app-grafico-trilho"><span className="app-grafico-ref-rotulo" style={{ left: `${pos(referencia.valor)}%` }}>{referencia.rotulo}</span></span>
            <span/>
          </div>
        )}
        <ul className="app-grafico-linhas">
          {dados.map((d) => {
            const inicio = Math.min(pos(d.valor), zero), largura = Math.abs(pos(d.valor) - zero);
            const descricaoBarra = `${d.rotulo}: ${formatar(d.valor)}${d.detalhe ? ` · ${d.detalhe}` : ''}`;
            const conteudo = (
              <>
                <span className="app-grafico-rotulo">{d.rotulo}</span>
                <span className="app-grafico-trilho">
                  <span className="app-grafico-barra" data-negativa={d.valor < 0} style={{ left: `${inicio}%`, width: `max(${largura}%, 2px)` }}/>
                  {referencia && <span className="app-grafico-ref" style={{ left: `${pos(referencia.valor)}%` }} aria-hidden="true"/>}
                  <span className="app-grafico-tooltip" role="tooltip">
                    <strong>{d.rotulo}</strong>
                    <span>{rotuloValor}: {formatar(d.valor)}</span>
                    {d.detalhe && <span>{d.detalhe}</span>}
                  </span>
                </span>
                <span className="app-grafico-valor">{formatar(d.valor)}</span>
              </>
            );
            return (
              <li key={d.id}>
                {d.href
                  ? <Link href={d.href} className="app-grafico-linha" aria-label={descricaoBarra}>{conteudo}</Link>
                  : <span className="app-grafico-linha" tabIndex={0} aria-label={descricaoBarra}>{conteudo}</span>}
              </li>
            );
          })}
        </ul>
      </div>

      <details className="app-grafico-tabela">
        <summary>Ver dados em tabela</summary>
        <table className="app-tabela">
          <thead><tr><th scope="col">Item</th><th scope="col" className="num">{rotuloValor}</th><th scope="col">Observação</th></tr></thead>
          <tbody>{dados.map((d) => <tr key={d.id}><td>{d.rotulo}</td><td className="num">{formatar(d.valor)}</td><td>{d.detalhe ?? '—'}</td></tr>)}</tbody>
        </table>
      </details>
    </figure>
  );
}
