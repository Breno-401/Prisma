'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useDemo } from '@/components/plataforma/demo';
import { precificacao } from '@/lib/demo/motor';
import { moeda, moedaPrecisa } from '@/lib/formatar';
import type { SituacaoPreco } from '@/lib/tipos-api';
import { CampoMargem } from './campo-margem';
import { FormularioParametros } from './formulario-parametros';
import { Simulador } from './simulador';

const SITUACOES: Record<SituacaoPreco, { rotulo: string; classe: string }> = {
  NA_META: { rotulo: 'Na meta', classe: 'app-selo-ok' },
  ABAIXO_DA_META: { rotulo: 'Abaixo da meta', classe: 'app-selo-alerta' },
  PREJUIZO: { rotulo: 'Prejuízo', classe: 'app-selo-erro' },
  SEM_PRECO: { rotulo: 'Sem preço', classe: '' },
  SEM_CUSTO: { rotulo: 'Sem custo', classe: '' },
  INVIAVEL: { rotulo: 'Inviável', classe: 'app-selo-erro' },
};

const pct = (valor: number | null) => valor == null ? '—' : `${valor.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;

export function ConteudoPrecificacao() {
  const { estado } = useDemo();
  const produtoInicial = useSearchParams().get('simular') ?? undefined;
  const { parametros, percentuais, produtos } = precificacao(estado);
  const comCusto = produtos.filter((produto) => produto.custoUnitario != null);
  const sobra = 100 - percentuais.total;

  return (
    <>
      <section className="app-cartao app-composicao" aria-labelledby="composicao">
        <h2 id="composicao">De cada R$ 100 vendidos</h2>
        <div className="app-barra" aria-hidden="true">
          <span className="app-barra-variaveis" style={{ flexGrow: percentuais.variaveis }}/>
          <span className="app-barra-fixas" style={{ flexGrow: percentuais.fixas }}/>
          <span className="app-barra-margem" style={{ flexGrow: percentuais.margemPadrao }}/>
          <span className="app-barra-custo" style={{ flexGrow: Math.max(sobra, 0) }}/>
        </div>
        <dl className="app-legenda">
          <div><dt><i className="app-barra-variaveis"/>Despesas variáveis</dt><dd>{moeda(percentuais.variaveis)}</dd></div>
          <div><dt><i className="app-barra-fixas"/>Despesas fixas</dt><dd>{moeda(percentuais.fixas)}</dd></div>
          <div><dt><i className="app-barra-margem"/>Lucro desejado</dt><dd>{moeda(percentuais.margemPadrao)}</dd></div>
          <div><dt><i className="app-barra-custo"/>Sobra para o custo do produto</dt><dd className={sobra <= 0 ? 'app-negativo' : ''}>{moeda(Math.max(sobra, 0))}</dd></div>
        </dl>
        {percentuais.avisos.map((aviso) => <p key={aviso} className="app-mensagem app-mensagem-aviso">{aviso}</p>)}
      </section>

      <FormularioParametros parametros={parametros}/>

      <section aria-labelledby="precos">
        <h2 id="precos" className="app-titulo-secao">Preços por produto</h2>
        <div className="app-tabela-rolagem">
          <table className="app-tabela">
            <thead>
              <tr>
                <th scope="col">Produto</th><th scope="col" className="num" title="Custo da última compra menos os créditos que a loja recupera">Custo líquido</th><th scope="col" className="num">Preço atual</th>
                <th scope="col">Margem desejada</th><th scope="col" className="num">Preço sugerido</th>
                <th scope="col" className="num">Margem líquida atual</th><th scope="col">Situação</th><th scope="col"><span className="app-visualmente-oculto">Ações</span></th>
              </tr>
            </thead>
            <tbody>
              {comCusto.map((produto) => {
                const situacao = SITUACOES[produto.situacao];
                return (
                  <tr key={produto.id}>
                    <td>{produto.descricao}<span className="app-suave app-bloco">EAN {produto.gtin}</span></td>
                    <td className="num">
                      {moedaPrecisa(produto.custoUnitario!)}
                      {produto.custoBrutoUnitario != null && produto.custoBrutoUnitario !== produto.custoUnitario && <span className="app-suave app-bloco">bruto {moedaPrecisa(produto.custoBrutoUnitario)}</span>}
                    </td>
                    <td className="num">{produto.precoVenda != null ? moeda(produto.precoVenda) : '—'}</td>
                    <td><CampoMargem produtoId={produto.id} descricao={produto.descricao} margem={produto.margemDesejada} propria={produto.margemPropria}/></td>
                    <td className="num"><strong>{produto.precoSugerido != null ? moeda(produto.precoSugerido) : '—'}</strong></td>
                    <td className={`num ${produto.margemLiquida != null && produto.margemLiquida < 0 ? 'app-negativo' : ''}`}>{pct(produto.margemLiquida)}</td>
                    <td><span className={`app-selo ${situacao.classe}`}>{situacao.rotulo}</span></td>
                    <td>{produto.precoVenda != null && <Link href={`/plataforma/precificacao?simular=${produto.id}#simulador`} className="app-link-acao">Simular</Link>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="app-nota-rodape">O preço de venda se informa em Produtos. Margem líquida = (preço − despesas variáveis − despesas fixas rateadas − custo) ÷ preço. O custo já desconta os créditos configurados no módulo Tributário.</p>
      </section>

      <Simulador
        key={produtoInicial ?? 'padrao'}
        produtos={comCusto.map(({ id, descricao, precoVenda }) => ({ id, descricao, precoVenda }))}
        inicial={produtoInicial}
      />
    </>
  );
}
