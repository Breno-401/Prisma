'use client';

import Link from 'next/link';
import { useDemo } from '@/components/plataforma/demo';
import { listarNotas } from '@/lib/demo/motor';
import { data, moeda } from '@/lib/formatar';

export function ListaNotas() {
  const { estado } = useDemo();
  const notas = listarNotas(estado);
  return (
    <section aria-labelledby="notas-importadas">
      <h2 id="notas-importadas" className="app-titulo-secao">Notas importadas</h2>
      <div className="app-tabela-rolagem">
        <table className="app-tabela">
          <thead>
            <tr><th scope="col">Emissão</th><th scope="col">Número</th><th scope="col">Fornecedor</th><th scope="col" className="num">Itens</th><th scope="col" className="num">Valor total</th></tr>
          </thead>
          <tbody>
            {notas.map((nota) => (
              <tr key={nota.id}>
                <td>{data(nota.emitidaEm)}</td>
                <td><Link href={`/plataforma/notas/${nota.id}`}>{nota.numero}<span className="app-suave"> / série {nota.serie}</span></Link></td>
                <td>{nota.fornecedor}</td>
                <td className="num">{nota.itens}</td>
                <td className="num">{moeda(nota.valorTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
