'use client';

import { useState, type FormEvent } from 'react';
import { useDemo } from '@/components/plataforma/demo';
import { Mensagem } from '@/components/plataforma/formulario';
import { lerDecimal } from '@/lib/entrada';
import type { Parametros } from '@/lib/tipos-api';

const br = (valor: number | null, casas = 2) =>
  valor == null ? '' : valor.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: casas });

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

  function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    const novos = { ...parametros };
    for (const [campo, rotulo] of PERCENTUAIS) {
      const valor = lerDecimal(String(dados.get(campo) ?? ''), 4);
      if (valor === undefined || (valor ?? 0) >= 100) return setEstado({ erro: `${rotulo}: use um percentual entre 0 e 99,99.` });
      novos[campo] = valor ?? 0;
    }
    const fixas = lerDecimal(String(dados.get('despesasFixasMensais') ?? ''));
    const faturamento = lerDecimal(String(dados.get('faturamentoMensal') ?? ''));
    if (fixas === undefined) return setEstado({ erro: 'Despesas fixas mensais: use um valor como 15.000,00.' });
    if (faturamento === undefined) return setEstado({ erro: 'Faturamento mensal: use um valor como 120.000,00.' });
    novos.despesasFixasMensais = fixas ?? 0;
    novos.faturamentoMensal = faturamento && faturamento > 0 ? faturamento : null;
    definirParametros(novos);
    setEstado({ salvo: true });
  }

  return (
    <form onSubmit={salvar} className="app-cartao app-parametros" aria-labelledby="parametros">
      <h2 id="parametros">Parâmetros da loja</h2>
      {estado.erro && <Mensagem tipo="erro">{estado.erro}</Mensagem>}
      {estado.salvo && !estado.erro && <Mensagem tipo="aviso">Parâmetros aplicados. Os preços sugeridos já foram recalculados.</Mensagem>}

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
        <legend>Despesas fixas, rateadas pelo faturamento</legend>
        <div className="app-grade-campos">
          <Campo nome="despesasFixasMensais" rotulo="Despesas fixas por mês" sufixo="R$" valor={br(parametros.despesasFixasMensais)} dica="Aluguel, salários, contas, sistemas."/>
          <Campo nome="faturamentoMensal" rotulo="Faturamento médio por mês" sufixo="R$" valor={br(parametros.faturamentoMensal)} dica="Usado para transformar as fixas em % do preço."/>
        </div>
      </fieldset>

      <fieldset>
        <legend>Lucro</legend>
        <div className="app-grade-campos">
          <Campo nome="margemDesejada" rotulo="Margem desejada padrão" sufixo="%" valor={br(parametros.margemDesejada, 4)} dica="Lucro em % do preço, depois de todas as despesas. Cada produto pode ter a sua."/>
        </div>
      </fieldset>

      <div className="app-acoes-form"><button type="submit" className="button button-primary">Aplicar parâmetros</button></div>
    </form>
  );
}
