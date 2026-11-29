'use client';

import { useState, type FormEvent } from 'react';
import { useDemo } from '@/components/plataforma/demo';
import { Mensagem } from '@/components/plataforma/formulario';
import { simular } from '@/lib/demo/motor';
import { lerDecimal } from '@/lib/entrada';
import { moeda, moedaPrecisa, numero } from '@/lib/formatar';
import type { Analise, ResultadoSimulacao } from '@/lib/tipos-api';

type Opcao = { id: string; descricao: string; precoVenda: number | null };

const pct = (valor: number) => `${valor.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;

function Coluna({ titulo, analise }: { titulo: string; analise: Analise }) {
  return (
    <div className="app-sim-coluna">
      <h3>{titulo}</h3>
      <dl>
        <div><dt>Preço</dt><dd>{moeda(analise.preco)}</dd></div>
        <div><dt>Despesas variáveis</dt><dd>{moeda(analise.despesasVariaveis)}</dd></div>
        <div><dt>Contribuição por unidade</dt><dd className={analise.contribuicao < 0 ? 'app-negativo' : ''}>{moedaPrecisa(analise.contribuicao)}</dd></div>
        <div><dt>Margem de contribuição</dt><dd>{pct(analise.margemContribuicao)}</dd></div>
        <div><dt>Lucro por unidade</dt><dd className={analise.lucro < 0 ? 'app-negativo' : ''}>{moedaPrecisa(analise.lucro)}</dd></div>
        <div><dt>Margem líquida</dt><dd className={analise.margemLiquida < 0 ? 'app-negativo' : ''}>{pct(analise.margemLiquida)}</dd></div>
      </dl>
    </div>
  );
}

export function Simulador({ produtos, inicial }: { produtos: Opcao[]; inicial?: string }) {
  const { estado } = useDemo();
  const [produtoId, setProdutoId] = useState(inicial && produtos.some((p) => p.id === inicial) ? inicial : produtos[0]?.id ?? '');
  const [modo, setModo] = useState<'desconto' | 'preco'>('desconto');
  const [erro, setErro] = useState<string>();
  const [resultado, setResultado] = useState<ResultadoSimulacao>();
  const produto = produtos.find((item) => item.id === produtoId);
  const precoPadrao = produto?.precoVenda != null ? produto.precoVenda.toFixed(2).replace('.', ',') : '';

  function calcular(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    const precoAtual = lerDecimal(String(dados.get('precoAtual') ?? ''));
    const valor = lerDecimal(String(dados.get('valor') ?? ''), modo === 'desconto' ? 4 : 2);
    if (precoAtual === undefined) return setErro('Preço atual inválido: use um valor como 129,90.');
    if (valor == null) return setErro(modo === 'desconto' ? 'Informe o desconto, como 10.' : 'Informe o novo preço, como 99,90.');
    try {
      setResultado(simular(estado, produtoId, precoAtual, modo === 'desconto' ? { desconto: valor } : { precoNovo: valor }));
      setErro(undefined);
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível simular.');
    }
  }

  const sim = resultado?.simulacao;
  return (
    <section className="app-cartao app-simulador" aria-labelledby="simulador" id="simulador">
      <div>
        <h2 id="simulador">Simulador de preço e desconto</h2>
        <p>Veja o que acontece com a contribuição de cada venda e quanto a mais seria preciso vender para compensar.</p>
      </div>
      <form onSubmit={calcular} className="app-sim-form">
        <div className="app-campo">
          <label htmlFor="sim-produto">Produto</label>
          <select id="sim-produto" name="produtoId" value={produtoId} onChange={(evento) => { setProdutoId(evento.target.value); setResultado(undefined); }}>
            {produtos.map((item) => <option key={item.id} value={item.id}>{item.descricao}</option>)}
          </select>
        </div>
        <div className="app-campo app-campo-unidade">
          <label htmlFor="sim-atual">Preço atual</label>
          <div><span aria-hidden="true">R$</span><input key={produtoId} id="sim-atual" name="precoAtual" inputMode="decimal" defaultValue={precoPadrao} placeholder="0,00"/></div>
        </div>
        <fieldset className="app-sim-modo">
          <legend>Simular</legend>
          <label><input type="radio" name="modo" value="desconto" checked={modo === 'desconto'} onChange={() => setModo('desconto')}/> Desconto</label>
          <label><input type="radio" name="modo" value="preco" checked={modo === 'preco'} onChange={() => setModo('preco')}/> Novo preço</label>
        </fieldset>
        <div className="app-campo app-campo-unidade">
          <label htmlFor="sim-valor">{modo === 'desconto' ? 'Desconto' : 'Novo preço'}</label>
          <div>
            {modo === 'preco' && <span aria-hidden="true">R$</span>}
            <input key={modo} id="sim-valor" name="valor" inputMode="decimal" placeholder={modo === 'desconto' ? '10' : '0,00'}/>
            {modo === 'desconto' && <span aria-hidden="true">%</span>}
          </div>
        </div>
        <button type="submit" className="button button-primary">Simular</button>
      </form>

      {erro && <Mensagem tipo="erro">{erro}</Mensagem>}

      {sim && resultado && (
        <div className="app-sim-resultado" role="status">
          <p className="app-sim-destaque">
            {sim.volumeCompensatorio == null
              ? <>No novo preço, <strong>cada venda dá prejuízo antes das despesas fixas</strong>. Vender mais aumenta a perda.</>
              : sim.volumeCompensatorio > 1
                ? <>Para manter a mesma contribuição total, seria preciso vender <strong>{numero(Math.round(sim.volumeCompensatorio * 100) / 100)}×</strong> o volume atual (<strong>+{numero(Math.round((sim.volumeCompensatorio - 1) * 1000) / 10)}%</strong>).</>
                : <>O novo preço aumenta a contribuição por venda: o mesmo resultado sai com <strong>{numero(Math.round(sim.volumeCompensatorio * 1000) / 10)}%</strong> do volume atual.</>}
          </p>
          <div className="app-sim-colunas">
            <Coluna titulo="Hoje" analise={sim.atual}/>
            <Coluna titulo="Simulado" analise={sim.nova}/>
          </div>
          <p className="app-nota-rodape">Custo unitário da última compra: {moedaPrecisa(resultado.custoUnitario)}. Contribuição = preço − despesas variáveis − custo. Não considera mudança no giro do produto.</p>
        </div>
      )}
    </section>
  );
}
