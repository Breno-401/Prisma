// Parâmetros fiscais da Consulta tributária (único lugar com números fiscais).
// Situação em 29/11/2026. Itens com `aConfirmar: true` aparecem em "Como calculamos".

export type Fonte = { fonte: string; consulta: string; aConfirmar?: boolean };

// ---------- CBS e IBS ----------

/** CBS de referência de 2027. TCU, acórdão de 28/10/2026 (11,3468%, arredondada). O Senado fixa até 15/12/2026; sem votação, vale o TCU. */
export const CBS_REFERENCIA: Record<number, number> = { 2027: 11.3, 2028: 11.3, 2029: 11.3, 2030: 11.3, 2031: 11.3, 2032: 11.3, 2033: 11.3 };
export const FONTE_CBS: Fonte = { fonte: 'TCU, acórdão de 28/10/2026; Senado fixa até 15/12/2026', consulta: '29/11/2026', aConfirmar: true };
/** A CBS de 2028 em diante repete a referência de 2027 até haver resolução própria. */
export const FONTE_CBS_DEMAIS_ANOS: Fonte = { fonte: 'Sem referência fixada: repete 11,3%', consulta: '29/11/2026', aConfirmar: true };

/** Redução da CBS em 2027 e 2028: 0,1 ponto percentual (LC 214/2025). CBS cobrada em 2027: 11,2%. */
export const REDUCAO_CBS_PONTOS: Record<number, number> = { 2027: 0.1, 2028: 0.1 };
export const FONTE_REDUCAO_CBS: Fonte = { fonte: 'LC 214/2025, regra de transição', consulta: '29/11/2026' };

/** IBS em 2027 e 2028: 0,1% (0,05% estadual + 0,05% municipal). LC 214/2025. */
export const IBS_TESTE = 0.1;
export const FONTE_IBS_TESTE: Fonte = { fonte: 'LC 214/2025', consulta: '29/11/2026' };

/** IBS de referência após a transição: 18,7%. Estimativa do Comitê Gestor (Resolução CGIBS 14, de 29/07/2026). Não é alíquota oficial. */
export const IBS_REFERENCIA = 18.7;
export const FONTE_IBS_REFERENCIA: Fonte = { fonte: 'Resolução CGIBS 14, de 29/07/2026 (estimativa)', consulta: '29/11/2026', aConfirmar: true };

/** Cenário alternativo do CGIBS para a soma IBS + CBS: 27,91% (IBS 18,70% + CBS 9,21%). Mesma resolução. */
export const CENARIO_CGIBS = { ibs: 18.7, cbs: 9.21, total: 27.91 };

/** Fração do IBS (sobre a referência) e de ICMS/ISS que vale em cada ano da transição. EC 132/2023. */
export const FRACAO_IBS: Record<number, number> = { 2029: 0.1, 2030: 0.2, 2031: 0.3, 2032: 0.4, 2033: 1 };
export const FRACAO_ICMS_ISS: Record<number, number> = { 2027: 1, 2028: 1, 2029: 0.9, 2030: 0.8, 2031: 0.7, 2032: 0.6, 2033: 0 };
export const FONTE_TRANSICAO: Fonte = { fonte: 'EC 132/2023', consulta: '29/11/2026' };

export const ANOS_PROJECAO = [2027, 2028, 2029, 2030, 2031, 2032, 2033];

// ---------- Limites ----------

/** Teto do MEI: R$ 81 mil até 2026; R$ 110 mil em 2027; R$ 140 mil a partir de 2028. Secom, 26/11/2026. */
export const TETO_MEI: Record<number, number> = { 2026: 81_000, 2027: 110_000, 2028: 140_000 };
export const FONTE_TETO_MEI: Fonte = { fonte: 'Secom, 26/11/2026', consulta: '29/11/2026' };

/** ME até R$ 360 mil; EPP até R$ 4,8 milhões de RBT12. LC 123/2006. */
export const LIMITE_ME = 360_000;
export const LIMITE_EPP = 4_800_000;
/** Sublimite estadual: acima de R$ 3,6 milhões, ICMS e ISS saem do DAS (fora do escopo). LC 123/2006. */
export const SUBLIMITE = 3_600_000;

/** Fator R mínimo para atividades do Anexo III que dependem dele (abaixo, vão ao Anexo V). LC 123/2006, art. 18, § 5º-J. */
export const FATOR_R_MINIMO = 0.28;

// ---------- Simples Nacional: anexos ----------

export type Anexo = 'I' | 'II' | 'III';

/** Repartição do DAS por faixa, em % do valor do DAS. */
export type Reparticao = { irpj: number; csll: number; cofins: number; pis: number; cpp: number; ipi: number; icms: number; iss: number };

export type Faixa = { ate: number; aliquota: number; deduzir: number; reparticao: Reparticao };

const r = (irpj: number, csll: number, cofins: number, pis: number, cpp: number, outros: Partial<Pick<Reparticao, 'ipi' | 'icms' | 'iss'>>): Reparticao =>
  ({ irpj, csll, cofins, pis, cpp, ipi: outros.ipi ?? 0, icms: outros.icms ?? 0, iss: outros.iss ?? 0 });

/** LC 123/2006, Anexos I a III (redação da LC 155/2016). */
export const ANEXOS: Record<Anexo, { nome: string; faixas: Faixa[] }> = {
  I: {
    nome: 'Anexo I: comércio',
    faixas: [
      { ate: 180_000, aliquota: 4.0, deduzir: 0, reparticao: r(5.5, 3.5, 12.74, 2.76, 41.5, { icms: 34 }) },
      { ate: 360_000, aliquota: 7.3, deduzir: 5_940, reparticao: r(5.5, 3.5, 12.74, 2.76, 41.5, { icms: 34 }) },
      { ate: 720_000, aliquota: 9.5, deduzir: 13_860, reparticao: r(5.5, 3.5, 12.74, 2.76, 42, { icms: 33.5 }) },
      { ate: 1_800_000, aliquota: 10.7, deduzir: 22_500, reparticao: r(5.5, 3.5, 12.74, 2.76, 42, { icms: 33.5 }) },
      { ate: 3_600_000, aliquota: 14.3, deduzir: 87_300, reparticao: r(5.5, 3.5, 12.74, 2.76, 42, { icms: 33.5 }) },
      { ate: 4_800_000, aliquota: 19.0, deduzir: 378_000, reparticao: r(13.5, 10, 28.27, 6.13, 42.1, { icms: 0 }) },
    ],
  },
  II: {
    nome: 'Anexo II: indústria',
    faixas: [
      { ate: 180_000, aliquota: 4.5, deduzir: 0, reparticao: r(5.5, 3.5, 11.51, 2.49, 37.5, { ipi: 7.5, icms: 32 }) },
      { ate: 360_000, aliquota: 7.8, deduzir: 5_940, reparticao: r(5.5, 3.5, 11.51, 2.49, 37.5, { ipi: 7.5, icms: 32 }) },
      { ate: 720_000, aliquota: 10.0, deduzir: 13_860, reparticao: r(5.5, 3.5, 11.51, 2.49, 37.5, { ipi: 7.5, icms: 32 }) },
      { ate: 1_800_000, aliquota: 11.2, deduzir: 22_500, reparticao: r(5.5, 3.5, 11.51, 2.49, 37.5, { ipi: 7.5, icms: 32 }) },
      { ate: 3_600_000, aliquota: 14.7, deduzir: 85_500, reparticao: r(5.5, 3.5, 11.51, 2.49, 37.5, { ipi: 7.5, icms: 32 }) },
      { ate: 4_800_000, aliquota: 30.0, deduzir: 720_000, reparticao: r(8.5, 7.5, 20.96, 4.54, 23.5, { ipi: 35, icms: 0 }) },
    ],
  },
  III: {
    nome: 'Anexo III: serviços',
    faixas: [
      { ate: 180_000, aliquota: 6.0, deduzir: 0, reparticao: r(4, 3.5, 12.82, 2.78, 43.4, { iss: 33.5 }) },
      { ate: 360_000, aliquota: 11.2, deduzir: 9_360, reparticao: r(4, 3.5, 14.05, 3.05, 43.4, { iss: 32 }) },
      { ate: 720_000, aliquota: 13.5, deduzir: 17_640, reparticao: r(4, 3.5, 13.64, 2.96, 43.4, { iss: 32.5 }) },
      { ate: 1_800_000, aliquota: 16.0, deduzir: 35_640, reparticao: r(4, 3.5, 13.64, 2.96, 43.4, { iss: 32.5 }) },
      { ate: 3_600_000, aliquota: 21.0, deduzir: 125_640, reparticao: r(4, 3.5, 12.82, 2.78, 43.4, { iss: 33.5 }) },
      { ate: 4_800_000, aliquota: 33.0, deduzir: 648_000, reparticao: r(35, 15, 16.03, 3.47, 30.5, { iss: 0 }) },
    ],
  },
};
export const FONTE_ANEXOS: Fonte = { fonte: 'LC 123/2006, Anexos I a III (LC 155/2016)', consulta: '29/11/2026' };

/** A partir de 2027 a parcela de CBS no DAS é tomada como PIS + Cofins (15,50% no Anexo I), até o CGSN publicar a nova repartição. */
export const FONTE_REPARTICAO_2027: Fonte = { fonte: 'Resoluções do CGSN (nova repartição do DAS ainda não publicada)', consulta: '29/11/2026', aConfirmar: true };

/** Crédito de compra de fornecedor do Simples tradicional: estimado pela parcela de CBS no DAS do fornecedor (7,5% × 15,5% ≈ 1,16% da compra). Editável. */
export const ALIQUOTA_FORNECEDOR_SIMPLES = 7.5;
export const PARCELA_CBS_DAS_FORNECEDOR = 15.5;
export const CREDITO_FORNECEDOR_SIMPLES_PADRAO = (ALIQUOTA_FORNECEDOR_SIMPLES * PARCELA_CBS_DAS_FORNECEDOR) / 100;
export const FONTE_CREDITO_SIMPLES: Fonte = { fonte: 'Estimativa: alíquota efetiva de 7,5% × 15,5% de CBS no DAS', consulta: '29/11/2026', aConfirmar: true };

// ---------- Reduções de IBS e CBS (LC 214/2025) ----------

export type CodigoReducao =
  | 'CESTA_BASICA' | 'HORTICOLAS' | 'ALIMENTOS' | 'MEDICAMENTOS_ZERO' | 'MEDICAMENTOS_REDUCAO'
  | 'DISPOSITIVOS_MEDICOS' | 'ACESSIBILIDADE' | 'HIGIENE_LIMPEZA' | 'SAUDE_MENSTRUAL';

export type Reducao = { nome: string; reducao: number; exemplo: string; base: string; conferido: boolean };

/**
 * Redução de IBS e CBS (%; 100 = alíquota zero).
 * Os cinco primeiros vêm da especificação. Os demais precisam ter percentual, artigo e anexo
 * conferidos na LC 214/2025 antes de publicar (marcados como `conferido: false`).
 */
export const REDUCOES: Record<CodigoReducao, Reducao> = {
  CESTA_BASICA: { nome: 'Cesta Básica Nacional', reducao: 100, exemplo: 'arroz, feijão, leite, café', base: 'LC 214/2025, Anexo I', conferido: true },
  HORTICOLAS: { nome: 'Hortícolas, frutas e ovos', reducao: 100, exemplo: 'verduras, legumes, frutas frescas, ovos', base: 'LC 214/2025, Anexo XV', conferido: true },
  ALIMENTOS: { nome: 'Outros alimentos para consumo humano', reducao: 60, exemplo: 'massas, farinhas, sucos naturais', base: 'LC 214/2025, Anexo VII', conferido: true },
  MEDICAMENTOS_ZERO: { nome: 'Medicamentos da lista de alíquota zero', reducao: 100, exemplo: 'medicamentos listados para alíquota zero', base: 'LC 214/2025, Anexo XIV', conferido: true },
  MEDICAMENTOS_REDUCAO: { nome: 'Medicamentos com redução', reducao: 60, exemplo: 'demais medicamentos registrados', base: 'LC 214/2025, Anexo VI', conferido: true },
  DISPOSITIVOS_MEDICOS: { nome: 'Dispositivos médicos', reducao: 60, exemplo: 'seringas, curativos, aparelhos de medição', base: 'LC 214/2025, Anexo IV (conferir)', conferido: false },
  ACESSIBILIDADE: { nome: 'Dispositivos de acessibilidade', reducao: 60, exemplo: 'cadeiras de rodas, bengalas', base: 'LC 214/2025, Anexo V (conferir)', conferido: false },
  HIGIENE_LIMPEZA: { nome: 'Higiene pessoal e limpeza', reducao: 60, exemplo: 'sabonete, pasta de dente, água sanitária', base: 'LC 214/2025, Anexo VIII (conferir)', conferido: false },
  SAUDE_MENSTRUAL: { nome: 'Saúde menstrual', reducao: 100, exemplo: 'absorventes', base: 'LC 214/2025, art. 147 (conferir)', conferido: false },
};

/**
 * Classificação das compras pelo NCM da nota (prefixos). Mapeamento inicial da Prisma, a conferir nos anexos
 * da LC 214/2025: a redução final depende do NCM completo e da descrição do produto. Vale o prefixo mais longo.
 */
export const NCM_REDUCOES: { prefixo: string; tipo: CodigoReducao }[] = [
  ...['0701', '0702', '0703', '0704', '0705', '0706', '0707', '0708', '0709', '0714', '0803', '0804', '0805', '0806', '0807', '0808', '0809', '0810', '0407']
    .map((prefixo) => ({ prefixo, tipo: 'HORTICOLAS' as const })),
  ...['1006', '071333', '0401', '0402', '0901', '110620', '1507', '0201', '0202', '0203', '0207', '2501', '190211', '190219']
    .map((prefixo) => ({ prefixo, tipo: 'CESTA_BASICA' as const })),
  ...['3003', '3004'].map((prefixo) => ({ prefixo, tipo: 'MEDICAMENTOS_REDUCAO' as const })),
  ...['3305', '3306', '3401'].map((prefixo) => ({ prefixo, tipo: 'HIGIENE_LIMPEZA' as const })),
  { prefixo: '9619', tipo: 'SAUDE_MENSTRUAL' },
];
export const FONTE_NCM_REDUCOES: Fonte = { fonte: 'Mapeamento da Prisma por NCM, a conferir nos anexos da LC 214/2025', consulta: '29/11/2026', aConfirmar: true };

// ---------- Prazos da opção pelo Simples híbrido ----------

/** Receita Federal, Resolução CGSN 194/2026. A opção vale por semestre. */
export const FONTE_PRAZOS: Fonte = { fonte: 'Receita Federal, Resolução CGSN 194/2026', consulta: '29/11/2026' };

export type Prazo = { ate: string | null; situacao: 'aberta' | 'cancelamento' | 'aguardando' | 'consultar'; titulo: string; texto: string };

/** Textos do prazo conforme a data do dispositivo. `ate` é o último dia (inclusive) de cada faixa, em AAAA-MM-DD. */
export const PRAZOS: Prazo[] = [
  { ate: '2026-10-30', situacao: 'aberta', titulo: 'Janela de opção aberta', texto: 'A opção pelo Simples híbrido para o 1º semestre de 2027 vai de 01/09 a 30/10/2026.' },
  { ate: '2026-11-02', situacao: 'aguardando', titulo: 'Janela do 1º semestre encerrada', texto: 'A janela do 1º semestre de 2027 terminou em 30/10/2026. Quem optou pode cancelar de 03/11 a 20/12/2026. A próxima janela vai de 01 a 31/03/2027.' },
  { ate: '2026-12-20', situacao: 'cancelamento', titulo: 'Prazo de cancelamento até 20/12/2026', texto: 'Quem optou pelo híbrido no 1º semestre de 2027 pode cancelar até 20/12/2026. A próxima janela vai de 01 a 31/03/2027, com efeito a partir de 01/07/2027.' },
  { ate: '2027-02-28', situacao: 'aguardando', titulo: 'Próxima janela em março de 2027', texto: 'A próxima janela de opção vai de 01 a 31/03/2027, com efeito a partir de 01/07/2027.' },
  { ate: '2027-03-31', situacao: 'aberta', titulo: 'Janela de opção aberta', texto: 'A janela para o 2º semestre de 2027 está aberta até 31/03/2027.' },
  { ate: null, situacao: 'consultar', titulo: 'Consulte as próximas janelas', texto: 'Consulte as próximas janelas no Portal do Simples Nacional.' },
];

/** A opção pelo Simples híbrido vale por semestre, não por ano. */
export const OPCAO_POR_SEMESTRE = true;

/** Receita Federal: Simples Nacional 2027, novos prazos (setembro de 2026). */
export const LINK_SAIBA_MAIS = 'https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2026/setembro/simples-nacional-2027-entenda-os-novos-prazos-e-faca-sua-escolha-com-consciencia-e-tranquilidade/';

// ---------- CNAEs comuns no varejo (busca do passo 2) ----------

/** Sugestão de anexo por CNAE. Conferir no Anexo VI da Resolução CGSN 140/2018; o usuário pode trocar o anexo. */
export const CNAES_COMUNS: { codigo: string; descricao: string; anexo: Anexo }[] = [
  { codigo: '4711-3/02', descricao: 'Supermercados', anexo: 'I' },
  { codigo: '4712-1/00', descricao: 'Minimercados, mercearias e armazéns', anexo: 'I' },
  { codigo: '4721-1/02', descricao: 'Padaria e confeitaria com predominância de revenda', anexo: 'I' },
  { codigo: '4724-5/00', descricao: 'Hortifrutigranjeiros', anexo: 'I' },
  { codigo: '4722-9/01', descricao: 'Açougues', anexo: 'I' },
  { codigo: '4771-7/01', descricao: 'Farmácia sem manipulação de fórmulas', anexo: 'I' },
  { codigo: '4772-5/00', descricao: 'Cosméticos, perfumaria e higiene pessoal', anexo: 'I' },
  { codigo: '4781-4/00', descricao: 'Vestuário e acessórios', anexo: 'I' },
  { codigo: '4782-2/01', descricao: 'Calçados', anexo: 'I' },
  { codigo: '4744-0/99', descricao: 'Materiais de construção em geral', anexo: 'I' },
  { codigo: '4751-2/01', descricao: 'Equipamentos e suprimentos de informática', anexo: 'I' },
  { codigo: '4761-0/03', descricao: 'Papelaria', anexo: 'I' },
  { codigo: '4789-0/04', descricao: 'Animais vivos e artigos para animais', anexo: 'I' },
  { codigo: '5611-2/01', descricao: 'Restaurantes e similares', anexo: 'I' },
  { codigo: '1091-1/02', descricao: 'Padaria e confeitaria com fabricação própria', anexo: 'II' },
  { codigo: '9602-5/01', descricao: 'Cabeleireiros, manicure e pedicure', anexo: 'III' },
  { codigo: '9511-8/00', descricao: 'Reparação de computadores', anexo: 'III' },
  { codigo: '4520-0/01', descricao: 'Manutenção mecânica de veículos', anexo: 'III' },
];

// ---------- Itens "a confirmar" exibidos em "Como calculamos" ----------

export type ItemAConfirmar = { nome: string; valor: string; fonte: string; consulta: string };

export const PARAMETROS_A_CONFIRMAR: ItemAConfirmar[] = [
  { nome: 'CBS de referência de 2027', valor: '11,3%, cobrada a 11,2% em 2027 e 2028 (redução de 0,1 ponto)', ...FONTE_CBS },
  { nome: 'CBS de 2029 em diante', valor: '11,3%, repetindo a referência de 2027', ...FONTE_CBS_DEMAIS_ANOS },
  { nome: 'IBS de referência após a transição', valor: '18,7% (estimativa, não é alíquota oficial)', ...FONTE_IBS_REFERENCIA },
  { nome: 'Repartição do DAS a partir de 2027', valor: 'CBS no DAS igual a PIS + Cofins da faixa (15,50% no Anexo I)', ...FONTE_REPARTICAO_2027 },
  { nome: 'Simples tradicional de 2029 a 2033', valor: 'DAS total mantido; a parcela de ICMS ou ISS passa a IBS na mesma proporção', fonte: 'Premissa do simulador', consulta: '29/11/2026' },
  { nome: 'IBS de compras de fornecedor do Simples', valor: 'Não gera crédito estimado (premissa conservadora)', fonte: 'Premissa do simulador', consulta: '29/11/2026' },
];

export const PORTAL_SIMPLES = 'https://www8.receita.fazenda.gov.br/simplesnacional/';
