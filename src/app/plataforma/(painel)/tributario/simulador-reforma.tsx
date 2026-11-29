'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useDemo } from '@/components/plataforma/demo';
import { Mensagem } from '@/components/plataforma/formulario';
import { reforma } from '@/lib/demo/motor';
import { lerDecimal } from '@/lib/entrada';
import { moeda } from '@/lib/formatar';
import type { Cenario, ResultadoReformaProduto } from '@/lib/tipos-api';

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
      <div><dt>Tributo líquido estimado</dt><dd>{moeda(cenario.tributoLiquido)}</dd></div>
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
  return <section className="app-cartao app-simulador app-int-tributario" aria-labelledby="reforma">
    <div><h2 id="reforma">O que muda no custo de uma venda?</h2><p>Compare o Simples tradicional com o híbrido usando o mesmo preço de venda e a mesma compra fictícia.</p></div>
    <form onSubmit={(e) => e.preventDefault()} className="app-sim-form app-sim-form-reforma">
      <div className="app-campo"><label htmlFor="reforma-produto">Produto para comparar</label><select id="reforma-produto" value={produtoId} onChange={(e) => { setProdutoId(e.target.value); setPrecoTexto(null); }}>{produtos.map((p) => <option key={p.id} value={p.id}>{p.descricao}</option>)}</select></div>
      <div className="app-campo app-campo-unidade"><label htmlFor="reforma-preco">Preço de venda para testar</label><div><span aria-hidden="true">R$</span><input id="reforma-preco" inputMode="decimal" value={texto} onChange={(e) => setPrecoTexto(e.target.value)} aria-describedby={erro ? 'reforma-erro' : 'reforma-feedback'} placeholder="0,00"/></div></div>
      <p className="app-int-apoio">Atualiza ao editar.<br/>Não altera o preço cadastrado.</p>
    </form>
    {erro && <div id="reforma-erro"><Mensagem tipo="erro">{erro}</Mensagem></div>}
    {resultado && <div className="app-sim-resultado">
      <p className="app-int-compra">Custo bruto da última compra fictícia: <strong>{moeda(resultado.custoBruto)} por unidade</strong>. O valor é mantido nos dois cenários.</p>
      <div className="app-sim-colunas">{cenarios.map((cenario) => <ColunaCenario key={cenario.chave} cenario={cenario}/>)}</div>
      <p id="reforma-feedback" className="app-sim-destaque" role="status">{diferenca != null && Math.abs(diferenca) >= 0.01 ? <>Nestas hipóteses, o cenário híbrido apresenta <strong>{moeda(Math.abs(diferenca))} {diferenca > 0 ? 'a mais' : 'a menos'} de contribuição por unidade</strong>.</> : <>Nestas hipóteses, a contribuição por unidade é equivalente.</>} A contribuição ainda precisa cobrir os gastos fixos da loja.</p>
      <div className="app-int-secao-topo"><p className="app-int-apoio">Créditos potenciais dependem de elegibilidade, documentação e confirmação fiscal. Esta comparação não recomenda mudança de regime.</p><Link className="app-link-acao" href={`/plataforma/precificacao?produto=${produtoId}`}>Avaliar o preço deste produto</Link></div>
      <details className="app-int-metodo"><summary>Como calculamos isso?</summary><p className="app-nota-rodape">Mantemos o preço de venda e o custo bruto da compra nos dois cenários. A contribuição é o preço menos os tributos, as outras despesas variáveis e o custo econômico estimado. Créditos são hipóteses, não valores confirmados; esta análise não recomenda mudança de regime.</p><ul className="app-hipoteses">{resultado.resultado.hipoteses.map((h) => <li key={h}>{h}</li>)}</ul></details>
    </div>}
  </section>;
}
