import { test } from 'node:test';
import assert from 'node:assert/strict';
import { precoInicialDaSimulacao } from '../src/app/plataforma/(painel)/precificacao/interpretacao.ts';
import { referenciaDaMeta } from '../src/app/plataforma/(painel)/tributario/impacto-cenarios.ts';
import { analisar, precificacao, reforma } from '../src/lib/demo/motor.ts';
import { LOJA, FORNECEDORES, PRODUTOS, NOTAS, PARAMETROS_INICIAIS, TRIBUTARIOS_INICIAIS } from '../src/lib/demo/dados.ts';

const estado = { loja: LOJA, fornecedores: FORNECEDORES, produtos: PRODUTOS, notas: NOTAS, precos: {}, margens: {}, parametros: PARAMETROS_INICIAIS, tributarios: TRIBUTARIOS_INICIAIS };

test('a lower target reference never preselects a cut for a product already above its goal', () => {
  const cabo = precificacao(estado).produtos.find((p) => p.id === 'p-cabo');
  assert.equal(cabo.situacao, 'NA_META');
  assert.equal(cabo.precoVenda, 24.9);
  assert.equal(cabo.precoSugerido, 16.12);
  assert.equal(precoInicialDaSimulacao(cabo.precoVenda, cabo.precoSugerido), 24.9);
  for (const produto of precificacao(estado).produtos) {
    const inicial = precoInicialDaSimulacao(produto.precoVenda, produto.precoSugerido);
    if (produto.precoVenda > 0) assert.ok(inicial >= produto.precoVenda);
  }
  assert.equal(precoInicialDaSimulacao(null, cabo.precoSugerido), 16.12);
  assert.equal(precoInicialDaSimulacao(null, null), null);
});

test('tax scenarios have equivalent gross-tax/effective-cost and net-tax/gross-cost identities, credit counted once', () => {
  for (const elegibilidade of [0, 75, 100]) {
    const r = reforma({ ...estado, tributarios: { ...estado.tributarios, comprasComCreditoIntegral: elegibilidade } }, 'p-fone', 99.9);
    for (const c of r.resultado.cenarios) {
      const porCustoEconomico = c.preco - c.tributosSobreVenda - c.outrasDespesasVariaveis - c.custoEfetivo;
      const porTributoLiquido = c.preco - c.tributoLiquido - c.outrasDespesasVariaveis - r.custoBruto;
      assert.ok(Math.abs(c.contribuicao - porCustoEconomico) <= .02);
      assert.ok(Math.abs(c.contribuicao - porTributoLiquido) <= .02);
      assert.ok(Math.abs((r.custoBruto - c.custoEfetivo) - c.creditos) <= .02);
      if (c.creditos > 0) {
        const descontoDuplicado = c.preco - c.tributoLiquido - c.outrasDespesasVariaveis - c.custoEfetivo;
        assert.ok(Math.abs(descontoDuplicado - c.contribuicao - c.creditos) <= .02);
      }
    }
  }
});

test('both scenario reference prices reach the goal after fixed expenses without reusing purchase credit', () => {
  const r = reforma(estado, 'p-cabo', 24.9);
  for (const c of r.resultado.cenarios) {
    const referencia = referenciaDaMeta(c, estado.parametros, 15);
    assert.ok(referencia > 0);
    const parametrosCenario = { ...estado.parametros, impostosVenda: c.tributosSobreVenda / c.preco * 100 };
    const analise = analisar(c.custoEfetivo, referencia, parametrosCenario);
    assert.ok(Math.abs(analise.margemLiquida - 15) < .06);
    if (c.creditos > 0) {
      const custoComCreditoDuplicado = c.custoEfetivo - c.creditos;
      const resultadoIncorreto = analisar(custoComCreditoDuplicado, referencia, parametrosCenario);
      assert.ok(resultadoIncorreto.margemLiquida > analise.margemLiquida + 1);
    }
  }
  assert.equal(referenciaDaMeta({ ...r.resultado.cenarios[0], custoEfetivo: -1 }, estado.parametros, 15), null);
  assert.equal(referenciaDaMeta(r.resultado.cenarios[0], estado.parametros, 99), null);
});
