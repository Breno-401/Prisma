'use client';

import { useState, type FormEvent } from 'react';
import { useDemo } from '@/components/plataforma/demo';
import { Mensagem } from '@/components/plataforma/formulario';
import { lerDecimal } from '@/lib/entrada';
import { percentualFixo, percentualVariavel } from '@/lib/demo/motor';
import type { Parametros } from '@/lib/tipos-api';
import { formatarParametro as br } from './formatar-parametro';

const PERCENTUAIS = [
  ['impostosVenda', 'Impostos sobre a venda'],
  ['taxasPagamento', 'Taxas de pagamento'],
  ['comissoes', 'Comissões'],
  ['outrasVariaveis', 'Outras despesas variáveis'],
  ['margemDesejada', 'Margem desejada'],
] as const;

function Campo({ nome, rotulo, dica, valor, sufixo }: { nome: string; rotulo: string; dica?: string; valor: string; sufixo: string }) {
  return (
    <div className="app-campo app-campo-unidade">
      <label htmlFor={nome}>{rotulo}</label>
      <div>
        {sufixo === 'R$' && <span aria-hidden="true">R$</span>}
        <input id={nome} name={nome} inputMode="decimal" defaultValue={valor} placeholder="0" aria-describedby={dica ? `${nome}-dica` : undefined}/>
        {sufixo === '%' && <span aria-hidden="true">%</span>}
      </div>
      {dica && <p id={`${nome}-dica`} className="app-campo-dica">{dica}</p>}
    </div>
  );
}

export function FormularioParametros({ parametros }: { parametros: Parametros }) {
  const { definirParametros } = useDemo();
  const [estado, setEstado] = useState<{ erro?: string; salvo?: boolean }>({});
  const [previa, setPrevia] = useState<number | null>(null);

  function prever(formulario: HTMLFormElement) {
    setEstado({});
    const dados = new FormData(formulario);
    const rascunho = { ...parametros };
    for (const [campo] of PERCENTUAIS) {
      const valor = lerDecimal(String(dados.get(campo) ?? ''), 4);
      if (valor === undefined || !Number.isFinite(valor ?? 0)) return setPrevia(null);
      rascunho[campo] = valor ?? 0;
    }
    const fixas = lerDecimal(String(dados.get('despesasFixasMensais') ?? ''));
    const faturamento = lerDecimal(String(dados.get('faturamentoMensal') ?? ''));
    if (fixas === undefined || faturamento === undefined || !Number.isFinite(fixas ?? 0) || !Number.isFinite(faturamento ?? 0)) return setPrevia(null);
    rascunho.despesasFixasMensais = fixas ?? 0;
    rascunho.faturamentoMensal = faturamento;
    const total = percentualVariavel(rascunho) + percentualFixo(rascunho) + rascunho.margemDesejada;
    setPrevia(Number.isFinite(total) ? total : null);
  }

  function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    const novos = { ...parametros };
    for (const [campo, rotulo] of PERCENTUAIS) {
      const valor = lerDecimal(String(dados.get(campo) ?? ''), 4);
      if (valor === undefined || !Number.isFinite(valor ?? 0) || (valor ?? 0) >= 100) return setEstado({ erro: `${rotulo}: use um percentual entre 0 e 99,99.` });
      novos[campo] = valor ?? 0;
    }
    const fixas = lerDecimal(String(dados.get('despesasFixasMensais') ?? ''));
    const faturamento = lerDecimal(String(dados.get('faturamentoMensal') ?? ''));
    if (fixas === undefined || !Number.isFinite(fixas ?? 0)) return setEstado({ erro: 'Despesas fixas mensais: use um valor como 15.000,00.' });
    if (faturamento === undefined || !Number.isFinite(faturamento ?? 0)) return setEstado({ erro: 'Faturamento mensal: use um valor como 120.000,00.' });
    if ((fixas ?? 0) > 0 && !faturamento) return setEstado({ erro: 'Informe um faturamento maior que zero para distribuir os gastos mensais no preço.' });
    novos.despesasFixasMensais = fixas ?? 0;
    novos.faturamentoMensal = faturamento && faturamento > 0 ? faturamento : null;
    if (percentualVariavel(novos) + percentualFixo(novos) + novos.margemDesejada >= 100) return setEstado({ erro: 'Despesas, impostos e margem somam 100% ou mais. Reduza os percentuais ou confira o faturamento para calcular um preço válido.' });
    definirParametros(novos);
    setEstado({ salvo: true });
  }

  return (
    <form onSubmit={salvar} onChange={(evento) => prever(evento.currentTarget)} className="app-parametros app-int-parametros" aria-labelledby="parametros">
      <h3 id="parametros">Despesas e metas da loja</h3>
      {estado.erro && <Mensagem tipo="erro">{estado.erro}</Mensagem>}
      {estado.salvo && !estado.erro && <Mensagem tipo="aviso">Parâmetros aplicados. As referências de preço para a meta já foram recalculadas.</Mensagem>}

      <fieldset>
        <legend>Despesas variáveis, em % do preço de venda</legend>
        <div className="app-grade-campos">
          <Campo nome="impostosVenda" rotulo="Impostos sobre a venda" sufixo="%" valor={br(parametros.impostosVenda, 4)} dica="No Simples, a alíquota efetiva do DAS."/>
          <Campo nome="taxasPagamento" rotulo="Taxas de pagamento" sufixo="%" valor={br(parametros.taxasPagamento, 4)} dica="Cartão, Pix com tarifa, marketplace."/>
          <Campo nome="comissoes" rotulo="Comissões" sufixo="%" valor={br(parametros.comissoes, 4)}/>
          <Campo nome="outrasVariaveis" rotulo="Outras variáveis" sufixo="%" valor={br(parametros.outrasVariaveis, 4)} dica="Embalagem, frete de entrega etc."/>
        </div>
      </fieldset>

      <fieldset>
        <legend>Quanto sua loja gasta por mês?</legend>
        <div className="app-grade-campos">
          <Campo nome="despesasFixasMensais" rotulo="Gastos fixos por mês" sufixo="R$" valor={br(parametros.despesasFixasMensais)} dica="Aluguel, salários, contas e sistemas."/>
          <Campo nome="faturamentoMensal" rotulo="Quanto a loja vende por mês?" sufixo="R$" valor={br(parametros.faturamentoMensal)} dica="Esse faturamento distribui os gastos fixos entre as vendas."/>
        </div>
      </fieldset>

      <fieldset>
        <legend>Qual resultado deseja alcançar?</legend>
        <div className="app-grade-campos">
          <Campo nome="margemDesejada" rotulo="Margem desejada padrão" sufixo="%" valor={br(parametros.margemDesejada, 4)} dica="Resultado em % do preço, após as despesas configuradas. Cada produto pode ter sua própria meta."/>
        </div>
      </fieldset>

      {previa != null && <p className={`app-mensagem ${previa >= 100 ? 'app-mensagem-aviso' : ''}`} role="status">Prévia: despesas, impostos e margem padrão ocupam {previa.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}% do preço.{previa >= 100 ? ' A soma precisa ficar abaixo de 100% para haver uma referência de preço válida.' : ' Aplique os parâmetros para recalcular os produtos.'}</p>}
      <div className="app-acoes-form"><button type="submit" className="button button-primary">Aplicar parâmetros</button></div>
    </form>
  );
}
