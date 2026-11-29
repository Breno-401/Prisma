'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useDemo } from '@/components/plataforma/demo';
import { CabecalhoPagina } from '@/components/plataforma/modulo-em-breve';
import { detalharNota } from '@/lib/demo/motor';
import { data, documento, moeda, moedaPrecisa, numero } from '@/lib/formatar';

export function DetalheNota({ id }: { id: string }) {
  const { estado } = useDemo();
  const detalhe = detalharNota(estado, id);

  if (!detalhe) {
    return (
      <>
        <Link href="/plataforma/notas" className="app-voltar"><ArrowLeft size={16} aria-hidden="true"/>Notas de compra</Link>
        <section className="app-cartao app-vazio">
          <h2>Nota ainda não importada</h2>
          <p>Importe um arquivo na tela de notas para ver esta nota na demonstração.</p>
        </section>
      </>
    );
  }

  const { nota } = detalhe;
  const totais: [string, number][] = [
    ['Produtos', detalhe.valorProdutos],
    ['Frete', detalhe.valorFrete],
    ['Seguro', detalhe.valorSeguro],
    ['Outras despesas', detalhe.valorOutros],
    ['IPI', detalhe.valorIpi],
    ['ICMS-ST + FCP-ST', detalhe.valorIcmsSt],
    ['Desconto', -detalhe.valorDesconto],
  ];

  return (
    <>
      <Link href="/plataforma/notas" className="app-voltar"><ArrowLeft size={16} aria-hidden="true"/>Notas de compra</Link>
      <CabecalhoPagina titulo={`NF ${nota.numero} — ${nota.fornecedor}`} descricao={`Emitida em ${data(nota.emitidaEm)} · série ${nota.serie} · fornecedor ${documento(detalhe.fornecedorDocumento)}`}/>

      <section className="app-cartao app-dados-loja" aria-labelledby="totais">
        <h2 id="totais">Totais da nota</h2>
        <dl>
          {totais.filter(([, valor]) => valor !== 0).map(([rotulo, valor]) => <div key={rotulo}><dt>{rotulo}</dt><dd>{moeda(valor)}</dd></div>)}
          <div><dt>Total da nota</dt><dd>{moeda(nota.valorTotal)}</dd></div>
        </dl>
        <p className="app-chave">Chave de acesso (fictícia): <span>{nota.chave.replace(/(\d{4})(?=\d)/g, '$1 ')}</span></p>
      </section>

      <section aria-labelledby="itens">
        <h2 id="itens" className="app-titulo-secao">Itens e custo completo</h2>
        <div className="app-tabela-rolagem">
          <table className="app-tabela">
            <thead>
              <tr>
                <th scope="col">#</th><th scope="col">Produto</th><th scope="col" className="num">Qtd.</th>
                <th scope="col" className="num">Valor unit.</th><th scope="col" className="num">Acréscimos</th>
                <th scope="col" className="num">Desconto</th><th scope="col" className="num">Custo total</th><th scope="col" className="num">Custo unit.</th>
              </tr>
            </thead>
            <tbody>
              {detalhe.itensDetalhados.map((item) => {
                const acrescimos = item.valorFrete + item.valorSeguro + item.valorOutros + item.valorIpi + item.valorIcmsSt;
                return (
                  <tr key={item.numero}>
                    <td>{item.numero}</td>
                    <td>{item.descricao}<span className="app-suave app-bloco">{item.gtin ? `EAN ${item.gtin}` : `Cód. fornecedor ${item.codigoFornecedor}`}</span></td>
                    <td className="num">{numero(item.quantidade)} {item.unidade}</td>
                    <td className="num">{moedaPrecisa(item.valorUnitario)}</td>
                    <td className="num" title={`Frete ${moeda(item.valorFrete)} · Seguro ${moeda(item.valorSeguro)} · Outras ${moeda(item.valorOutros)} · IPI ${moeda(item.valorIpi)} · ICMS-ST ${moeda(item.valorIcmsSt)}`}>{moeda(acrescimos)}</td>
                    <td className="num">{moeda(item.valorDesconto)}</td>
                    <td className="num">{moeda(item.custoTotal)}</td>
                    <td className="num"><strong>{moedaPrecisa(item.custoUnitario)}</strong></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
