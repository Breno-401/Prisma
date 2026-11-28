'use client';

import { useState, type FormEvent } from 'react';
import { useDemo } from '@/components/plataforma/demo';
import { Mensagem } from '@/components/plataforma/formulario';
import { lerDecimal } from '@/lib/entrada';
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
  const { definirTributarios } = useDemo();
  const [estado, setEstado] = useState<{ erro?: string; salvo?: boolean }>({});

  function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    const novos: ParametrosTributarios = { ...parametros, creditaIcms: dados.get('creditaIcms') === 'on' };
    for (const [campo, rotulo] of PERCENTUAIS) {
      if (!dados.has(campo)) continue;
      const valor = lerDecimal(String(dados.get(campo) ?? ''), 4);
      const limite = campo === 'comprasComCreditoIntegral' ? 100 : 99.9999;
      if (valor === undefined || (valor ?? 0) > limite) return setEstado({ erro: `${rotulo}: use um percentual entre 0 e ${campo === 'comprasComCreditoIntegral' ? '100' : '99,99'}.` });
      novos[campo] = valor ?? 0;
    }
    definirTributarios(novos);
    setEstado({ salvo: true });
  }

  return (
    <form onSubmit={salvar} className="app-cartao app-parametros" aria-labelledby="hipoteses">
      <h2 id="hipoteses">Créditos e hipóteses</h2>
      {!parametros.personalizados && <Mensagem tipo="aviso">Valores sugeridos para o regime da loja. Na loja real, confira com o contador.</Mensagem>}
      {estado.erro && <Mensagem tipo="erro">{estado.erro}</Mensagem>}
      {estado.salvo && !estado.erro && <Mensagem tipo="aviso">Hipóteses aplicadas. Custos líquidos e preços sugeridos foram recalculados.</Mensagem>}

      <fieldset>
        <legend>Hoje: o que a loja recupera das compras</legend>
        <div className="app-grade-campos">
          <div className="app-campo">
            <span className="app-campo-titulo">ICMS das compras</span>
            <label className="app-checagem"><input type="checkbox" name="creditaIcms" defaultChecked={parametros.creditaIcms}/> A loja credita o ICMS destacado na nota</label>
            <p className="app-campo-dica">Comum no Lucro Presumido e no Real; o Simples não credita.</p>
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
