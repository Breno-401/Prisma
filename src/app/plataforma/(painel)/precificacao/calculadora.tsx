'use client';

import { useMemo, useState } from 'react';
import { CircleAlert, FileText, RotateCcw, Store, TriangleAlert } from 'lucide-react';
import mockNotas from '@/lib/demo/mock-notas.json';
import { calcularPreco, type EntradaCalculadora } from '@/lib/calculadora/calculo';
import { classificarPreco } from '@/lib/calculadora/mercado';
import { prePreencher, type MockNotas } from '@/lib/calculadora/preenchimento';
import { REDUTORES, TRANSICAO, dasEfetivo, parametroDoAno, temCredito, type CodigoRedutor, type ModoIbsCbs, type Regime } from '@/lib/calculadora/tributos';
import { lerDecimal } from '@/lib/entrada';
import { data, documento, moeda } from '@/lib/formatar';

const AUTO = prePreencher(mockNotas as MockNotas);

const pct = (v: number, casas = 2) => `${v.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: casas })}%`;
const REGIMES: Record<Regime, string> = { MEI: 'MEI', SIMPLES: 'Simples Nacional', PRESUMIDO: 'Lucro Presumido', REAL: 'Lucro Real' };
const STATUS = { CONFIRMADO: { rotulo: 'Confirmado', tom: 'ok' }, PENDENTE_SENADO: { rotulo: 'Pendente do Senado', tom: 'atencao' }, ESTIMATIVA: { rotulo: 'Estimativa', tom: 'neutro' } } as const;

type Campos = {
  ano: number; regime: Regime; modo: ModoIbsCbs; redutor: CodigoRedutor; impostoSeletivo: string;
  perda: string; estimarCredito: boolean; despesasFixas: string;
  comissao: string; taxaCartao: string; embalagem: string; outros: string; lucro: string;
  tributosDentro: string | null;
};

const INICIAIS: Campos = {
  ano: 2027, regime: AUTO.loja.regime, modo: AUTO.loja.modo, redutor: AUTO.produto.redutor, impostoSeletivo: '0',
  perda: '2', estimarCredito: true, despesasFixas: '7500',
  comissao: '3', taxaCartao: '2,5', embalagem: '0', outros: '1', lucro: '10', tributosDentro: null,
};

const num = (texto: string, casas = 4) => lerDecimal(texto, casas) ?? 0;

function entrada(c: Campos, modo: ModoIbsCbs = c.modo): EntradaCalculadora {
  return {
    regime: c.regime, modo, ano: c.ano, rbt12: AUTO.loja.rbt12,
    custoCompra: AUTO.compra?.custoUnitario ?? 0, creditoNota: AUTO.compra?.creditoUnitario ?? 0, estimarCredito: c.estimarCredito,
    icmsSt: (AUTO.compra?.icmsSt ?? 0) > 0, redutor: c.redutor, impostoSeletivo: num(c.impostoSeletivo),
    perda: num(c.perda), despesasFixasMensais: num(c.despesasFixas, 2), faturamentoMensal: AUTO.loja.faturamentoMensal,
    comissao: num(c.comissao), taxaCartao: num(c.taxaCartao), embalagem: num(c.embalagem), outros: num(c.outros), lucro: num(c.lucro),
    tributosDentroAlterado: c.tributosDentro == null ? null : num(c.tributosDentro),
  };
}

function Auto() {
  return <span className="app-calc-auto" title="Preenchido a partir das notas fiscais">Automático</span>;
}

function CampoPercentual({ id, rotulo, valor, aoMudar, dica, sufixo = '%' }: { id: string; rotulo: string; valor: string; aoMudar: (v: string) => void; dica?: string; sufixo?: string }) {
  const invalido = lerDecimal(valor, 4) === undefined;
  return (
    <div className="app-campo app-campo-unidade">
      <label htmlFor={id}>{rotulo}</label>
      <div>
        {sufixo === 'R$' && <span aria-hidden="true">R$</span>}
        <input id={id} inputMode="decimal" value={valor} onChange={(e) => aoMudar(e.target.value)} aria-invalid={invalido} aria-describedby={dica ? `${id}-dica` : undefined}/>
        {sufixo === '%' && <span aria-hidden="true">%</span>}
      </div>
      {dica && <p id={`${id}-dica`} className="app-campo-dica">{dica}</p>}
    </div>
  );
}

export function Calculadora() {
  const [c, setC] = useState<Campos>(INICIAIS);
  const mudar = <K extends keyof Campos>(campo: K, valor: Campos[K]) => setC((atual) => ({ ...atual, [campo]: valor }));

  const resultado = useMemo(() => calcularPreco(entrada(c)), [c]);
  const parametro = parametroDoAno(c.ano);
  const simples = c.regime === 'SIMPLES';
  const hibridoDisponivel = simples && parametro.ibsCbsNoPreco;
  const comparacao = useMemo(() => hibridoDisponivel ? { dentro: calcularPreco(entrada(c, 'DENTRO_DAS')), fora: calcularPreco(entrada(c, 'REGIME_REGULAR')) } : null, [c, hibridoDisponivel]);
  const credito = temCredito({ regime: c.regime, modo: resultado.modoAplicado, ano: c.ano });
  const das = dasEfetivo(AUTO.loja.rbt12);
  const compra = AUTO.compra;
  const mercado = AUTO.mercado;
  const precoAtual = AUTO.vendas.precoAtual;
  const status = STATUS[parametro.status];

  // Lucro estimado mantendo o preço atual (mesmo custo, despesas e tributos do cenário).
  const lucroAtual = !resultado.bloqueado && precoAtual ? (() => {
    const base = precoAtual / (1 + resultado.aliquotaPorFora / 100);
    return (1 - (resultado.despesasFixas + resultado.despesasVariaveis + resultado.tributosDentro.total) / 100 - resultado.custoAjustado / base) * 100;
  })() : null;

  return (
    <div className="app-calc">
      <section className="app-calc-produto app-cartao" aria-label="Produto analisado">
        <span className="app-kpi-icone" aria-hidden="true"><Store size={18}/></span>
        <div>
          <strong>{AUTO.produto.descricao}</strong>
          <span>EAN {AUTO.produto.gtin} · NCM {AUTO.produto.ncm} · {REGIMES[AUTO.loja.regime]} · {AUTO.loja.municipio}/{AUTO.loja.uf} · CNPJ fictício {documento(AUTO.loja.cnpj)}</span>
        </div>
        <span className="app-selo">Notas fictícias (mock)</span>
      </section>

      <div className="app-calc-grade">
        <div className="app-calc-entradas">
          <section className="app-cartao app-calc-bloco" aria-labelledby="calc-cenario">
            <h2 id="calc-cenario">Cenário</h2>
            <div className="app-grade-campos">
              <div className="app-campo">
                <label htmlFor="calc-ano">Ano de referência</label>
                <select id="calc-ano" value={c.ano} onChange={(e) => mudar('ano', Number(e.target.value))}>
                  {TRANSICAO.map((p) => <option key={p.ano} value={p.ano}>{p.ano} · CBS {pct(p.cbs)} + IBS {pct(p.ibs)}</option>)}
                </select>
                <p className="app-campo-dica"><span className="app-calc-status" data-tom={status.tom}>{status.rotulo}</span> {parametro.observacao}</p>
              </div>
              <div className="app-campo">
                <label htmlFor="calc-regime">Regime tributário <Auto/></label>
                <select id="calc-regime" value={c.regime} onChange={(e) => mudar('regime', e.target.value as Regime)}>
                  {(Object.keys(REGIMES) as Regime[]).map((r) => <option key={r} value={r}>{REGIMES[r]}</option>)}
                </select>
                <p className="app-campo-dica">Vem do CNPJ e do CRT das notas. Troque só para comparar.</p>
              </div>
            </div>
            {simples && (
              <fieldset className="app-calc-modo">
                <legend>IBS e CBS no Simples</legend>
                <div className="app-int-segmentado app-calc-segmentado">
                  <label><input type="radio" name="modo" checked={c.modo === 'DENTRO_DAS'} onChange={() => mudar('modo', 'DENTRO_DAS')}/> Dentro do DAS</label>
                  <label><input type="radio" name="modo" checked={c.modo === 'REGIME_REGULAR'} onChange={() => mudar('modo', 'REGIME_REGULAR')} disabled={!parametro.ibsCbsNoPreco}/> Por fora (Simples híbrido)</label>
                </div>
                <p className="app-campo-dica">{parametro.ibsCbsNoPreco ? 'A escolha vale por semestre. Por fora, a loja cobra IBS/CBS no preço e aproveita o crédito das compras.' : 'O Simples híbrido começa em 2027.'}</p>
              </fieldset>
            )}
            <div className="app-grade-campos">
              <div className="app-campo">
                <label htmlFor="calc-redutor">Redução de CBS/IBS <Auto/></label>
                <select id="calc-redutor" value={c.redutor} onChange={(e) => mudar('redutor', e.target.value as CodigoRedutor)}>
                  {(Object.keys(REDUTORES) as CodigoRedutor[]).map((r) => <option key={r} value={r}>{REDUTORES[r].rotulo}</option>)}
                </select>
                <p className="app-campo-dica">Pela classificação tributária do NCM {AUTO.produto.ncm}.</p>
              </div>
              <CampoPercentual id="calc-is" rotulo="Imposto Seletivo" valor={c.impostoSeletivo} aoMudar={(v) => mudar('impostoSeletivo', v)} dica="Só bebidas, tabaco, açucarados e afins (por NCM)."/>
            </div>
          </section>

          <section className="app-cartao app-calc-bloco" aria-labelledby="calc-custo">
            <h2 id="calc-custo">Custo do produto <Auto/></h2>
            {compra ? (
              <dl className="app-calc-lista">
                <div><dt>Valor unitário na NF-e</dt><dd>{moeda(compra.valorUnitario)}</dd></div>
                <div><dt>Frete rateado</dt><dd>{moeda(compra.frete)}</dd></div>
                <div><dt>IPI</dt><dd>{moeda(compra.ipi)}</dd></div>
                <div><dt>ICMS-ST</dt><dd>{moeda(compra.icmsSt)}</dd></div>
                <div className="app-calc-total"><dt>Custo de aquisição</dt><dd>{moeda(compra.custoUnitario)}</dd></div>
                <div><dt>Crédito de CBS/IBS na compra</dt><dd>{credito ? `− ${moeda(resultado.credito)}` : 'Não se aplica'}</dd></div>
              </dl>
            ) : <p className="app-nota-rodape">Nenhuma nota de entrada deste produto.</p>}
            {compra && <p className="app-campo-dica">Última compra em {data(`${compra.data}T12:00:00`)}, {compra.quantidade} unidades, de fornecedor com CNPJ fictício.</p>}
            {credito && (
              <label className="app-checagem">
                <input type="checkbox" checked={c.estimarCredito} onChange={(e) => mudar('estimarCredito', e.target.checked)}/>
                Estimar o crédito (a nota de {compra ? compra.data.slice(0, 4) : 'entrada'} não destaca CBS/IBS; supõe fornecedor no regime regular)
              </label>
            )}
            <CampoPercentual id="calc-perda" rotulo="Perda estimada (confirme)" valor={c.perda} aoMudar={(v) => mudar('perda', v)} dica="Quebra, avaria e furto, sobre o custo. Entre 0% e 100%."/>
          </section>

          <section className="app-cartao app-calc-bloco" aria-labelledby="calc-despesas">
            <h2 id="calc-despesas">Despesas e lucro</h2>
            <div className="app-grade-campos">
              <CampoPercentual id="calc-fixas" rotulo="Despesas fixas por mês" sufixo="R$" valor={c.despesasFixas} aoMudar={(v) => mudar('despesasFixas', v)} dica={`Aluguel, salários, contas. Rateio: ${pct(resultado.despesasFixas)} do faturamento.`}/>
              <div className="app-campo">
                <span className="app-campo-titulo">Faturamento mensal <Auto/></span>
                <strong className="app-calc-valor-auto">{moeda(AUTO.loja.faturamentoMensal)}</strong>
                <p className="app-campo-dica">RBT12 de {moeda(AUTO.loja.rbt12)} ÷ 12, pelas notas de saída.</p>
              </div>
              <CampoPercentual id="calc-comissao" rotulo="Comissão" valor={c.comissao} aoMudar={(v) => mudar('comissao', v)}/>
              <CampoPercentual id="calc-cartao" rotulo="Taxa de cartão" valor={c.taxaCartao} aoMudar={(v) => mudar('taxaCartao', v)} dica={`Do contrato da maquininha. Vendas no período: ${AUTO.vendas.meios.map((m) => `${m.quantidade} ${m.meio.toLowerCase()}`).join(', ')}.`}/>
              <CampoPercentual id="calc-embalagem" rotulo="Embalagem" valor={c.embalagem} aoMudar={(v) => mudar('embalagem', v)}/>
              <CampoPercentual id="calc-outros" rotulo="Outros" valor={c.outros} aoMudar={(v) => mudar('outros', v)}/>
              <CampoPercentual id="calc-lucro" rotulo="Lucro desejado" valor={c.lucro} aoMudar={(v) => mudar('lucro', v)}/>
            </div>
          </section>

          <section className="app-cartao app-calc-bloco" aria-labelledby="calc-tributos">
            <h2 id="calc-tributos">Tributos por dentro</h2>
            <dl className="app-calc-lista">
              {resultado.tributosDentro.composicao.length === 0 && <div><dt>Nenhum tributo sobre o preço neste regime</dt><dd>0%</dd></div>}
              {resultado.tributosDentro.composicao.map((t) => <div key={t.rotulo}><dt>{t.rotulo}</dt><dd>{pct(t.percentual)}</dd></div>)}
              {simples && das != null && <div><dt>Faixa do Simples (Anexo I)</dt><dd>RBT12 {moeda(AUTO.loja.rbt12)}</dd></div>}
            </dl>
            <div className="app-calc-sobrescrever">
              <CampoPercentual id="calc-dentro" rotulo="Usar outro percentual" valor={c.tributosDentro ?? resultado.tributosDentro.sugerido.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} aoMudar={(v) => mudar('tributosDentro', v)}/>
              {resultado.tributosDentro.alterado
                ? <p className="app-calc-alterado"><span className="app-selo app-selo-alerta">Alterado por você</span> Sugerido: {pct(resultado.tributosDentro.sugerido)} <button type="button" className="app-link-acao" onClick={() => mudar('tributosDentro', null)}><RotateCcw size={14} aria-hidden="true"/>Usar sugerido</button></p>
                : <p className="app-campo-dica">Sugerido pelo regime, pelo RBT12 e pelo ano de referência.</p>}
            </div>
          </section>
        </div>

        <div className="app-calc-resultado">
          <section className="app-cartao app-calc-preco" aria-labelledby="calc-preco" aria-live="polite">
            <h2 id="calc-preco">Preço sugerido</h2>
            {resultado.bloqueado ? (
              <div className="app-alerta" data-tom="alerta" role="alert">
                <span className="app-alerta-icone" aria-hidden="true"><TriangleAlert size={18}/></span>
                <div className="app-alerta-texto"><strong>Simulação bloqueada</strong><div>{resultado.motivoBloqueio}</div></div>
              </div>
            ) : (
              <>
                <strong className="app-calc-hero">{moeda(resultado.precoFinal)}</strong>
                <p className="app-calc-sub">
                  {resultado.tributosPorFora > 0
                    ? <>Preço base {moeda(resultado.precoBase)} + CBS/IBS por fora {moeda(resultado.tributosPorFora)} ({pct(resultado.aliquotaPorFora)})</>
                    : <>CBS/IBS {resultado.modoAplicado === 'DENTRO_DAS' && simples ? 'dentro do DAS' : parametro.ibsCbsNoPreco ? 'sem cobrança por fora' : 'em teste, fora do preço'}</>}
                </p>
                <dl className="app-calc-lista app-calc-resumo">
                  <div><dt>Custo ajustado (com perda)</dt><dd>{moeda(resultado.custoAjustado)}</dd></div>
                  <div><dt>Markup divisor</dt><dd>{resultado.markupDivisor.toLocaleString('pt-BR', { maximumFractionDigits: 4 })}</dd></div>
                  <div><dt>Despesas fixas + variáveis</dt><dd>{pct(resultado.despesasFixas + resultado.despesasVariaveis)}</dd></div>
                  <div><dt>Tributos por dentro</dt><dd>{pct(resultado.tributosDentro.total)}</dd></div>
                  <div><dt>Lucro</dt><dd>{pct(resultado.lucro)} · {moeda((resultado.precoBase * resultado.lucro) / 100)}</dd></div>
                </dl>

                <figure className="app-calc-composicao">
                  <figcaption>Onde vai cada real do preço</figcaption>
                  <div className="app-calc-barra" role="img" aria-label={resultado.partes.map((p) => `${p.rotulo}: ${moeda(p.valor)}`).join('; ')}>
                    {resultado.partes.filter((p) => p.valor > 0.005).map((p) => <span key={p.chave} data-parte={p.chave} style={{ flexGrow: p.valor }} title={`${p.rotulo}: ${moeda(p.valor)} (${pct((p.valor / resultado.precoFinal) * 100, 1)})`}/>)}
                  </div>
                  <ul className="app-calc-legenda">
                    {resultado.partes.filter((p) => p.valor > 0.005).map((p) => <li key={p.chave}><i data-parte={p.chave} aria-hidden="true"/>{p.rotulo}<strong>{moeda(p.valor)}</strong><span>{pct((p.valor / resultado.precoFinal) * 100, 1)}</span></li>)}
                  </ul>
                </figure>
              </>
            )}
          </section>

          {!resultado.bloqueado && precoAtual != null && (
            <section className="app-cartao app-calc-bloco" aria-labelledby="calc-atual">
              <h2 id="calc-atual">Preço atual <Auto/></h2>
              <dl className="app-calc-lista">
                <div><dt>Última venda ({AUTO.vendas.ultimaVenda ? data(`${AUTO.vendas.ultimaVenda}T12:00:00`) : '—'})</dt><dd>{moeda(precoAtual)}</dd></div>
                <div><dt>Diferença para o sugerido</dt><dd>{precoAtual - resultado.precoFinal >= 0 ? '+' : '−'} {moeda(Math.abs(precoAtual - resultado.precoFinal))}</dd></div>
                <div><dt>Lucro estimado no preço atual</dt><dd className={lucroAtual != null && lucroAtual < 0 ? 'app-negativo' : ''}>{lucroAtual == null ? '—' : pct(lucroAtual, 1)}</dd></div>
                <div><dt>Vendidas nos últimos 30 dias</dt><dd>{AUTO.vendas.quantidade} un. · {moeda(AUTO.vendas.faturamento)}</dd></div>
              </dl>
            </section>
          )}

          <section className="app-cartao app-calc-bloco" aria-labelledby="calc-mercado">
            <h2 id="calc-mercado">Preço de mercado <Auto/></h2>
            {mercado.situacao === 'insuficiente' ? (
              <p className="app-nota-rodape"><CircleAlert size={15} aria-hidden="true"/> {mercado.motivo}</p>
            ) : (
              <>
                <div className="app-calc-faixa" aria-hidden="true">
                  {[{ rotulo: 'Atual', valor: precoAtual, chave: 'atual' }, { rotulo: 'Sugerido', valor: resultado.bloqueado ? null : resultado.precoFinal, chave: 'sugerido' }]
                    .filter((m) => m.valor != null)
                    .map((m) => {
                      const posicao = Math.min(100, Math.max(0, ((m.valor! - mercado.minimo) / (mercado.maximo - mercado.minimo)) * 100));
                      return <span key={m.chave} className="app-calc-marcador" data-chave={m.chave} style={{ left: `${posicao}%` }}><b>{m.rotulo}</b></span>;
                    })}
                  <span className="app-calc-mediana" style={{ left: `${((mercado.mediana - mercado.minimo) / (mercado.maximo - mercado.minimo)) * 100}%` }}/>
                </div>
                <dl className="app-calc-mercado-valores">
                  <div><dt>Mínimo</dt><dd>{moeda(mercado.minimo)}</dd></div>
                  <div><dt>Mediana</dt><dd>{moeda(mercado.mediana)}</dd></div>
                  <div><dt>Máximo</dt><dd>{moeda(mercado.maximo)}</dd></div>
                </dl>
                {!resultado.bloqueado && (() => {
                  const faixa = classificarPreco(resultado.precoFinal, mercado);
                  return <p className="app-calc-classe" data-faixa={faixa.faixa}><strong>Preço sugerido:</strong> {faixa.mensagem}</p>;
                })()}
                {precoAtual != null && <p className="app-campo-dica"><strong>Preço atual:</strong> {classificarPreco(precoAtual, mercado).mensagem}</p>}
                <p className="app-nota-rodape">{mercado.amostra} vendas de {mercado.emitentes} vendedores na Grande Vitória, de {data(`${mercado.periodo.de}T12:00:00`)} a {data(`${mercado.periodo.ate}T12:00:00`)}, pelo valor líquido de desconto.{mercado.outliers.length > 0 && ` ${mercado.outliers.length === 1 ? '1 valor fora da curva foi removido' : `${mercado.outliers.length} valores fora da curva foram removidos`}.`} Vendedores não são identificados.</p>
              </>
            )}
          </section>

          {comparacao && !comparacao.dentro.bloqueado && !comparacao.fora.bloqueado && (
            <section className="app-cartao app-calc-bloco" aria-labelledby="calc-cenarios">
              <h2 id="calc-cenarios">Simples: DAS cheio x híbrido em {c.ano}</h2>
              <table className="app-tabela app-calc-tabela">
                <thead><tr><th scope="col">Item</th><th scope="col" className="num">IBS/CBS no DAS</th><th scope="col" className="num">Híbrido</th></tr></thead>
                <tbody>
                  <tr><td>Crédito de CBS/IBS na compra</td><td className="num">{moeda(comparacao.dentro.credito)}</td><td className="num">{moeda(comparacao.fora.credito)}</td></tr>
                  <tr><td>Custo ajustado</td><td className="num">{moeda(comparacao.dentro.custoAjustado)}</td><td className="num">{moeda(comparacao.fora.custoAjustado)}</td></tr>
                  <tr><td>Tributos por dentro</td><td className="num">{pct(comparacao.dentro.tributosDentro.total)}</td><td className="num">{pct(comparacao.fora.tributosDentro.total)}</td></tr>
                  <tr><td>Preço base</td><td className="num">{moeda(comparacao.dentro.precoBase)}</td><td className="num">{moeda(comparacao.fora.precoBase)}</td></tr>
                  <tr><td>CBS/IBS por fora</td><td className="num">no DAS</td><td className="num">{moeda(comparacao.fora.tributosPorFora)}</td></tr>
                  <tr className="app-calc-total"><td>Preço final</td><td className="num">{moeda(comparacao.dentro.precoFinal)}</td><td className="num">{moeda(comparacao.fora.precoFinal)}</td></tr>
                </tbody>
              </table>
              <p className="app-campo-dica">
                {comparacao.fora.precoFinal < comparacao.dentro.precoFinal
                  ? `O híbrido permite um preço ${moeda(comparacao.dentro.precoFinal - comparacao.fora.precoFinal)} menor, com o mesmo lucro.`
                  : `O DAS cheio permite um preço ${moeda(comparacao.fora.precoFinal - comparacao.dentro.precoFinal)} menor, com o mesmo lucro.`}
                {' '}No híbrido, quem compra da loja aproveita o crédito; para consumidor final isso não muda nada.
              </p>
            </section>
          )}

          {resultado.avisos.length > 0 && (
            <ul className="app-calc-avisos" aria-label="Observações do cálculo">
              {resultado.avisos.map((a) => <li key={a}><FileText size={14} aria-hidden="true"/>{a}</li>)}
            </ul>
          )}
          <p className="app-nota-rodape">Tributos e alíquotas são valores de desenvolvimento (mock), não substituem o contador nem a legislação vigente.</p>
        </div>
      </div>
    </div>
  );
}
