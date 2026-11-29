'use client';

import { useDemo } from '@/components/plataforma/demo';
import { listarProdutos, tributario } from '@/lib/demo/motor';
import { data, moeda, moedaPrecisa } from '@/lib/formatar';
import { FormularioTributario } from './formulario-tributario';
import { SimuladorReforma } from './simulador-reforma';

export function ConteudoTributario() {
  const { estado } = useDemo();
  const visao = tributario(estado);
  const comCusto = listarProdutos(estado).filter((produto) => produto.ultimoCustoUnitario != null);

  return (
    <>
      <FormularioTributario parametros={visao.parametros} simples={visao.regime === 'SIMPLES_NACIONAL'}/>

      <section aria-labelledby="comparacao" id="comparacao-fornecedores">
        <h2 id="comparacao" className="app-titulo-secao app-ancora">Comparação de fornecedores</h2>
        <div className="app-tabela-rolagem">
          <table className="app-tabela">
            <thead>
              <tr><th scope="col">Produto</th><th scope="col">Fornecedores (última compra)</th><th scope="col" className="num">Economia por unidade</th></tr>
            </thead>
            <tbody>
              {visao.comparacao.map((item) => (
                <tr key={item.produtoId}>
                  <td>{item.descricao}{item.gtin && <span className="app-suave app-bloco">EAN {item.gtin}</span>}</td>
                  <td>
                    <ol className="app-ofertas">
                      {item.ofertas.map((oferta, indice) => (
                        <li key={oferta.fornecedorId}>
                          <span>
                            {oferta.fornecedor}
                            {indice === 0 && <span className="app-selo app-selo-ok">Menor custo</span>}
                            {oferta.fornecedorId === item.fornecedorAtualId && <span className="app-selo">Compra mais recente</span>}
                          </span>
                          <span className="num">
                            {moedaPrecisa(oferta.custoLiquidoUnitario)}/{oferta.unidade}
                            {oferta.custoLiquidoUnitario !== oferta.custoUnitario && <span className="app-suave"> (bruto {moedaPrecisa(oferta.custoUnitario)})</span>}
                            <span className="app-suave app-bloco">{data(oferta.ultimaCompraEm)}</span>
                          </span>
                        </li>
                      ))}
                    </ol>
                  </td>
                  <td className="num">
                    {item.economiaUnitaria != null
                      ? <><strong>{moeda(item.economiaUnitaria)}</strong><span className="app-suave app-bloco">{item.economiaPercentual?.toLocaleString('pt-BR')}% mais barato</span></>
                      : <span className="app-suave">Já compra do menor custo</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="app-nota-rodape">Custo líquido = custo completo da nota menos os créditos que a loja recupera (hipóteses acima). Prazo de pagamento, frete mínimo e qualidade não entram na conta.</p>
      </section>

      <SimuladorReforma produtos={comCusto.map(({ id, descricao, precoVenda }) => ({ id, descricao, precoVenda }))}/>
    </>
  );
}
