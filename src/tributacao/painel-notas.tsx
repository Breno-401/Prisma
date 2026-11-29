// O que a Prisma leu nas notas fiscais de compra. Cada informação aparece uma vez:
// o cabeçalho diz de onde vieram os dados, e cada campo mostra a própria origem em "De onde vem".

import { FileText, Receipt } from 'lucide-react';
import { REDUCOES } from './parametros.ts';
import type { ResumoNotas, VendasEstimadas } from './notas.ts';

const moeda = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const pct = (v: number) => `${v.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;
const dataBr = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
const ncmBr = (ncm: string) => ncm.replace(/\D/g, '').replace(/^(\d{4})(\d{2})(\d{2})$/, '$1.$2.$3');
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const mesAno = (iso: string) => `${MESES[Number(iso.slice(5, 7)) - 1]}/${iso.slice(0, 4)}`;

export const periodoNotas = (r: ResumoNotas) => `${mesAno(r.inicio)} a ${mesAno(r.fim)}`;

/** Cabeçalho do passo: de quais notas vieram as respostas marcadas com "Das suas notas". */
export function CabecalhoNotas({ resumo, linkNotas, texto }: { resumo: ResumoNotas; linkNotas?: string; texto: string }) {
  return (
    <div className="trib-cabecalho-notas">
      <span className="trib-painel-icone"><Receipt size={18} aria-hidden="true"/></span>
      <div>
        <strong>{resumo.quantidadeNotas} NF-e de compra lidas, de {resumo.quantidadeFornecedores} fornecedores ({dataBr(resumo.inicio)} a {dataBr(resumo.fim)})</strong>
        <p>{texto}</p>
      </div>
      {linkNotas && <a className="trib-link" href={linkNotas}>Ver as notas</a>}
    </div>
  );
}

/** Resumo de uma linha mostrado no "De onde vem" de cada campo. */
export const origemCompras = (r: ResumoNotas, faturamentoMensal?: number) => faturamentoMensal
  ? `${moeda(r.comprasMensais)} de compras por mês nas notas ÷ ${moeda(faturamentoMensal)} de faturamento`
  : `${moeda(r.comprasMensais)} de compras por mês nas notas`;
export const origemFornecedores = (r: ResumoNotas) =>
  `${r.fornecedores.filter((f) => f.fornecedor.simples).length} de ${r.quantidadeFornecedores} fornecedores com CRT 1 (Simples Nacional) na NF-e`;
export const origemReduzidas = (r: ResumoNotas) => r.itensReduzidos.length
  ? `${r.itensReduzidos.length} produtos das notas com NCM de alíquota reduzida`
  : 'Nenhum NCM das notas tem alíquota reduzida';
export const origemVendas = (v: VendasEstimadas) => `Quantidade das notas × preço de venda cadastrado: ${moeda(v.receitaEstimada)} no período`;

export function DetalheCompras({ resumo, faturamentoMensal }: { resumo: ResumoNotas; faturamentoMensal?: number }) {
  return (
    <dl className="trib-origem-conta">
      <div><dt>Compras nas notas</dt><dd>{moeda(resumo.total)} em {resumo.meses} meses</dd></div>
      <div><dt>Média por mês</dt><dd>{moeda(resumo.comprasMensais)}</dd></div>
      <div><dt>Faturamento por mês</dt><dd>{faturamentoMensal ? moeda(faturamentoMensal) : 'A informar'} (cadastro da loja)</dd></div>
      <div><dt>Resultado</dt><dd>{resumo.comprasPercentual != null ? pct(resumo.comprasPercentual) : 'A calcular'} do faturamento</dd></div>
    </dl>
  );
}

export function DetalheFornecedores({ resumo }: { resumo: ResumoNotas }) {
  const regular = resumo.fornecedores.filter((f) => !f.fornecedor.simples).reduce((s, f) => s + f.percentual, 0);
  const simples = 100 - regular;
  return <>
    <div className="trib-barra-regime" role="img" aria-label={`Regime regular: ${pct(regular)} das compras. Simples Nacional: ${pct(simples)}.`}>
      {regular > 0 && <span style={{ width: `${regular}%`, background: 'var(--trib-s1)' }}/>}
      {simples > 0 && <span style={{ width: `${simples}%`, background: 'var(--trib-s2)' }}/>}
    </div>
    <ul className="trib-legenda">
      <li><span style={{ background: 'var(--trib-s1)' }}/>Regime regular: {pct(regular)}</li>
      <li><span style={{ background: 'var(--trib-s2)' }}/>Simples Nacional: {pct(simples)}</li>
    </ul>
    <div className="trib-rolagem">
      <table className="trib-tabela trib-tabela-compacta">
        <thead><tr><th scope="col">Fornecedor</th><th scope="col">Regime na NF-e</th><th scope="col" className="num">Notas</th><th scope="col" className="num">Compras</th><th scope="col" className="num">Participação</th></tr></thead>
        <tbody>
          {resumo.fornecedores.map((f) => (
            <tr key={f.fornecedor.id}>
              <th scope="row">{f.fornecedor.nome}</th>
              <td><span className="trib-tag" data-tipo={f.fornecedor.simples ? 'simples' : 'regular'}>{f.fornecedor.simples ? 'Simples (CRT 1)' : 'Regular (CRT 3)'}</span></td>
              <td className="num">{f.notas}</td>
              <td className="num">{moeda(f.valor)}</td>
              <td className="num">{pct(f.percentual)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </>;
}

function TabelaNcm({ itens, rotuloValor }: { itens: { produtoId: string; descricao: string; ncm: string; tipo: keyof typeof REDUCOES; valor: number }[]; rotuloValor: string }) {
  return (
    <div className="trib-rolagem">
      <table className="trib-tabela trib-tabela-compacta">
        <thead><tr><th scope="col">Produto</th><th scope="col">NCM</th><th scope="col">Enquadramento</th><th scope="col" className="num">{rotuloValor}</th></tr></thead>
        <tbody>
          {itens.map((i) => {
            const r = REDUCOES[i.tipo];
            return (
              <tr key={i.produtoId}>
                <th scope="row">{i.descricao}</th>
                <td className="trib-mono">{ncmBr(i.ncm)}</td>
                <td>{r.nome}: {r.reducao === 100 ? 'alíquota zero' : `${pct(r.reducao)} de redução`}{!r.conferido && <span className="trib-marca">a conferir</span>}</td>
                <td className="num">{moeda(i.valor)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function DetalheReduzidas({ resumo }: { resumo: ResumoNotas }) {
  return resumo.itensReduzidos.length
    ? <TabelaNcm itens={resumo.itensReduzidos} rotuloValor="Compras"/>
    : <p className="trib-dica">Todas as compras entram na tributação integral.</p>;
}

export function DetalheVendas({ vendas }: { vendas: VendasEstimadas }) {
  return vendas.itens.length
    ? <TabelaNcm itens={vendas.itens.map((i) => ({ ...i, valor: i.receita }))} rotuloValor="Receita estimada"/>
    : <p className="trib-dica">Nenhum produto vendido tem NCM com regra própria.</p>;
}

/** Faixa compacta do resultado: de onde vieram os dados. */
export function FaixaNotas({ resumo, linkNotas }: { resumo: ResumoNotas; linkNotas?: string }) {
  return (
    <div className="trib-faixa-notas">
      <span className="trib-painel-icone"><FileText size={18} aria-hidden="true"/></span>
      <div>
        <strong>Simulação feita com as notas fiscais da loja</strong>
        <ul>
          <li>{resumo.quantidadeNotas} NF-e de compra</li>
          <li>{resumo.quantidadeFornecedores} fornecedores</li>
          <li>{periodoNotas(resumo)}</li>
          <li>{moeda(resumo.comprasMensais)} de compras por mês</li>
          <li>{pct(resumo.fornecedores.filter((f) => f.fornecedor.simples).reduce((s, f) => s + f.percentual, 0))} de fornecedores do Simples</li>
        </ul>
      </div>
      {linkNotas && <a className="trib-link" href={linkNotas}>Ver as notas</a>}
    </div>
  );
}
