'use client';

import { useState } from 'react';
import { useDemo } from '@/components/plataforma/demo';
import { Mensagem } from '@/components/plataforma/formulario';
import { precificacao, simular } from '@/lib/demo/motor';
import { lerDecimal } from '@/lib/entrada';
import { moeda, numero } from '@/lib/formatar';
import type { Analise, ResultadoSimulacao } from '@/lib/tipos-api';
import { precoInicialDaSimulacao } from './interpretacao';

type Opcao = { id: string; descricao: string; precoVenda: number | null };
const pct = (valor: number) => `${valor.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
const br = (valor: number | null | undefined) => valor == null ? '' : valor.toFixed(2).replace('.', ',');

function Coluna({ titulo, analise }: { titulo: string; analise: Analise }) {
  return <div className="app-sim-coluna"><h3>{titulo}</h3><dl>
    <div><dt>Preço</dt><dd>{moeda(analise.preco)}</dd></div>
    <div><dt>Despesas variáveis</dt><dd>{moeda(analise.despesasVariaveis)}</dd></div>
    <div><dt>Contribuição por unidade</dt><dd className={analise.contribuicao < 0 ? 'app-negativo' : ''}>{moeda(analise.contribuicao)}</dd></div>
    <div><dt>Margem de contribuição</dt><dd>{pct(analise.margemContribuicao)}</dd></div>
    <div><dt>Resultado após despesas fixas</dt><dd className={analise.lucro < 0 ? 'app-negativo' : ''}>{moeda(analise.lucro)}</dd></div>
    <div><dt>Margem estimada após despesas</dt><dd className={analise.margemLiquida < 0 ? 'app-negativo' : ''}>{pct(analise.margemLiquida)}</dd></div>
  </dl></div>;
}

export function Simulador({ produtos, inicial, onSelecionar }: { produtos: Opcao[]; inicial?: string; onSelecionar?: (id: string) => void }) {
  const { estado } = useDemo();
  const [produtoId, setProdutoId] = useState(inicial && produtos.some((p) => p.id === inicial) ? inicial : produtos[0]?.id ?? '');
  const produto = produtos.find((p) => p.id === produtoId);
  const diagnostico = precificacao(estado).produtos.find((p) => p.id === produtoId);
  const sugerido = diagnostico?.precoSugerido;
  const [modo, setModo] = useState<'desconto' | 'preco'>('preco');
  const [precoTexto, setPrecoTexto] = useState(br(produto?.precoVenda));
  const [valorTexto, setValorTexto] = useState<string | null>(null);
  const precoAtual = lerDecimal(precoTexto);
  const texto = valorTexto ?? (modo === 'desconto' ? '10' : br(precoInicialDaSimulacao(precoAtual, sugerido)));
  const valor = lerDecimal(texto, modo === 'desconto' ? 4 : 2);
  let erro: string | undefined;
  let resultado: ResultadoSimulacao | undefined;
  if (precoAtual == null || !Number.isFinite(precoAtual) || precoAtual <= 0) erro = 'Informe um preço atual maior que zero, como 129,90.';
  else if (valor == null || !Number.isFinite(valor) || (modo === 'preco' && valor <= 0) || (modo === 'desconto' && valor >= 100)) erro = modo === 'desconto' ? 'Use um desconto de 0 até menos de 100%.' : 'Informe um novo preço maior que zero, como 99,90.';
  else {
    try {
      resultado = simular(estado, produtoId, precoAtual, modo === 'desconto' ? { desconto: valor } : { precoNovo: valor });
      if (![...Object.values(resultado.simulacao.atual), ...Object.values(resultado.simulacao.nova), resultado.simulacao.volumeCompensatorio ?? 0].every(Number.isFinite)) {
        resultado = undefined;
        erro = 'Esse valor ultrapassa o limite da simulação. Use um preço menor.';
      }
    }
    catch (falha) { erro = falha instanceof Error ? falha.message : 'Não foi possível simular.'; }
  }
  const sim = resultado?.simulacao;
  return <section className="app-cartao app-simulador app-int-simulador" aria-labelledby="simulador-titulo" id="simulador">
    <div><h2 id="simulador-titulo">Teste um preço antes de decidir</h2><p>Altere o preço ou o desconto e acompanhe o resultado na hora. Sua simulação não altera o preço cadastrado.</p></div>
    <div className="app-int-referencia"><div><span>Preço de referência para a meta</span><strong>{sugerido != null ? moeda(sugerido) : 'Indisponível'}</strong></div><p>{diagnostico?.situacao === 'NA_META' ? 'Seu preço atual já atende à meta. A simulação começa no preço atual; uma referência menor não indica que você deve reduzir o preço.' : 'Essa é a referência para atingir a margem desejada com os custos e despesas configurados. Teste sua decisão e confira quanto sobra por venda.'}</p></div>
    <form onSubmit={(e) => e.preventDefault()} className="app-sim-form">
      <div className="app-campo"><label htmlFor="sim-produto">Produto</label><select id="sim-produto" value={produtoId} onChange={(e) => { const id = e.target.value; setProdutoId(id); setPrecoTexto(br(produtos.find((p) => p.id === id)?.precoVenda)); setValorTexto(null); onSelecionar?.(id); }}>{produtos.map((p) => <option key={p.id} value={p.id}>{p.descricao}</option>)}</select></div>
      <div className="app-campo app-campo-unidade"><label htmlFor="sim-atual">Preço atual para comparação</label><div><span aria-hidden="true">R$</span><input id="sim-atual" inputMode="decimal" value={precoTexto} onChange={(e) => setPrecoTexto(e.target.value)} aria-describedby={erro ? 'sim-erro' : undefined} placeholder="0,00"/></div></div>
      <fieldset className="app-sim-modo app-int-segmentado"><legend>O que deseja testar?</legend><label><input type="radio" name="modo" checked={modo === 'preco'} onChange={() => { setModo('preco'); setValorTexto(null); }}/> Novo preço</label><label><input type="radio" name="modo" checked={modo === 'desconto'} onChange={() => { setModo('desconto'); setValorTexto(null); }}/> Desconto</label></fieldset>
      <div className="app-campo app-campo-unidade"><label htmlFor="sim-valor">{modo === 'desconto' ? 'Desconto para testar' : 'Preço para testar'}</label><div>{modo === 'preco' && <span aria-hidden="true">R$</span>}<input id="sim-valor" inputMode="decimal" value={texto} onChange={(e) => setValorTexto(e.target.value)} aria-describedby={erro ? 'sim-erro' : 'sim-feedback'}/>{modo === 'desconto' && <span aria-hidden="true">%</span>}</div></div>
    </form>
    {erro && <div id="sim-erro"><Mensagem tipo="erro">{erro}</Mensagem></div>}
    {sim && resultado && <div className="app-sim-resultado">
      <div className="app-int-consequencias"><h3>O que acontece com cada venda?</h3><p>Ao preço testado, a contribuição é <strong>{moeda(sim.nova.contribuicao)}</strong> por unidade para cobrir os gastos fixos. Após o rateio desses gastos, o resultado estimado é <strong className={sim.nova.lucro < 0 ? 'app-negativo' : ''}>{moeda(sim.nova.lucro)}</strong>. A margem após despesas passa de <strong>{pct(sim.atual.margemLiquida)}</strong> para <strong>{pct(sim.nova.margemLiquida)}</strong>.</p>{sim.nova.lucro < 0 && sim.nova.contribuicao > 0 && <p className="app-negativo">A venda contribui para os gastos fixos, mas ainda não cobre o rateio configurado. Avalie o preço ou os custos antes de conceder descontos.</p>}</div>
      <p className="app-sim-destaque" id="sim-feedback" role="status">{sim.nova.contribuicao <= 0 ? <>No preço testado, <strong>a venda não cobre o custo e as despesas variáveis</strong>. Vender mais não compensa a perda por unidade.</> : sim.atual.contribuicao <= 0 ? <>O preço testado passa a gerar <strong>{moeda(sim.nova.contribuicao)} de contribuição por unidade</strong>. A comparação de volume não se aplica porque o preço atual não gera contribuição positiva.</> : sim.volumeCompensatorio != null && sim.volumeCompensatorio > 1 ? <>Para manter a contribuição total, seria preciso vender <strong>{numero(Math.round(sim.volumeCompensatorio * 100) / 100)}×</strong> o volume atual (<strong>+{numero(Math.round((sim.volumeCompensatorio - 1) * 1000) / 10)}%</strong>).</> : <>Com o preço testado, a mesma contribuição total requer <strong>{numero(Math.round((sim.volumeCompensatorio ?? 1) * 1000) / 10)}%</strong> do volume atual.</>}</p>
      <div className="app-sim-colunas"><Coluna titulo="Preço atual" analise={sim.atual}/><Coluna titulo="Preço testado" analise={sim.nova}/></div>
      <p className="app-nota-rodape">Custo econômico unitário: {moeda(resultado.custoUnitario)}. Contribuição = preço − despesas variáveis − custo. O resultado também desconta despesas fixas rateadas; não estima mudanças no giro.</p>
    </div>}
  </section>;
}
