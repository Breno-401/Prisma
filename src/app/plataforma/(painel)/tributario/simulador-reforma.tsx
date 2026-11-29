'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useDemo } from '@/components/plataforma/demo';
import { Mensagem } from '@/components/plataforma/formulario';
import { reforma } from '@/lib/demo/motor';
import { lerDecimal } from '@/lib/entrada';
import { moeda } from '@/lib/formatar';
import type { Cenario, ResultadoReformaProduto } from '@/lib/tipos-api';
import { referenciaDaMeta } from './impacto-cenarios';

type Opcao = { id: string; descricao: string; precoVenda: number | null };
const pct = (valor: number) => `${valor.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
const br = (valor: number | null | undefined) => valor == null ? '' : valor.toFixed(2).replace('.', ',');

function ColunaCenario({ cenario }: { cenario: Cenario }) {
  const hoje = cenario.chave === 'hoje';
  return <div className={`app-sim-coluna app-int-cenario ${hoje ? '' : 'app-int-cenario-hipotese'}`}>
    <h3>{hoje ? cenario.nome === 'Hoje' ? 'Cenário atual' : 'Simples Nacional tradicional' : cenario.chave === 'simples_por_fora' ? 'Simples Nacional híbrido' : cenario.nome}</h3>
    <p className="app-campo-dica">{hoje ? 'Tributos sobre a venda e créditos conforme as configurações atuais da demonstração.' : 'IBS e CBS no regime regular, fora do DAS. Alíquotas e aproveitamento são hipóteses.'}</p>
    <dl>
      <div><dt>Preço ao consumidor</dt><dd>{moeda(cenario.preco)}</dd></div>
      <div><dt>Tributos sobre a venda</dt><dd>{moeda(cenario.tributosSobreVenda)}</dd></div>
      <div><dt>Crédito potencial da compra</dt><dd>{moeda(cenario.creditos)}</dd></div>
      <div><dt>Tributo menos crédito (visão alternativa)</dt><dd>{moeda(cenario.tributoLiquido)}</dd></div>
      <div><dt>Outras despesas variáveis</dt><dd>{moeda(cenario.outrasDespesasVariaveis)}</dd></div>
      <div><dt>Custo econômico estimado</dt><dd>{moeda(cenario.custoEfetivo)}</dd></div>
      <div className="app-int-linha-resultado"><dt>Contribuição por unidade</dt><dd className={cenario.contribuicao < 0 ? 'app-negativo' : ''}>{moeda(cenario.contribuicao)}</dd></div>
      <div><dt>Margem de contribuição</dt><dd>{pct(cenario.margemContribuicao)}</dd></div>
    </dl>
  </div>;
}

export function SimuladorReforma({ produtos, inicial }: { produtos: Opcao[]; inicial?: string }) {
  const { estado } = useDemo();
  const [produtoId, setProdutoId] = useState(produtos.some((p) => p.id === inicial) ? inicial! : produtos.find((p) => p.precoVenda != null)?.id ?? produtos[0]?.id ?? '');
  const produto = produtos.find((p) => p.id === produtoId);
  const [precoTexto, setPrecoTexto] = useState<string | null>(null);
  const texto = precoTexto ?? br(produto?.precoVenda);
  const preco = lerDecimal(texto);
  let erro: string | undefined;
  let resultado: ResultadoReformaProduto | undefined;
  if (preco == null || !Number.isFinite(preco) || preco <= 0) erro = 'Informe um preço de venda maior que zero para comparar os cenários.';
  else {
    try {
      resultado = reforma(estado, produtoId, preco);
      if (!resultado.resultado.cenarios.every((c) => Object.values(c).every((v) => typeof v !== 'number' || Number.isFinite(v)))) {
        resultado = undefined;
        erro = 'Esse valor ultrapassa o limite da comparação. Use um preço menor.';
      }
    }
    catch (falha) { erro = falha instanceof Error ? falha.message : 'Não foi possível comparar.'; }
  }
  const cenarios = resultado?.resultado.cenarios ?? [];
  const diferenca = cenarios.length === 2 ? cenarios[1].contribuicao - cenarios[0].contribuicao : null;
  const diferencaCusto = cenarios.length === 2 ? cenarios[1].custoEfetivo - cenarios[0].custoEfetivo : null;
  const margem = estado.margens[produtoId] ?? estado.parametros.margemDesejada;
  const referencias = cenarios.map((cenario) => referenciaDaMeta(cenario, estado.parametros, margem));
  return <section className="app-cartao app-simulador app-int-tributario" aria-labelledby="reforma">
    <div><h2 id="reforma">O que muda no custo de uma venda?</h2><p>Compare o Simples tradicional com o híbrido usando o mesmo preço de venda e a mesma compra fictícia.</p></div>
    <form onSubmit={(e) => e.preventDefault()} className="app-sim-form app-sim-form-reforma">
      <div className="app-campo"><label htmlFor="reforma-produto">Produto para comparar</label><select id="reforma-produto" value={produtoId} onChange={(e) => { setProdutoId(e.target.value); setPrecoTexto(null); }}>{produtos.map((p) => <option key={p.id} value={p.id}>{p.descricao}</option>)}</select></div>
      <div className="app-campo app-campo-unidade"><label htmlFor="reforma-preco">Preço de venda para testar</label><div><span aria-hidden="true">R$</span><input id="reforma-preco" inputMode="decimal" value={texto} onChange={(e) => setPrecoTexto(e.target.value)} aria-describedby={erro ? 'reforma-erro' : 'reforma-feedback'} placeholder="0,00"/></div></div>
      <p className="app-int-apoio">Atualiza ao editar.<br/>Não altera o preço cadastrado.</p>
    </form>
    {erro && <div id="reforma-erro"><Mensagem tipo="erro">{erro}</Mensagem></div>}
    {resultado && <div className="app-sim-resultado">
      <div className="app-int-impacto">
        <div><h3>O que muda para este produto?</h3><p id="reforma-feedback" role="status">{diferenca != null && Math.abs(diferenca) >= 0.01 ? <>No cenário híbrido simulado, sua contribuição por unidade seria <strong>{moeda(Math.abs(diferenca))} {diferenca > 0 ? 'maior' : 'menor'}</strong>.</> : <>Nestas hipóteses, a contribuição por unidade seria equivalente.</>} {diferenca != null && diferenca < -0.01 ? 'Avalie a possibilidade de revisar o preço ou negociar o custo de aquisição.' : 'Esse resultado depende das hipóteses e do aproveitamento de créditos.'}</p></div>
        <dl className="app-int-impacto-dados">
          <div><dt>Impacto na contribuição por unidade</dt><dd className={diferenca != null && diferenca < 0 ? 'app-negativo' : ''}>{diferenca == null ? '—' : `${diferenca > 0 ? '+' : ''}${moeda(diferenca)}`}</dd><small>Híbrido em relação ao tradicional</small></div>
          <div><dt>Diferença de custo econômico</dt><dd>{diferencaCusto == null ? '—' : `${diferencaCusto > 0 ? '+' : ''}${moeda(diferencaCusto)}`}</dd><small>{diferencaCusto != null && diferencaCusto < 0 ? 'Menor custo após crédito potencial' : 'Mantendo a mesma compra bruta'}</small></div>
          <div><dt>Crédito potencial no híbrido</dt><dd>{cenarios[1] ? moeda(cenarios[1].creditos) : '—'}</dd><small>Já considerado no custo econômico; não confirmado</small></div>
        </dl>
      </div>
      <div className="app-int-cenarios-resumo">{cenarios.map((cenario, i) => <div key={cenario.chave}><h3>{i === 0 ? 'Simples tradicional' : 'Simples híbrido'}</h3><dl><div><dt>Custo econômico por unidade</dt><dd>{moeda(cenario.custoEfetivo)}</dd></div><div><dt>Contribuição por unidade</dt><dd className={cenario.contribuicao < 0 ? 'app-negativo' : ''}>{moeda(cenario.contribuicao)}</dd></div><div><dt>Preço de referência para a meta</dt><dd>{referencias[i] != null ? moeda(referencias[i]!) : 'Inviável nas hipóteses'}</dd></div></dl></div>)}</div>
      <p className="app-int-apoio">A referência considera a margem desejada de {pct(margem)} após os gastos fixos rateados. Ela mostra a consequência do cenário para o preço necessário à meta; não recomenda reduzir um preço atual que já atende à meta. A contribuição ainda precisa cobrir os gastos fixos.</p>
      <p className="app-int-compra">Custo bruto da última compra fictícia: <strong>{moeda(resultado.custoBruto)} por unidade</strong>. O valor é mantido nos dois cenários.</p>
      <div className="app-int-secao-topo"><p className="app-int-apoio">Créditos potenciais dependem de elegibilidade, documentação e confirmação fiscal. Esta comparação não recomenda mudança de regime.</p><Link className="app-link-acao" href={`/plataforma/precificacao?produto=${produtoId}`}>Avaliar o preço deste produto</Link></div>
      <details className="app-int-metodo"><summary>Como calculamos isso?</summary>
        <p className="app-nota-rodape">Mantemos o preço de venda e o custo bruto da compra. Contribuição = preço − tributos brutos sobre a venda − outras despesas variáveis − custo econômico. O custo econômico já é a compra bruta menos o crédito potencial: o crédito entra uma única vez.</p>
        <div className="app-sim-colunas">{cenarios.map((cenario) => <ColunaCenario key={cenario.chave} cenario={cenario}/>)}</div>
        <p className="app-nota-rodape">“Tributo menos crédito” é uma visão alternativa informativa. Não descontamos esse valor novamente junto com o custo econômico. Se usada essa visão, a base da compra seria o custo bruto. A referência de preço usa o motor de precificação existente com custo econômico, margem desejada e percentual efetivo dos tributos brutos sobre a venda, incluindo o DAS residual quando aplicável.</p>
        <p className="app-nota-rodape">As alíquotas são hipotéticas, não oficiais ou definitivas. Créditos não estão confirmados e esta simulação não recomenda mudança de regime.</p>
        <ul className="app-hipoteses">{resultado.resultado.hipoteses.map((h) => <li key={h}>{h}</li>)}</ul>
      </details>
    </div>}
  </section>;
}
