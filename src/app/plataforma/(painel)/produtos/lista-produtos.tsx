'use client';

import { useDemo } from '@/components/plataforma/demo';
import { listarProdutos } from '@/lib/demo/motor';
import { data, moedaPrecisa, percentual } from '@/lib/formatar';
import { CampoPreco } from './campo-preco';

export function ListaProdutos() {
  const { estado } = useDemo();
  const produtos = listarProdutos(estado);
  const semPreco = produtos.filter((produto) => produto.precoVenda == null).length;

  return (
    <section aria-labelledby="lista-produtos">
      <h2 id="lista-produtos" className="app-titulo-secao">
        {produtos.length} produto{produtos.length === 1 ? '' : 's'}
        {semPreco > 0 && <span className="app-selo app-selo-alerta">{semPreco} sem preço de venda</span>}
      </h2>
      <div className="app-tabela-rolagem">
        <table className="app-tabela">
          <thead>
            <tr>
              <th scope="col">Produto</th><th scope="col">Última compra</th>
              <th scope="col" className="num" title="Custo da última compra menos os créditos que a loja recupera">Custo unit. líquido</th><th scope="col">Preço de venda</th>
              <th scope="col" className="num" title="(preço − custo) ÷ preço, antes de impostos sobre a venda e despesas">Margem bruta</th>
            </tr>
          </thead>
          <tbody>
            {produtos.map((produto) => {
              const custo = produto.ultimoCustoLiquidoUnitario ?? produto.ultimoCustoUnitario;
              const margem = custo != null && produto.precoVenda ? (produto.precoVenda - custo) / produto.precoVenda : null;
              return (
                <tr key={produto.id}>
                  <td>{produto.descricao}<span className="app-suave app-bloco">EAN {produto.gtin}{produto.unidade && ` · ${produto.unidade}`}</span></td>
                  <td>
                    {produto.ultimaCompraEm ? data(produto.ultimaCompraEm) : '—'}
                    {produto.ultimoFornecedor && <span className="app-suave app-bloco">{produto.ultimoFornecedor}</span>}
                  </td>
                  <td className="num">
                    {custo != null ? moedaPrecisa(custo) : '—'}
                    {custo != null && produto.ultimoCustoUnitario != null && custo !== produto.ultimoCustoUnitario && <span className="app-suave app-bloco">bruto {moedaPrecisa(produto.ultimoCustoUnitario)}</span>}
                  </td>
                  <td><CampoPreco produtoId={produto.id} descricao={produto.descricao} preco={produto.precoVenda}/></td>
                  <td className={`num ${margem != null && margem < 0 ? 'app-negativo' : ''}`}>{margem != null ? percentual(margem) : '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="app-nota-rodape">Margem bruta sobre o preço, antes de impostos sobre a venda, taxas e despesas fixas. O cálculo completo está no módulo de Precificação.</p>
    </section>
  );
}
