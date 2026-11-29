'use client';

import Link from 'next/link';
import { ArrowRight, Clock, PackageX, Tag, TrendingDown, Truck, type LucideIcon } from 'lucide-react';
import { useDemo } from '@/components/plataforma/demo';
import { oportunidades as montarOportunidades } from '@/lib/demo/motor';

import { moeda, numero } from '@/lib/formatar';

import type { Oportunidade, TipoOportunidade } from '@/lib/tipos-api';

const pct = (valor: number | null) => valor == null ? '—' : `${valor.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;

const TIPOS: Record<TipoOportunidade, { icone: LucideIcon; rotulo: string; classe: string }> = {
  PREJUIZO: { icone: TrendingDown, rotulo: 'Prejuízo', classe: 'app-op-prejuizo' },
  MARGEM_ABAIXO_DA_META: { icone: Tag, rotulo: 'Margem abaixo da meta', classe: 'app-op-margem' },
  FORNECEDOR_MAIS_BARATO: { icone: Truck, rotulo: 'Compra mais barata', classe: 'app-op-fornecedor' },
};

function Texto({ oportunidade: o }: { oportunidade: Oportunidade }) {
  if (o.tipo === 'FORNECEDOR_MAIS_BARATO') {
    return (
      <>
        <h3>{o.descricao}: {o.fornecedorMelhor} vende mais barato</h3>
        <p>
          A compra mais recente foi de <strong>{o.fornecedorAtual}</strong> a {moeda(o.custoAtual!)} por unidade.{' '}
          <strong>{o.fornecedorMelhor}</strong> vendeu por {moeda(o.custoMelhor!)}: {moeda(o.impactoUnitario)} a menos em cada unidade. Valores em custo líquido de créditos.
        </p>
      </>
    );
  }
  if (o.tipo === 'PREJUIZO') {
    return (
      <>
        <h3>{o.descricao} está sendo vendido com prejuízo</h3>
        <p>
          A {moeda(o.precoVenda!)}, cada venda deixa <strong>{moeda(Math.abs(o.lucroUnitario ?? 0))} de prejuízo</strong> depois de impostos, taxas e despesas fixas
          (margem líquida de {pct(o.margemLiquida)}).
          {o.precoSugerido != null && <> Preço sugerido para a margem de {pct(o.margemDesejada)}: <strong>{moeda(o.precoSugerido)}</strong>.</>}
        </p>
      </>
    );
  }
  return (
    <>
      <h3>Margem de {o.descricao} abaixo da meta</h3>
      <p>
        Margem líquida de <strong>{pct(o.margemLiquida)}</strong> contra a meta de {pct(o.margemDesejada)}: faltam {moeda(o.impactoUnitario)} de lucro em cada unidade.
        {o.precoSugerido != null && <> Preço sugerido: <strong>{moeda(o.precoSugerido)}</strong> (hoje {moeda(o.precoVenda!)}).</>}
      </p>
    </>
  );
}

export function ConteudoOportunidades() {
  const { estado } = useDemo();
  const painel = montarOportunidades(estado);
  const { oportunidades } = painel;

  return (
    <>

      <section className="app-op-resumo" aria-label="Resumo">
        <div className="app-cartao">
          <span className="app-suave">Oportunidades</span>
          <strong>{oportunidades.length}</strong>
        </div>
        <div className="app-cartao">
          <span className="app-suave">Potencial estimado</span>
          <strong>{moeda(painel.potencialLote)}</strong>
          <span className="app-suave">considerando a quantidade da última compra de cada produto</span>
        </div>
      </section>

      {(painel.produtosSemPreco > 0 || painel.produtosSemCusto > 0) && (
        <p className="app-mensagem app-mensagem-aviso">
          {painel.produtosSemPreco > 0 && <>{painel.produtosSemPreco} produto{painel.produtosSemPreco === 1 ? '' : 's'} sem preço de venda: <Link href="/plataforma/produtos" className="app-link-acao">informe em Produtos</Link> para analisar a margem. </>}
          {painel.produtosSemCusto > 0 && <>{painel.produtosSemCusto} produto{painel.produtosSemCusto === 1 ? '' : 's'} sem custo de compra.</>}
        </p>
      )}

      {oportunidades.length === 0 ? (
        <section className="app-cartao app-vazio">
          <h2>Nenhuma oportunidade encontrada agora</h2>
          <p>Elas aparecem quando um produto vende abaixo da margem desejada, dá prejuízo, ou quando outro fornecedor vendeu o mesmo produto mais barato. Para isso, importe as notas, informe os preços de venda e preencha os parâmetros da Precificação.</p>
          <Link href="/plataforma/precificacao" className="button button-secondary">Ir para Precificação</Link>
        </section>
      ) : (
        <ol className="app-op-lista">
          {oportunidades.map((oportunidade) => {
            const tipo = TIPOS[oportunidade.tipo];
            const Icone = tipo.icone;
            const destino = oportunidade.tipo === 'FORNECEDOR_MAIS_BARATO'
              ? { href: '/plataforma/tributario#comparacao', rotulo: 'Ver comparação' }
              : { href: `/plataforma/precificacao?simular=${oportunidade.produtoId}#simulador`, rotulo: 'Simular novo preço' };
            return (
              <li key={`${oportunidade.tipo}-${oportunidade.produtoId}`} className={`app-cartao app-op ${tipo.classe}`}>
                <span className="app-op-icone" aria-hidden="true"><Icone size={20}/></span>
                <div className="app-op-corpo">
                  <span className="app-op-tipo">{tipo.rotulo}</span>
                  <Texto oportunidade={oportunidade}/>
                  <Link href={destino.href} className="app-link-acao app-op-acao">{destino.rotulo}<ArrowRight size={16} aria-hidden="true"/></Link>
                </div>
                <div className="app-op-impacto">
                  {oportunidade.impactoLote != null && oportunidade.quantidadeReferencia != null ? (
                    <>
                      <strong>{moeda(oportunidade.impactoLote)}</strong>
                      <span>no lote de {numero(oportunidade.quantidadeReferencia)} un. da última compra</span>
                    </>
                  ) : (
                    <>
                      <strong>{moeda(oportunidade.impactoUnitario)}</strong>
                      <span>por unidade</span>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <section aria-labelledby="em-breve" className="app-op-em-breve">
        <h2 id="em-breve" className="app-titulo-secao">Chegam com a integração com o sistema de caixa</h2>
        <ul>
          <li className="app-cartao"><Clock size={18} aria-hidden="true"/><div><strong>Preço fora da média de mercado</strong><span>Produtos com preço muito acima ou abaixo da média de mercado.</span></div></li>
          <li className="app-cartao"><PackageX size={18} aria-hidden="true"/><div><strong>Produto parado</strong><span>Itens sem venda há muito tempo: capital parado e risco de vencimento.</span></div></li>
        </ul>
      </section>
    </>
  );
}
