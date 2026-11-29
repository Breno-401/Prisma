'use client';

import { useDemo } from '@/components/plataforma/demo';
import { listarFornecedores } from '@/lib/demo/motor';
import { data, documento, moeda } from '@/lib/formatar';

export function ListaFornecedores() {
  const { estado } = useDemo();
  const fornecedores = listarFornecedores(estado);
  return (
    <div className="app-tabela-rolagem">
      <table className="app-tabela">
        <thead>
          <tr><th scope="col">Fornecedor</th><th scope="col">Local</th><th scope="col" className="num">Notas</th><th scope="col" className="num">Total comprado</th><th scope="col">Última compra</th></tr>
        </thead>
        <tbody>
          {fornecedores.map((fornecedor) => (
            <tr key={fornecedor.id}>
              <td>
                {fornecedor.nomeFantasia ?? fornecedor.razaoSocial}
                <span className="app-suave app-bloco">{fornecedor.nomeFantasia && `${fornecedor.razaoSocial} · `}{documento(fornecedor.documento)}</span>
              </td>
              <td>{[fornecedor.municipio, fornecedor.uf].filter(Boolean).join(' — ') || '—'}</td>
              <td className="num">{fornecedor.notas}</td>
              <td className="num">{moeda(fornecedor.totalComprado)}</td>
              <td>{fornecedor.ultimaCompraEm ? data(fornecedor.ultimaCompraEm) : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
