import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  aliquotaEfetiva, aliquotasDoAno, creditoCompras, dasAnual, debitoCbsIbs, faixaDoAnexo, prazoNaData, repartirDas,
  simular, simularAno, tetoMei,
} from '../src/tributacao/calculo.ts';
import { CREDITO_FORNECEDOR_SIMPLES_PADRAO } from '../src/tributacao/parametros.ts';

const centavos = (v) => Math.round(v * 100) / 100;

/** Caso de referência da seção 8. */
const referencia = () => ({
  porte: 'ME',
  atividades: [{ anexo: 'I', faturamentoMensal: 56_515.10 }],
  folhaMensal: 5_000,
  comprasPercentual: 30,
  comprasFornecedorSimples: 0,
  creditoFornecedorSimples: CREDITO_FORNECEDOR_SIMPLES_PADRAO,
  comprasReduzidas: [{ tipo: 'HORTICOLAS', percentual: 100 }],
  vendasEmpresas: 10,
  vendasReduzidas: [],
  tratamentoPreco: 'REPASSAR',
});

test('caso de referência: RBT12, faixa e alíquota efetiva sem arredondar', () => {
  const r = simular(referencia());
  assert.equal(centavos(r.rbt12), 678_181.20);
  assert.equal(r.atividades[0].faixa, 3);
  assert.ok(Math.abs(r.atividades[0].aliquotaEfetiva - 7.456298) < 1e-6, String(r.atividades[0].aliquotaEfetiva));
});

test('caso de referência: DAS, CBS no DAS, DAS residual, débito e crédito de 2027', () => {
  const a = simular(referencia()).anos[0];
  assert.equal(a.ano, 2027);
  assert.equal(centavos(a.tradicional.das), 50_567.21);
  assert.equal(centavos(a.tradicional.cbsDentro), 7_837.92);
  assert.equal(centavos(a.hibrido.dasResidual), 42_729.30);
  assert.equal(centavos(a.hibrido.cbs.debito), 75_956.29);
  assert.equal(a.hibrido.cbs.credito, 0);
  // arredondar a alíquota para 7,46% daria R$ 50.592,32: não pode acontecer
  assert.notEqual(centavos(a.tradicional.das), 50_592.32);
});

test('caso de referência: alertas de coerência e de porte', () => {
  const textos = simular(referencia()).alertas.map((x) => x.texto).join(' | ');
  assert.match(textos, /100% das compras são hortícolas, frutas e ovos, mas que nenhuma venda tem regra própria/);
  assert.match(textos, /alíquota zero/);
  assert.match(textos, /limite da ME/);
  assert.ok(!textos.includes('—'));
});

test('alíquotas de 2027: CBS 11,2% e IBS 0,1%; transição até 2033', () => {
  const a27 = aliquotasDoAno(2027);
  assert.ok(Math.abs(a27.cbs - 11.2) < 1e-9);
  assert.equal(a27.ibs, 0.1);
  assert.equal(a27.fracaoIcmsIss, 1);
  assert.ok(Math.abs(aliquotasDoAno(2028).cbs - 11.2) < 1e-9);
  assert.ok(Math.abs(aliquotasDoAno(2029).ibs - 1.87) < 1e-9);
  assert.equal(aliquotasDoAno(2029).fracaoIcmsIss, 0.9);
  assert.equal(aliquotasDoAno(2033).ibs, 18.7);
  assert.equal(aliquotasDoAno(2033).fracaoIcmsIss, 0);
});

test('base "manter o preço final": receita / 1,113 em 2027', () => {
  const receita = 100_000;
  const d = debitoCbsIbs(receita, [], aliquotasDoAno(2027), 'MANTER');
  const base = receita / 1.113;
  assert.ok(Math.abs(d.cbs - base * 0.112) < 1e-6);
  assert.ok(Math.abs(d.ibs - base * 0.001) < 1e-6);
  const repassar = debitoCbsIbs(receita, [], aliquotasDoAno(2027), 'REPASSAR');
  assert.ok(Math.abs(repassar.cbs - 11_200) < 1e-6);
});

test('fornecedor do Simples tradicional gera só o crédito limitado', () => {
  const al = aliquotasDoAno(2027);
  const regular = creditoCompras(10_000, [], 0, CREDITO_FORNECEDOR_SIMPLES_PADRAO, al, 'REPASSAR');
  const simples = creditoCompras(10_000, [], 100, CREDITO_FORNECEDOR_SIMPLES_PADRAO, al, 'REPASSAR');
  assert.ok(Math.abs(regular.cbs - 1_120) < 1e-6);
  assert.ok(Math.abs(simples.cbs - 116.25) < 1e-6); // 7,5% × 15,5% = 1,1625%
  assert.equal(simples.ibs, 0);
  const metade = creditoCompras(10_000, [], 50, CREDITO_FORNECEDOR_SIMPLES_PADRAO, al, 'REPASSAR');
  assert.ok(Math.abs(metade.cbs - (560 + 58.125)) < 1e-6);
});

test('saldo credor: crédito acima do débito não vira valor negativo', () => {
  const e = {
    ...referencia(),
    comprasPercentual: 90,
    comprasReduzidas: [],
    vendasReduzidas: [{ tipo: 'CESTA_BASICA', percentual: 80 }],
  };
  const a = simularAno(e, 2027);
  assert.ok(a.hibrido.cbs.credito > a.hibrido.cbs.debito);
  assert.equal(a.hibrido.cbs.aPagar, 0);
  assert.ok(Math.abs(a.hibrido.cbs.saldoCredor - (a.hibrido.cbs.credito - a.hibrido.cbs.debito)) < 1e-9);
  assert.equal(a.hibrido.total, a.hibrido.dasResidual + a.hibrido.ibs.aPagar);
});

test('Anexo I: faixas nos limites exatos', () => {
  const casos = [
    [180_000, 1, 4], [180_000.01, 2, null], [360_000, 2, (360_000 * 0.073 - 5_940) / 360_000 * 100],
    [360_000.01, 3, null], [720_000, 3, (720_000 * 0.095 - 13_860) / 720_000 * 100], [720_000.01, 4, null],
    [1_800_000, 4, (1_800_000 * 0.107 - 22_500) / 1_800_000 * 100], [1_800_000.01, 5, null],
    [3_600_000, 5, (3_600_000 * 0.143 - 87_300) / 3_600_000 * 100], [3_600_000.01, 6, null],
    [4_800_000, 6, (4_800_000 * 0.19 - 378_000) / 4_800_000 * 100],
  ];
  for (const [rbt12, faixa, efetiva] of casos) {
    assert.equal(faixaDoAnexo('I', rbt12).numero, faixa, `RBT12 ${rbt12}`);
    if (efetiva != null) assert.ok(Math.abs(aliquotaEfetiva('I', rbt12) - efetiva) < 1e-9, `RBT12 ${rbt12}`);
  }
  // continuidade: no limite, a fórmula das duas faixas vizinhas quase coincide
  assert.ok(Math.abs(aliquotaEfetiva('I', 180_000) - aliquotaEfetiva('I', 180_000.01)) < 0.001);
});

test('RBT12 zero: nada a pagar e nenhum NaN', () => {
  const r = simular({ ...referencia(), atividades: [{ anexo: 'I', faturamentoMensal: 0 }] });
  assert.equal(r.rbt12, 0);
  assert.equal(aliquotaEfetiva('I', 0), 4);
  assert.equal(dasAnual({ anexo: 'I', faturamentoMensal: 0 }, 0), 0);
  for (const a of r.anos) {
    assert.equal(a.tradicional.total, 0);
    assert.equal(a.hibrido.total, 0);
  }
  assert.equal(r.fatorR, null);
  assert.equal(r.aliquotaEfetivaHibrido, 0);
  assert.equal(r.recomendada, 'EMPATE');
});

test('repartição soma o DAS e projeção zera ICMS em 2033', () => {
  const d = repartirDas({ anexo: 'I', faturamentoMensal: 56_515.10 }, 678_181.2);
  assert.ok(Math.abs(d.cbs + d.icmsIss + d.demais - d.total) < 1e-9);
  const r = simular(referencia());
  const a33 = r.anos.at(-1);
  assert.equal(a33.ano, 2033);
  assert.equal(a33.hibrido.icmsIssDentro, 0);
  assert.equal(a33.tradicional.total, r.anos[0].tradicional.total);
  assert.ok(Math.abs(a33.tradicional.ibsDentro - d.icmsIss) < 1e-9);
});

test('vários anexos usam a RBT12 total da empresa', () => {
  const r = simular({ ...referencia(), atividades: [{ anexo: 'I', faturamentoMensal: 20_000 }, { anexo: 'III', faturamentoMensal: 10_000 }] });
  assert.equal(r.rbt12, 360_000);
  assert.equal(r.atividades[1].faixa, 2);
  assert.ok(Math.abs(r.atividades[1].aliquotaEfetiva - (360_000 * 0.112 - 9_360) / 360_000 * 100) < 1e-9);
  assert.ok(r.atividades[1].das.icmsIss > 0); // ISS no Anexo III
});

test('prazo conforme a data do dispositivo', () => {
  const em = (s) => prazoNaData(new Date(s + 'T12:00:00')).titulo;
  assert.equal(em('2026-10-30'), 'Janela de opção aberta');
  assert.equal(em('2026-10-31'), 'Janela do 1º semestre encerrada');
  assert.equal(em('2026-11-29'), 'Prazo de cancelamento até 20/12/2026');
  assert.equal(em('2026-12-21'), 'Próxima janela em março de 2027');
  assert.equal(em('2027-03-15'), 'Janela de opção aberta');
  assert.equal(em('2027-04-01'), 'Consulte as próximas janelas');
});

test('teto do MEI por ano', () => {
  assert.equal(tetoMei(2026), 81_000);
  assert.equal(tetoMei(2027), 110_000);
  assert.equal(tetoMei(2030), 140_000);
});
