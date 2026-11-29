'use client';

import { useState, type FormEvent } from 'react';
import { useDemo } from '@/components/plataforma/demo';
import { Mensagem } from '@/components/plataforma/formulario';
import { lerDecimal } from '@/lib/entrada';
import { listarProdutos } from '@/lib/demo/motor';
import type { ParametrosTributarios } from '@/lib/tipos-api';

const br = (valor: number) => valor.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 4 });

const PERCENTUAIS = [
  ['aliquotaCreditoPisCofins', 'Crédito de PIS/COFINS'],
  ['aliquotaCbs', 'CBS'],
  ['aliquotaIbs', 'IBS'],
  ['comprasComCreditoIntegral', 'Compras com crédito integral'],
  ['aliquotaSimplesResidual', 'Parte do DAS que continua'],
] as const;

function Percentual({ nome, rotulo, dica, valor }: { nome: string; rotulo: string; dica?: string; valor: number }) {
  return (
    <div className="app-campo app-campo-unidade">
      <label htmlFor={nome}>{rotulo}</label>
      <div><input id={nome} name={nome} inputMode="decimal" defaultValue={br(valor)} aria-describedby={dica ? `${nome}-dica` : undefined}/><span aria-hidden="true">%</span></div>
      {dica && <p id={`${nome}-dica`} className="app-campo-dica">{dica}</p>}
    </div>
  );
}

export function FormularioTributario({ parametros, simples }: { parametros: ParametrosTributarios; simples: boolean }) {
  const { estado: demo, definirTributarios } = useDemo();
  const [estado, setEstado] = useState<{ erro?: string; salvo?: boolean }>({});

  function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    const novos: ParametrosTributarios = { ...parametros, creditaIcms: dados.get('creditaIcms') === 'on' };
    for (const [campo, rotulo] of PERCENTUAIS) {
      if (!dados.has(campo)) continue;
      const valor = lerDecimal(String(dados.get(campo) ?? ''), 4);
      const limite = campo === 'comprasComCreditoIntegral' ? 100 : 99.9999;
      if (valor === undefined || !Number.isFinite(valor ?? 0) || (valor ?? 0) > limite) return setEstado({ erro: `${rotulo}: use um percentual entre 0 e ${campo === 'comprasComCreditoIntegral' ? '100' : '99,99'}.` });
      novos[campo] = valor ?? 0;
    }
    if (listarProdutos({ ...demo, tributarios: novos }).some((p) => p.ultimoCustoLiquidoUnitario != null && p.ultimoCustoLiquidoUnitario < 0)) return setEstado({ erro: 'Os créditos configurados ultrapassam o custo de uma compra. Reduza as hipóteses de crédito para manter o custo econômico válido.' });
    definirTributarios(novos);
    setEstado({ salvo: true });
  }

  return (
    <form onSubmit={salvar} onChange={() => setEstado({})} className="app-parametros app-int-parametros" aria-labelledby="hipoteses">
      <h3 id="hipoteses">Créditos e hipóteses da simulação</h3>
      <Mensagem tipo="aviso">Alíquotas demonstrativas, não oficiais ou definitivas. O aproveitamento de crédito depende de elegibilidade e validação fiscal; nenhum crédito é confirmado aqui.</Mensagem>
      {estado.erro && <Mensagem tipo="erro">{estado.erro}</Mensagem>}
      {estado.salvo && !estado.erro && <Mensagem tipo="aviso">Hipóteses aplicadas. Custos econômicos e referências de preço para a meta foram recalculados.</Mensagem>}

      <fieldset>
        <legend>Hipótese de créditos no cenário atual</legend>
        <div className="app-grade-campos">
          <div className="app-campo">
            <span className="app-campo-titulo">ICMS das compras</span>
            <label className="app-checagem"><input type="checkbox" name="creditaIcms" defaultChecked={parametros.creditaIcms}/> Simular aproveitamento do ICMS destacado</label>
            <p className="app-campo-dica">É uma hipótese de cálculo. Confirme o direito ao crédito e a compatibilidade com o regime da loja.</p>
          </div>
          <Percentual nome="aliquotaCreditoPisCofins" rotulo="Crédito de PIS/COFINS" valor={parametros.aliquotaCreditoPisCofins} dica="9,25% no Lucro Real não cumulativo; 0 no Simples e no Presumido."/>
        </div>
      </fieldset>

      <fieldset>
        <legend>Reforma Tributária: hipóteses para IBS e CBS</legend>
        <div className="app-grade-campos">
          <Percentual nome="aliquotaCbs" rotulo="CBS" valor={parametros.aliquotaCbs} dica="Alíquota federal de referência (hipótese)."/>
          <Percentual nome="aliquotaIbs" rotulo="IBS" valor={parametros.aliquotaIbs} dica="Estado + município (hipótese)."/>
          <Percentual nome="comprasComCreditoIntegral" rotulo="Compras com crédito integral" valor={parametros.comprasComCreditoIntegral} dica="Parte das compras de fornecedores fora do Simples tradicional."/>
          {simples && <Percentual nome="aliquotaSimplesResidual" rotulo="Parte do DAS que continua" valor={parametros.aliquotaSimplesResidual} dica="No Simples com IBS/CBS por fora: o DAS sem IBS/CBS, em % do preço."/>}
        </div>
      </fieldset>

      <div className="app-acoes-form"><button type="submit" className="button button-primary">Aplicar hipóteses</button></div>
    </form>
  );
}
