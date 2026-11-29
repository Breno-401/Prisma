// Parâmetros tributários MOCKADOS para a calculadora de precificação (desenvolvimento).
// Fonte: "Análise do Precifique (Sebrae) e especificação da calculadora própria", 29/11/2026.
// Não substituem o contador nem a legislação vigente.

export type Regime = 'MEI' | 'SIMPLES' | 'PRESUMIDO' | 'REAL';
export type ModoIbsCbs = 'DENTRO_DAS' | 'REGIME_REGULAR';
export type StatusParametro = 'CONFIRMADO' | 'PENDENTE_SENADO' | 'ESTIMATIVA';
export type CodigoRedutor = 'PADRAO' | 'REDUCAO_60' | 'REDUCAO_30' | 'CESTA_BASICA';

export type ParametroAno = {
  ano: number;
  /** % sobre o preço, por fora. */
  cbs: number;
  ibs: number;
  /** PIS/COFINS ainda existem (até 2026). */
  pisCofinsVigente: boolean;
  /** Fração das alíquotas de ICMS e ISS que ainda vale no ano (1 = 100%). */
  fatorIcmsIss: number;
  /** Em 2026 CBS/IBS são teste, compensáveis: não entram no preço. */
  ibsCbsNoPreco: boolean;
  status: StatusParametro;
  observacao: string;
};

/** Transição 2026–2033. A CBS de 2027 depende do Senado (até 15/12/2026): mock em 11,2%. */
export const TRANSICAO: ParametroAno[] = [
  { ano: 2026, cbs: 0.9, ibs: 0.1, pisCofinsVigente: true, fatorIcmsIss: 1, ibsCbsNoPreco: false, status: 'CONFIRMADO', observacao: 'Ano de teste: CBS/IBS destacados e compensáveis, não entram no preço.' },
  { ano: 2027, cbs: 11.2, ibs: 0.1, pisCofinsVigente: false, fatorIcmsIss: 1, ibsCbsNoPreco: true, status: 'PENDENTE_SENADO', observacao: 'CBS aguarda resolução do Senado (até 15/12/2026). Mock: 11,3% do TCU menos 0,1 p.p. de transição.' },
  { ano: 2028, cbs: 11.2, ibs: 0.1, pisCofinsVigente: false, fatorIcmsIss: 1, ibsCbsNoPreco: true, status: 'PENDENTE_SENADO', observacao: 'Repete 2027.' },
  { ano: 2029, cbs: 11.3, ibs: 1.7, pisCofinsVigente: false, fatorIcmsIss: 0.9, ibsCbsNoPreco: true, status: 'ESTIMATIVA', observacao: 'IBS por aproximação linear; ICMS e ISS a 90%.' },
  { ano: 2030, cbs: 11.3, ibs: 3.4, pisCofinsVigente: false, fatorIcmsIss: 0.8, ibsCbsNoPreco: true, status: 'ESTIMATIVA', observacao: 'IBS por aproximação linear; ICMS e ISS a 80%.' },
  { ano: 2031, cbs: 11.3, ibs: 5.0, pisCofinsVigente: false, fatorIcmsIss: 0.7, ibsCbsNoPreco: true, status: 'ESTIMATIVA', observacao: 'IBS por aproximação linear; ICMS e ISS a 70%.' },
  { ano: 2032, cbs: 11.3, ibs: 6.7, pisCofinsVigente: false, fatorIcmsIss: 0.6, ibsCbsNoPreco: true, status: 'ESTIMATIVA', observacao: 'IBS por aproximação linear; ICMS e ISS a 60%.' },
  { ano: 2033, cbs: 11.3, ibs: 16.6, pisCofinsVigente: false, fatorIcmsIss: 0, ibsCbsNoPreco: true, status: 'ESTIMATIVA', observacao: 'ICMS e ISS extintos; IBS completa a referência de 27,91%.' },
];

export function parametroDoAno(ano: number): ParametroAno {
  return TRANSICAO.find((p) => p.ano === ano) ?? (ano < 2026 ? TRANSICAO[0] : TRANSICAO[TRANSICAO.length - 1]);
}

/** Redução de CBS/IBS por categoria do produto (fração reduzida). */
export const REDUTORES: Record<CodigoRedutor, { rotulo: string; reducao: number }> = {
  PADRAO: { rotulo: 'Padrão (sem redução)', reducao: 0 },
  REDUCAO_60: { rotulo: 'Redução de 60%', reducao: 0.6 },
  REDUCAO_30: { rotulo: 'Redução de 30%', reducao: 0.3 },
  CESTA_BASICA: { rotulo: 'Cesta básica (alíquota zero)', reducao: 1 },
};

/** Anexo I do Simples (comércio): RBT12 até, alíquota nominal %, parcela a deduzir R$. */
export const FAIXAS_SIMPLES: [number, number, number][] = [
  [180_000, 4.0, 0],
  [360_000, 7.3, 5_940],
  [720_000, 9.5, 13_860],
  [1_800_000, 10.7, 22_500],
  [3_600_000, 14.3, 87_300],
  [4_800_000, 19.0, 378_000],
];

/** Parcela do DAS que corresponde a PIS/COFINS, retirada no Simples híbrido (mock do documento). */
export const PARCELA_PIS_COFINS_DAS = 0.155;
export const ICMS_INTERNO_ES = 17;
export const IRPJ_CSLL_PRESUMIDO = 2.28;
export const PIS_COFINS_PRESUMIDO = 3.65;
export const PIS_COFINS_REAL = 9.25;

/** DAS efetivo do Simples (%) = (RBT12 × alíquota − dedução) ÷ RBT12. Null acima do teto. */
export function dasEfetivo(rbt12: number): number | null {
  if (!(rbt12 > 0)) return null;
  const faixa = FAIXAS_SIMPLES.find(([teto]) => rbt12 <= teto);
  if (!faixa) return null;
  const [, aliquota, deducao] = faixa;
  return ((rbt12 * aliquota) / 100 - deducao) / rbt12 * 100;
}

export type ComposicaoDentro = { rotulo: string; percentual: number }[];

/**
 * Tributos "por dentro" (entram no markup) conforme regime, modo e ano.
 * Produto com ICMS-ST na compra não tem ICMS próprio na venda (já foi recolhido por substituição).
 */
export function tributosPorDentro({ regime, modo, ano, rbt12, icmsSt }: {
  regime: Regime; modo: ModoIbsCbs; ano: number; rbt12: number; icmsSt: boolean;
}): { total: number; composicao: ComposicaoDentro; avisos: string[] } {
  const p = parametroDoAno(ano);
  const avisos: string[] = [];
  const composicao: ComposicaoDentro = [];

  if (regime === 'MEI') {
    avisos.push('MEI paga DAS fixo mensal: inclua o valor nas despesas fixas. IBS e CBS vêm em valor fixo no DAS.');
  } else if (regime === 'SIMPLES') {
    const das = dasEfetivo(rbt12);
    if (das == null) {
      avisos.push('RBT12 acima do teto do Simples (R$ 4,8 milhões) ou não informado.');
    } else if (regime === 'SIMPLES' && modoEfetivo(modo, ano) === 'REGIME_REGULAR') {
      composicao.push({ rotulo: 'DAS sem PIS/COFINS (Simples híbrido)', percentual: das * (1 - PARCELA_PIS_COFINS_DAS) });
    } else {
      composicao.push({ rotulo: 'DAS efetivo', percentual: das });
    }
  } else {
    const icms = icmsSt ? 0 : ICMS_INTERNO_ES * p.fatorIcmsIss;
    if (icmsSt) avisos.push('ICMS-ST na compra: não há ICMS próprio na venda deste produto.');
    if (icms > 0) composicao.push({ rotulo: `ICMS (${ICMS_INTERNO_ES}% × ${Math.round(p.fatorIcmsIss * 100)}%)`, percentual: icms });
    if (regime === 'PRESUMIDO') composicao.push({ rotulo: 'IRPJ + CSLL (presumido)', percentual: IRPJ_CSLL_PRESUMIDO });
    if (p.pisCofinsVigente) composicao.push({ rotulo: 'PIS + COFINS', percentual: regime === 'PRESUMIDO' ? PIS_COFINS_PRESUMIDO : PIS_COFINS_REAL });
    if (regime === 'REAL') avisos.push('Lucro Real: IRPJ e CSLL incidem sobre o lucro e não entram no markup.');
  }

  if (regime === 'SIMPLES' && modo === 'REGIME_REGULAR' && !p.ibsCbsNoPreco) {
    avisos.push('O Simples híbrido só existe a partir de 2027; em 2026 o cálculo usa o DAS cheio.');
  }
  return { total: composicao.reduce((s, c) => s + c.percentual, 0), composicao, avisos };
}

/** O Simples híbrido só vale a partir de 2027. */
export function modoEfetivo(modo: ModoIbsCbs, ano: number): ModoIbsCbs {
  return parametroDoAno(ano).ibsCbsNoPreco ? modo : 'DENTRO_DAS';
}

/** CBS + IBS cobrados por fora (%), já com o redutor. Zero quando estão no DAS, no MEI ou em 2026. */
export function aliquotaPorFora({ regime, modo, ano, redutor }: { regime: Regime; modo: ModoIbsCbs; ano: number; redutor: CodigoRedutor }) {
  const p = parametroDoAno(ano);
  if (!p.ibsCbsNoPreco || regime === 'MEI') return 0;
  if (regime === 'SIMPLES' && modo === 'DENTRO_DAS') return 0;
  return (p.cbs + p.ibs) * (1 - REDUTORES[redutor].reducao);
}

/** Crédito de CBS/IBS na compra só existe quando a loja paga IBS/CBS por fora. */
export function temCredito({ regime, modo, ano }: { regime: Regime; modo: ModoIbsCbs; ano: number }) {
  return aliquotaPorFora({ regime, modo, ano, redutor: 'PADRAO' }) > 0;
}
