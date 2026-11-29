'use client';

import { useState, type FormEvent } from 'react';
import { useDemo } from '@/components/plataforma/demo';
import { Mensagem } from '@/components/plataforma/formulario';
import { reforma } from '@/lib/demo/motor';
import { lerDecimal } from '@/lib/entrada';
import { moeda } from '@/lib/formatar';
import type { Cenario, ResultadoReformaProduto } from '@/lib/tipos-api';

type Opcao = { id: string; descricao: string; precoVenda: number | null };

const pct = (valor: number) => `${valor.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;

function ColunaCenario({ cenario, melhor }: { cenario: Cenario; melhor: boolean }) {
  return (
    <div className={`app-sim-coluna ${melhor ? 'app-sim-melhor' : ''}`}>
      <h3>{cenario.nome}{melhor && <span className="app-selo app-selo-ok">Maior contribuição</span>}</h3>
      <p className="app-campo-dica">{cenario.descricao}</p>
      <dl>
        <div><dt>Preço ao consumidor</dt><dd>{moeda(cenario.preco)}</dd></div>
        <div><dt>Tributos sobre a venda</dt><dd>{moeda(cenario.tributosSobreVenda)}</dd></div>
        <div><dt>Créditos das compras</dt><dd>− {moeda(cenario.creditos)}</dd></div>
        <div><dt>Tributo líquido</dt><dd>{moeda(cenario.tributoLiquido)}</dd></div>
        <div><dt>Outras despesas variáveis</dt><dd>{moeda(cenario.outrasDespesasVariaveis)}</dd></div>
        <div><dt>Custo de aquisição líquido</dt><dd>{moeda(cenario.custoEfetivo)}</dd></div>
        <div><dt>Contribuição por unidade</dt><dd className={cenario.contribuicao < 0 ? 'app-negativo' : ''}>{moeda(cenario.contribuicao)}</dd></div>
        <div><dt>Margem de contribuição</dt><dd>{pct(cenario.margemContribuicao)}</dd></div>
      </dl>
    </div>
  );
}

export function SimuladorReforma({ produtos }: { produtos: Opcao[] }) {
  const { estado } = useDemo();
  const [produtoId, setProdutoId] = useState(produtos[0]?.id ?? '');
  const [erro, setErro] = useState<string>();
  const [resultado, setResultado] = useState<ResultadoReformaProduto>();
  const produto = produtos.find((item) => item.id === produtoId);
  const precoPadrao = produto?.precoVenda != null ? produto.precoVenda.toFixed(2).replace('.', ',') : '';
  const cenarios = resultado?.resultado.cenarios ?? [];
  const maior = cenarios.length ? Math.max(...cenarios.map((cenario) => cenario.contribuicao)) : null;

  function comparar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const preco = lerDecimal(String(new FormData(evento.currentTarget).get('preco') ?? ''));
    if (preco === undefined) return setErro('Preço inválido: use um valor como 129,90.');
    try {
      setResultado(reforma(estado, produtoId, preco));
      setErro(undefined);
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível comparar.');
    }
  }

  return (
    <section className="app-cartao app-simulador" aria-labelledby="reforma">
      <div>
        <h2 id="reforma">Cenários da Reforma por produto</h2>
        <p>Compara a contribuição de uma venda hoje e com IBS/CBS, mantendo o preço ao consumidor e o custo bruto de compra. É uma estimativa com as hipóteses acima, não um cálculo oficial.</p>
      </div>
      <form onSubmit={comparar} className="app-sim-form app-sim-form-reforma">
        <div className="app-campo">
          <label htmlFor="reforma-produto">Produto</label>
          <select id="reforma-produto" name="produtoId" value={produtoId} onChange={(evento) => { setProdutoId(evento.target.value); setResultado(undefined); }}>
            {produtos.map((item) => <option key={item.id} value={item.id}>{item.descricao}</option>)}
          </select>
        </div>
        <div className="app-campo app-campo-unidade">
          <label htmlFor="reforma-preco">Preço de venda</label>
          <div><span aria-hidden="true">R$</span><input key={produtoId} id="reforma-preco" name="preco" inputMode="decimal" defaultValue={precoPadrao} placeholder="0,00"/></div>
        </div>
        <button type="submit" className="button button-primary">Comparar cenários</button>
      </form>

      {erro && <Mensagem tipo="erro">{erro}</Mensagem>}

      {resultado && (
        <div className="app-sim-resultado" role="status">
          <div className="app-sim-colunas">
            {cenarios.map((cenario) => <ColunaCenario key={cenario.chave} cenario={cenario} melhor={cenarios.length > 1 && cenario.contribuicao === maior}/>)}
          </div>
          <ul className="app-hipoteses">
            {resultado.resultado.hipoteses.map((hipotese) => <li key={hipotese}>{hipotese}</li>)}
          </ul>
        </div>
      )}
    </section>
  );
}
