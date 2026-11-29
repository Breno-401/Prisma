'use client';

// Consulta tributária: "Quanto você vai pagar de imposto a partir de 2027?"
// A interface só coleta respostas e chama as funções de ./calculo. Números fiscais vêm de ./parametros.

import { useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, CalendarClock, CircleAlert, ExternalLink, FileText, Info, Pencil, Plus, Printer, RotateCcw, Trash2 } from 'lucide-react';
import {
  aliquotasDoAno, alertasCoerencia, prazoNaData, rbt12De, simular, tetoMei,
  type Entrada, type LinhaReducao, type Resultado, type TratamentoPreco,
} from './calculo.ts';
import {
  ALIQUOTA_FORNECEDOR_SIMPLES, ANEXOS, CBS_REFERENCIA, CENARIO_CGIBS, CNAES_COMUNS, CREDITO_FORNECEDOR_SIMPLES_PADRAO, FONTE_ANEXOS,
  FONTE_CREDITO_SIMPLES, FONTE_PRAZOS, FONTE_REDUCAO_CBS, FONTE_TRANSICAO, IBS_REFERENCIA, LIMITE_EPP, LIMITE_ME, LINK_SAIBA_MAIS,
  FONTE_NCM_REDUCOES, PARAMETROS_A_CONFIRMAR, PARCELA_CBS_DAS_FORNECEDOR, PORTAL_SIMPLES, REDUCOES, type Anexo, type CodigoReducao,
} from './parametros.ts';
import { estimarVendasReduzidas, resumirNotas, resumirVendasEmpresas, type NotaCompra, type NotaVenda, type ProdutoLoja, type ResumoNotas, type ResumoVendasEmpresas, type VendasEstimadas } from './notas.ts';
import { CreditoFornecedores, PontoDeVirada, PrecoMargem } from './analises.tsx';
import {
  CabecalhoNotas, DetalheCompras, DetalheFornecedores, DetalheReduzidas, DetalheVendas, FaixaNotas,
  origemCompras, origemFornecedores, origemReduzidas, origemVendas, periodoNotas,
} from './painel-notas.tsx';
import './simulador.css';
import { lerDecimal } from '../lib/entrada.ts';

// ---------- Formatação e leitura ----------

const moeda = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const abatimento = (v: number) => (v > 0 ? moeda(-v) : moeda(0));
const dataBr = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
const pct = (v: number, casas = 2) => `${v.toLocaleString('pt-BR', { maximumFractionDigits: casas })}%`;

/** Lê "56.515,10", "56515,10", "120.000" ou "56515.10". Vazio vira 0; texto inválido vira NaN. */
function lerNumero(texto: string): number {
  const limpo = texto.replace(/\s|R\$|%/g, '');
  if (limpo === '') return 0;
  const milhar = /^\d{1,3}(\.\d{3})+$/.test(limpo); // "120.000" é milhar no padrão brasileiro
  const normal = limpo.includes(',') || milhar ? limpo.replace(/\./g, '').replace(',', '.') : limpo;
  return /^\d+(\.\d+)?$/.test(normal) ? Number(normal) : NaN;
}

// ---------- Estado do formulário ----------

type LinhaForm = { id: number; tipo: CodigoReducao; percentual: string };
type AtividadeForm = { id: number; cnae: string; anexo: Anexo; faturamento: string };

type Form = {
  optante: 'SIM' | 'NAO' | null;
  porte: 'ME' | 'EPP' | 'MEI' | null;
  atividades: AtividadeForm[];
  folha: string;
  compras: string;
  fornecedorSimples: string;
  creditoSimples: string;
  comprasReduzidas: LinhaForm[];
  vendasEmpresas: string;
  vendasReduzidas: LinhaForm[];
  tratamento: TratamentoPreco;
  /** Valor original de cada resposta que veio das notas (chave do campo ou da linha). */
  notas: Record<string, string>;
  /** Respostas das notas que o usuário destravou com "Alterar". */
  editando: string[];
};

const numeroBr = (v: number, casas = 2) => v.toLocaleString('pt-BR', { maximumFractionDigits: casas });
const valorBr = (v: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Dados que a plataforma já conhece da loja: cadastro, notas de compra e produtos. Tudo opcional e editável. */
export type DadosLoja = {
  nome: string;
  optanteSimples?: boolean;
  faturamentoMensal?: number;
  folhaMensal?: number;
  notas?: NotaCompra[];
  notasVenda?: NotaVenda[];
  produtos?: ProdutoLoja[];
};

const formInicial = (loja?: DadosLoja): Form => {
  const faturamento = loja?.faturamentoMensal ?? 0;
  const rbt12 = faturamento * 12;
  const notas = resumirNotas(loja?.notas ?? [], faturamento);
  const vendas = estimarVendasReduzidas(loja?.notas ?? [], loja?.produtos ?? []);
  const vendasEmpresasNotas = resumirVendasEmpresas(loja?.notasVenda ?? []);
  const vendasEmpresas = vendasEmpresasNotas ? numeroBr(vendasEmpresasNotas.percentual) : '0';
  const compras = notas?.comprasPercentual != null ? numeroBr(notas.comprasPercentual) : '';
  const fornecedorSimples = notas ? numeroBr(notas.fornecedorSimplesPercentual) : '0';
  const creditoSimples = numeroBr(notas?.creditoFornecedorSimplesPercentual ?? CREDITO_FORNECEDOR_SIMPLES_PADRAO, 4);
  const comprasReduzidas = (notas?.comprasReduzidas ?? []).map((l, i) => ({ id: 50 + i, tipo: l.tipo, percentual: numeroBr(l.percentual) }));
  const vendasReduzidas = (vendas?.linhas ?? []).map((l, i) => ({ id: 70 + i, tipo: l.tipo, percentual: numeroBr(l.percentual) }));
  const origemNotas: Record<string, string> = {};
  if (vendasEmpresasNotas) origemNotas.vendasEmpresas = vendasEmpresas;
  if (notas) {
    if (compras) origemNotas.compras = compras;
    origemNotas.fornecedorSimples = fornecedorSimples;
    if (notas.creditoFornecedorSimplesPercentual != null) origemNotas.creditoSimples = creditoSimples;
    for (const l of comprasReduzidas) origemNotas[`compras-linha-${l.id}`] = `${l.tipo}|${l.percentual}`;
  }
  for (const l of vendasReduzidas) origemNotas[`vendas-linha-${l.id}`] = `${l.tipo}|${l.percentual}`;
  return {
    optante: loja?.optanteSimples == null ? null : loja.optanteSimples ? 'SIM' : 'NAO',
    porte: loja?.optanteSimples && rbt12 > 0 ? (rbt12 <= LIMITE_ME ? 'ME' : 'EPP') : null,
    atividades: [{ id: 1, cnae: '', anexo: 'I', faturamento: faturamento > 0 ? valorBr(faturamento) : '' }],
    folha: loja?.folhaMensal ? valorBr(loja.folhaMensal) : '',
    compras, fornecedorSimples,
    creditoSimples,
    comprasReduzidas,
    vendasEmpresas,
    vendasReduzidas,
    tratamento: 'MANTER',
    notas: origemNotas,
    editando: [],
  };
};

/** O que foi lido das notas, para mostrar a origem de cada resposta. */
type OrigemNotas = { resumo: ResumoNotas; vendas: VendasEstimadas | null };

function origemDasNotas(loja?: DadosLoja): OrigemNotas | null {
  const resumo = resumirNotas(loja?.notas ?? [], loja?.faturamentoMensal ?? 0);
  if (!resumo) return null;
  return { resumo, vendas: estimarVendasReduzidas(loja?.notas ?? [], loja?.produtos ?? []) };
}

/** Estado de uma resposta: veio das notas e está travada, foi destravada para edição, ou não veio das notas. */
type EstadoNota = 'nota' | 'editando' | null;
type Trava = {
  estado: (chave: string) => EstadoNota;
  valorNota: (chave: string) => string | undefined;
  alterar: (chave: string) => void;
  restaurar: (chave: string) => void;
  /** Chaves das linhas que vieram das notas para compras ou vendas. */
  linhasNota: (prefixo: 'compras' | 'vendas') => string[];
};

const paraLinhas = (linhas: LinhaForm[]): LinhaReducao[] =>
  linhas.map((l) => ({ tipo: l.tipo, percentual: lerNumero(l.percentual) })).filter((l) => Number.isFinite(l.percentual));

const valido = (v: number) => (Number.isFinite(v) ? v : 0);

function paraEntrada(f: Form): Entrada {
  return {
    porte: f.porte === 'EPP' ? 'EPP' : 'ME',
    atividades: f.atividades.map((a) => ({ cnae: a.cnae || undefined, anexo: a.anexo, faturamentoMensal: valido(lerNumero(a.faturamento)) })),
    folhaMensal: valido(lerNumero(f.folha)),
    comprasPercentual: valido(lerNumero(f.compras)),
    comprasFornecedorSimples: valido(lerNumero(f.fornecedorSimples)),
    creditoFornecedorSimples: lerDecimal(f.creditoSimples, 4) ?? 0,
    comprasReduzidas: paraLinhas(f.comprasReduzidas),
    vendasEmpresas: valido(lerNumero(f.vendasEmpresas)),
    vendasReduzidas: paraLinhas(f.vendasReduzidas),
    tratamentoPreco: f.tratamento,
  };
}

type Etapa = 'abertura' | 1 | 2 | 3 | 4 | 'resultado' | 'fora-simples' | 'mei';
const PASSOS = ['Perfil da empresa', 'Seu negócio', 'Suas compras', 'Suas vendas'];

// ---------- Validação por passo ----------

function errosDoPasso(passo: number, f: Form): Record<string, string> {
  const e: Record<string, string> = {};
  const percentual = (campo: string, texto: string, rotulo: string) => {
    const v = lerNumero(texto);
    if (!Number.isFinite(v)) e[campo] = `${rotulo}: use só números, como 12,5.`;
    else if (v > 100) e[campo] = `${rotulo}: informe um valor de 0 a 100.`;
  };
  const somaLinhas = (campo: string, linhas: LinhaForm[], rotulo: string) => {
    linhas.forEach((l, i) => percentual(`${campo}-${l.id}`, l.percentual, `${rotulo}, linha ${i + 1}`));
    const soma = linhas.reduce((s, l) => s + valido(lerNumero(l.percentual)), 0);
    if (soma > 100) e[campo] = `${rotulo}: os percentuais somam ${pct(soma)}. O total não pode passar de 100%.`;
  };
  if (passo === 1) {
    if (!f.optante) e.optante = 'Responda se a empresa recolhe pelo Simples Nacional.';
    if (f.optante === 'SIM' && !f.porte) e.porte = 'Escolha o porte da empresa.';
  }
  if (passo === 2) {
    f.atividades.forEach((a, i) => {
      const v = lerNumero(a.faturamento);
      if (!Number.isFinite(v)) e[`faturamento-${a.id}`] = `Atividade ${i + 1}: use só números no faturamento, como 56.515,10.`;
    });
    if (!(rbt12De(paraEntrada(f).atividades) > 0)) e.faturamento = 'Informe o faturamento mensal de pelo menos uma atividade.';
    if (!Number.isFinite(lerNumero(f.folha))) e.folha = 'Folha de pagamento: use só números.';
  }
  if (passo === 3) {
    percentual('compras', f.compras, 'Compras');
    percentual('fornecedorSimples', f.fornecedorSimples, 'Compras de fornecedores do Simples');
    const credito = lerDecimal(f.creditoSimples, 4);
    if (lerNumero(f.fornecedorSimples) > 0 && (credito == null || !Number.isFinite(credito) || credito < 0 || credito > 100)) {
      e.creditoSimples = 'Informe o crédito de 0 a 100%, com até quatro casas decimais. Use 0 para simular sem esse crédito.';
    }
    somaLinhas('comprasReduzidas', f.comprasReduzidas, 'Compras com alíquota reduzida');
  }
  if (passo === 4) {
    percentual('vendasEmpresas', f.vendasEmpresas, 'Vendas para empresas');
    somaLinhas('vendasReduzidas', f.vendasReduzidas, 'Vendas com regra própria');
  }
  return e;
}

// ---------- Componente principal ----------

export function SimuladorTributario({ dadosLoja, linkProduto, linkNotas }: { dadosLoja?: DadosLoja; linkProduto?: (id: string) => string; linkNotas?: string } = {}) {
  const [etapa, setEtapa] = useState<Etapa>('abertura');
  const [ciente, setCiente] = useState(false);
  const [f, setF] = useState<Form>(() => formInicial(dadosLoja));
  const [origem] = useState(() => origemDasNotas(dadosLoja));
  const [origemVendasEmpresas] = useState(() => resumirVendasEmpresas(dadosLoja?.notasVenda ?? []));
  const [erros, setErros] = useState<Record<string, string>>({});
  const proximoId = useRef(100);
  const topo = useRef<HTMLDivElement>(null);

  const novoId = () => ++proximoId.current;
  const mudar = <K extends keyof Form>(campo: K, valor: Form[K]) => setF((atual) => ({ ...atual, [campo]: valor }));
  const trava: Trava = {
    estado: (chave) => (chave in f.notas ? (f.editando.includes(chave) ? 'editando' : 'nota') : null),
    valorNota: (chave) => f.notas[chave],
    linhasNota: (prefixo) => Object.keys(f.notas).filter((k) => k.startsWith(`${prefixo}-linha-`)),
    alterar: (chave) => setF((a) => ({ ...a, editando: [...a.editando, chave] })),
    restaurar: (chave) => setF((a) => {
      const valor = a.notas[chave];
      const editando = a.editando.filter((k) => k !== chave);
      const linha = /^(compras|vendas)-linha-(\d+)$/.exec(chave);
      if (!linha) return { ...a, editando, [chave]: valor };
      const campo = linha[1] === 'compras' ? 'comprasReduzidas' : 'vendasReduzidas';
      const id = Number(linha[2]);
      const [tipo, percentual] = valor.split('|') as [CodigoReducao, string];
      const existe = a[campo].some((l) => l.id === id);
      const outras = a[campo].filter((l) => l.id !== id && l.tipo !== tipo);
      return { ...a, editando, [campo]: existe ? a[campo].map((l) => (l.id === id ? { id, tipo, percentual } : l)).filter((l) => l.id === id || l.tipo !== tipo) : [...outras, { id, tipo, percentual }] };
    }),
  };
  const entrada = useMemo(() => paraEntrada(f), [f]);
  const resultado = useMemo(() => simular(entrada), [entrada]);

  const irPara = (proxima: Etapa) => {
    setEtapa(proxima);
    setErros({});
    requestAnimationFrame(() => topo.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
  };
  const avancar = (passo: number) => {
    const e = errosDoPasso(passo, f);
    setErros(e);
    if (Object.keys(e).length) return;
    if (passo === 1 && f.optante === 'NAO') return irPara('fora-simples');
    if (passo === 1 && f.porte === 'MEI') return irPara('mei');
    irPara(passo === 4 ? 'resultado' : ((passo + 1) as Etapa));
  };
  const refazer = () => { setF(formInicial(dadosLoja)); setCiente(false); irPara('abertura'); };

  return (
    <div className="trib" ref={topo}>
      {etapa === 'abertura' && <Abertura ciente={ciente} setCiente={setCiente} iniciar={() => irPara(1)} loja={dadosLoja} origem={origem}/>}

      {typeof etapa === 'number' && (
        <div className="trib-fluxo">
          <Progresso passo={etapa}/>
          <div className="trib-grade">
            <form className="trib-cartao trib-passo" noValidate onSubmit={(ev) => { ev.preventDefault(); avancar(etapa); }} aria-labelledby="trib-passo-titulo">
              <p className="trib-sobretitulo">Passo {etapa} de 4</p>
              <h2 id="trib-passo-titulo">{PASSOS[etapa - 1]}</h2>
              {dadosLoja && (etapa === 1 || etapa === 2) && <Aviso>Respostas pré-preenchidas com os dados da {dadosLoja.nome} na Prisma. Confira e ajuste o que for preciso.</Aviso>}
              {etapa === 1 && <Passo1 f={f} mudar={mudar} erros={erros}/>}
              {etapa === 2 && <Passo2 f={f} mudar={mudar} erros={erros} novoId={novoId} resultado={resultado} entrada={entrada}/>}
              {etapa === 3 && <Passo3 f={f} mudar={mudar} erros={erros} novoId={novoId} resultado={resultado} origem={origem} faturamentoMensal={dadosLoja?.faturamentoMensal} linkNotas={linkNotas} trava={trava}/>}
              {etapa === 4 && <Passo4 f={f} mudar={mudar} erros={erros} novoId={novoId} resultado={resultado} origem={origem} origemVendasEmpresas={origemVendasEmpresas} trava={trava} linkNotas={linkNotas}/>}
              <ListaErros erros={erros}/>
              <div className="trib-navegacao">
                <button type="button" className="button button-secondary" onClick={() => irPara(etapa === 1 ? 'abertura' : ((etapa - 1) as Etapa))}><ArrowLeft size={16} aria-hidden="true"/>Voltar</button>
                <button type="submit" className="button button-primary">{etapa === 4 ? 'Ver resultado' : 'Continuar'}<ArrowRight size={16} aria-hidden="true"/></button>
              </div>
            </form>
            <ResumoTempoReal passo={etapa} f={f} resultado={resultado} origem={origem}/>
          </div>
        </div>
      )}

      {etapa === 'fora-simples' && (
        <Encerramento titulo="Este simulador é só para optantes do Simples Nacional" voltar={() => irPara(1)} refazer={refazer}>
          <p>Empresas do Lucro Presumido e do Lucro Real já apuram IBS e CBS pelo regime regular a partir de 2027, sem a escolha entre Simples tradicional e híbrido.</p>
          <p>Procure seu contador para estimar o impacto da Reforma Tributária no seu regime.</p>
        </Encerramento>
      )}

      {etapa === 'mei' && (
        <Encerramento titulo="O MEI não é público deste simulador" voltar={() => irPara(1)} refazer={refazer}>
          <p>O DAS do MEI continua com valor fixo mensal: não há escolha entre Simples tradicional e híbrido.</p>
          <p>O teto de faturamento do MEI passa de {moeda(tetoMei(2026))} por ano até 2026 para {moeda(tetoMei(2027))} em 2027 e {moeda(tetoMei(2028))} a partir de 2028. Se o seu faturamento passar do teto, procure o contador para avaliar a mudança para ME.</p>
        </Encerramento>
      )}

      {etapa === 'resultado' && <TelaResultado f={f} entrada={entrada} resultado={resultado} editar={() => irPara(1)} refazer={refazer} dadosLoja={dadosLoja} origem={origem} linkProduto={linkProduto} linkNotas={linkNotas}/>}
    </div>
  );
}

// ---------- Abertura ----------

function Abertura({ ciente, setCiente, iniciar, loja, origem }: { ciente: boolean; setCiente: (v: boolean) => void; iniciar: () => void; loja?: DadosLoja; origem: OrigemNotas | null }) {
  const a27 = aliquotasDoAno(2027);
  const prazo = prazoNaData(new Date());
  return (
    <section className="trib-cartao trib-abertura" aria-labelledby="trib-abertura-titulo">
      <p className="trib-sobretitulo">Consulta tributária</p>
      <h2 id="trib-abertura-titulo">Quanto você vai pagar de imposto a partir de 2027?</h2>
      <p className="trib-lead">
        Em 2027 a CBS substitui o PIS e a Cofins, cobrada a {pct(a27.cbs)}, e o IBS começa a ser cobrado a {pct(a27.ibs)}. Quem está no Simples Nacional escolhe entre manter tudo dentro do DAS ou apurar CBS e IBS por fora, com crédito das compras. Compare as duas opções com os números da sua empresa.
      </p>
      <p className="trib-publico"><Info size={16} aria-hidden="true"/>Para microempresas (ME) e empresas de pequeno porte (EPP) do varejo optantes pelo Simples Nacional. O MEI não entra nesta simulação.</p>

      <div className="trib-blocos">
        <article>
          <h3>Quando decidir</h3>
          <p>{prazo.texto} A opção vale por semestre: a cada janela, você pode rever a escolha.</p>
        </article>
        <article>
          <h3>O que são CBS e IBS</h3>
          <p>A CBS é federal e substitui PIS e Cofins. O IBS é de estados e municípios e vai substituir ICMS e ISS aos poucos, de 2029 a 2033.</p>
        </article>
        <article>
          <h3>O que é o crédito das compras</h3>
          <p>No Simples híbrido, a CBS e o IBS pagos nas suas compras viram crédito e abatem o que você deve nas vendas. No Simples tradicional, esse crédito não existe.</p>
        </article>
      </div>

      {loja && (
        <div className="trib-com-dados">
          <h3><FileText size={18} aria-hidden="true"/>Com os dados da {loja.nome}</h3>
          <ul>
            <li><strong>Respostas prontas.</strong> {origem ? `Compras, fornecedores do Simples e itens com alíquota reduzida saem de ${origem.resumo.quantidadeNotas} notas fiscais de compra.` : 'Faturamento e regime saem do cadastro da loja.'} Você só confere.</li>
            <li><strong>Ponto de virada.</strong> Quanto a loja precisaria comprar para o híbrido compensar.</li>
            {origem && <li><strong>Crédito por fornecedor.</strong> Quanto cada fornecedor gera de crédito e onde trocar de fornecedor baixa o custo.</li>}
            {origem && loja.produtos?.length ? <li><strong>Preço e margem.</strong> Como fica a margem de cada produto mantendo o preço ou repassando o tributo.</li> : null}
          </ul>
        </div>
      )}
      <label className="trib-ciencia">
        <input type="checkbox" checked={ciente} onChange={(ev) => setCiente(ev.target.checked)}/>
        <span>Entendo que esta é uma simulação para fins de orientação inicial e que ela não substitui o contador nem a consultoria do Sebrae.</span>
      </label>
      <button type="button" className="button button-primary" disabled={!ciente} onClick={iniciar}>Fazer simulação<ArrowRight size={16} aria-hidden="true"/></button>
    </section>
  );
}

function Progresso({ passo }: { passo: number }) {
  return (
    <nav className="trib-progresso" aria-label="Progresso da simulação">
      <div className="trib-progresso-barra" role="progressbar" aria-valuemin={1} aria-valuemax={4} aria-valuenow={passo} aria-valuetext={`Passo ${passo} de 4: ${PASSOS[passo - 1]}`}>
        <span style={{ width: `${(passo / 4) * 100}%` }}/>
      </div>
      <ol>
        {PASSOS.map((nome, i) => <li key={nome} data-estado={i + 1 < passo ? 'feito' : i + 1 === passo ? 'atual' : 'pendente'} aria-current={i + 1 === passo ? 'step' : undefined}><span>{i + 1}</span>{nome}</li>)}
      </ol>
    </nav>
  );
}

// ---------- Campos ----------

type PropsPasso = { f: Form; mudar: <K extends keyof Form>(campo: K, valor: Form[K]) => void; erros: Record<string, string> };

function SeloNotas({ estado, alterado }: { estado: EstadoNota; alterado?: boolean }) {
  if (!estado) return null;
  return estado === 'editando' && alterado
    ? <span className="trib-selo-notas" data-alterado="true"><Pencil size={11} aria-hidden="true"/>Alterado por você</span>
    : <span className="trib-selo-notas"><FileText size={12} aria-hidden="true"/>Das suas notas</span>;
}

/** Botão ao lado de uma resposta que veio das notas: destrava para editar ou volta ao valor das notas. */
function BotaoNota({ estado, rotulo, alterar, restaurar, foco }: { estado: EstadoNota; rotulo: string; alterar: () => void; restaurar: () => void; foco?: string }) {
  if (estado === 'nota') {
    return <button type="button" className="trib-botao-nota" onClick={() => { alterar(); if (foco) requestAnimationFrame(() => document.getElementById(foco)?.focus()); }} aria-label={`Alterar ${rotulo}`}><Pencil size={14} aria-hidden="true"/>Alterar</button>;
  }
  if (estado === 'editando') {
    return <button type="button" className="trib-botao-nota" data-tipo="restaurar" onClick={restaurar} aria-label={`Usar o valor das notas em ${rotulo}`}><RotateCcw size={14} aria-hidden="true"/>Usar valor das notas</button>;
  }
  return null;
}

/** De onde vem um número que a Prisma tirou das notas: resumo de uma linha, detalhe ao abrir. */
function OrigemNota({ resumo, children }: { resumo: string; children: ReactNode }) {
  return (
    <details className="trib-origem">
      <summary><FileText size={14} aria-hidden="true"/><span><strong>De onde vem:</strong> {resumo}</span></summary>
      <div>{children}</div>
    </details>
  );
}

function Campo({ id, rotulo, valor, aoMudar, unidade, dica, erro, largura, chaveNota, trava, origem }: {
  id: string; rotulo: string; valor: string; aoMudar: (v: string) => void; unidade: 'R$' | '%'; dica?: ReactNode; erro?: string; largura?: 'curta';
  chaveNota?: string; trava?: Trava; origem?: { resumo: string; detalhe: ReactNode };
}) {
  const estado = chaveNota && trava ? trava.estado(chaveNota) : null;
  const travado = estado === 'nota';
  return (
    <div className="trib-campo" data-largura={largura} data-nota={estado ?? undefined}>
      <label htmlFor={id}>{rotulo}<SeloNotas estado={estado} alterado={chaveNota ? valor !== trava?.valorNota(chaveNota) : false}/></label>
      <div className="trib-campo-linha">
        <div className="trib-entrada" data-unidade={unidade} data-travado={travado || undefined}>
          {unidade === 'R$' && <span aria-hidden="true">R$</span>}
          <input id={id} inputMode="decimal" autoComplete="off" value={valor} readOnly={travado} onChange={(ev) => aoMudar(ev.target.value)} aria-invalid={!!erro} aria-describedby={dica ? `${id}-dica` : undefined}/>
          {unidade === '%' && <span aria-hidden="true">%</span>}
        </div>
        {chaveNota && trava && <BotaoNota estado={estado} rotulo={rotulo} alterar={() => trava.alterar(chaveNota)} restaurar={() => trava.restaurar(chaveNota)} foco={id}/>}
      </div>
      {estado && origem && <OrigemNota resumo={origem.resumo}>{origem.detalhe}</OrigemNota>}
      {dica && <p id={`${id}-dica`} className="trib-dica">{dica}</p>}
    </div>
  );
}

function Opcoes<T extends string>({ nome, legenda, valor, opcoes, aoMudar, erro }: { nome: string; legenda: string; valor: T | null; opcoes: { valor: T; rotulo: string; dica?: string }[]; aoMudar: (v: T) => void; erro?: string }) {
  return (
    <fieldset className="trib-opcoes" aria-invalid={!!erro}>
      <legend>{legenda}</legend>
      <div>
        {opcoes.map((o) => (
          <label key={o.valor} data-marcado={valor === o.valor}>
            <input type="radio" name={nome} checked={valor === o.valor} onChange={() => aoMudar(o.valor)}/>
            <span><strong>{o.rotulo}</strong>{o.dica && <small>{o.dica}</small>}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function ListaErros({ erros }: { erros: Record<string, string> }) {
  const lista = Object.values(erros);
  if (!lista.length) return null;
  return (
    <div className="trib-erros" role="alert">
      <CircleAlert size={18} aria-hidden="true"/>
      <ul>{lista.map((e) => <li key={e}>{e}</li>)}</ul>
    </div>
  );
}

function Aviso({ children, tom = 'info' }: { children: ReactNode; tom?: 'info' | 'atencao' }) {
  return <div className="trib-aviso" data-tom={tom}>{tom === 'atencao' ? <CircleAlert size={17} aria-hidden="true"/> : <Info size={17} aria-hidden="true"/>}<div>{children}</div></div>;
}

// ---------- Passo 1 ----------

function Passo1({ f, mudar, erros }: PropsPasso) {
  return <>
    <Opcoes nome="optante" legenda="A empresa recolhe pelo Simples Nacional?" valor={f.optante} erro={erros.optante} aoMudar={(v) => mudar('optante', v)}
      opcoes={[{ valor: 'SIM', rotulo: 'Sim' }, { valor: 'NAO', rotulo: 'Não', dica: 'Lucro Presumido ou Lucro Real' }]}/>
    {f.optante === 'SIM' && (
      <Opcoes nome="porte" legenda="Qual é o porte da empresa?" valor={f.porte} erro={erros.porte} aoMudar={(v) => mudar('porte', v)}
        opcoes={[
          { valor: 'ME', rotulo: 'Microempresa (ME)', dica: `Receita de até ${moeda(LIMITE_ME)} em 12 meses` },
          { valor: 'EPP', rotulo: 'Empresa de pequeno porte (EPP)', dica: `Receita de até ${moeda(LIMITE_EPP)} em 12 meses` },
          { valor: 'MEI', rotulo: 'Microempreendedor individual (MEI)' },
        ]}/>
    )}
  </>;
}

// ---------- Passo 2 ----------

function Passo2({ f, mudar, erros, novoId, resultado, entrada }: PropsPasso & { novoId: () => number; resultado: Resultado; entrada: Entrada }) {
  const atualizar = (id: number, campos: Partial<AtividadeForm>) => mudar('atividades', f.atividades.map((a) => (a.id === id ? { ...a, ...campos } : a)));
  const alertaPorte = alertasCoerencia(entrada, resultado.rbt12, resultado.fatorR).filter((a) => a.tipo === 'porte' || a.tipo === 'escopo');
  const temServico = f.atividades.some((a) => a.anexo === 'III');
  return <>
    <p className="trib-ajuda">Informe cada atividade da empresa com o anexo do Simples e o faturamento mensal médio. A receita de 12 meses (RBT12) é a soma dos faturamentos mensais multiplicada por 12.</p>
    <datalist id="trib-cnaes">{CNAES_COMUNS.map((c) => <option key={c.codigo} value={`${c.codigo} ${c.descricao}`}/>)}</datalist>
    <div className="trib-atividades">
      {f.atividades.map((a, i) => {
        const sugerido = CNAES_COMUNS.find((c) => a.cnae.startsWith(c.codigo));
        return (
          <fieldset key={a.id} className="trib-atividade">
            <legend>Atividade {i + 1}</legend>
            <div className="trib-campo trib-campo-largo">
              <label htmlFor={`cnae-${a.id}`}>CNAE <span className="trib-opcional">opcional</span></label>
              <div className="trib-entrada">
                <input id={`cnae-${a.id}`} list="trib-cnaes" placeholder="Busque por código ou descrição" value={a.cnae} autoComplete="off"
                  onChange={(ev) => {
                    const cnae = ev.target.value;
                    const achado = CNAES_COMUNS.find((c) => cnae.startsWith(c.codigo));
                    atualizar(a.id, achado ? { cnae, anexo: achado.anexo } : { cnae });
                  }}/>
              </div>
              {sugerido && <p className="trib-dica">Anexo sugerido para este CNAE: {sugerido.anexo}. Confira com seu contador.</p>}
            </div>
            <div className="trib-campo">
              <label htmlFor={`anexo-${a.id}`}>Anexo do Simples</label>
              <div className="trib-entrada">
                <select id={`anexo-${a.id}`} value={a.anexo} onChange={(ev) => atualizar(a.id, { anexo: ev.target.value as Anexo })}>
                  {(Object.keys(ANEXOS) as Anexo[]).map((k) => <option key={k} value={k}>{ANEXOS[k].nome}</option>)}
                </select>
              </div>
            </div>
            <Campo id={`faturamento-${a.id}`} rotulo="Faturamento mensal" unidade="R$" valor={a.faturamento} erro={erros[`faturamento-${a.id}`] ?? erros.faturamento} aoMudar={(v) => atualizar(a.id, { faturamento: v })}/>
            {f.atividades.length > 1 && (
              <button type="button" className="trib-botao-icone" onClick={() => mudar('atividades', f.atividades.filter((x) => x.id !== a.id))} aria-label={`Remover atividade ${i + 1}`}><Trash2 size={16} aria-hidden="true"/></button>
            )}
          </fieldset>
        );
      })}
    </div>
    <button type="button" className="trib-adicionar" onClick={() => mudar('atividades', [...f.atividades, { id: novoId(), cnae: '', anexo: 'I', faturamento: '' }])}><Plus size={16} aria-hidden="true"/>Adicionar atividade</button>

    <Campo id="folha" rotulo="Folha de pagamento mensal" unidade="R$" valor={f.folha} erro={erros.folha} aoMudar={(v) => mudar('folha', v)} largura="curta"
      dica={temServico && resultado.fatorR != null ? `Fator R: ${pct(resultado.fatorR * 100)}. Ele só conta nas atividades de serviço do Anexo III.` : 'Usada só no Fator R, para atividades de serviço do Anexo III.'}/>

    {alertaPorte.map((a) => <Aviso key={a.texto} tom="atencao">{a.texto}</Aviso>)}
  </>;
}

// ---------- Linhas com alíquota reduzida (passos 3 e 4) ----------

function LinhasReduzidas({ id, linhas, aoMudar, novoId, valorBase, rotuloValor, erros, rotuloAdicionar, prefixoNota, trava }: {
  id: string; linhas: LinhaForm[]; aoMudar: (l: LinhaForm[]) => void; novoId: () => number; valorBase: number; rotuloValor: string;
  erros: Record<string, string>; rotuloAdicionar: string; prefixoNota?: 'compras' | 'vendas'; trava?: Trava;
}) {
  const estadoDe = (l: LinhaForm) => (prefixoNota && trava ? trava.estado(`${prefixoNota}-linha-${l.id}`) : null);
  const removidas = prefixoNota && trava
    ? trava.linhasNota(prefixoNota).filter((k) => !linhas.some((l) => `${prefixoNota}-linha-${l.id}` === k))
    : [];
  const usados = new Set(linhas.map((l) => l.tipo));
  const livres = (Object.keys(REDUCOES) as CodigoReducao[]).filter((t) => !usados.has(t));
  const soma = linhas.reduce((s, l) => s + valido(lerNumero(l.percentual)), 0);
  const atualizar = (lid: number, campos: Partial<LinhaForm>) => aoMudar(linhas.map((l) => (l.id === lid ? { ...l, ...campos } : l)));
  return (
    <div className="trib-linhas">
      {linhas.length > 0 && (
        <table className="trib-tabela">
          <thead><tr><th scope="col">Tipo</th><th scope="col">Redução</th><th scope="col">Percentual</th><th scope="col" className="num">{rotuloValor}</th><th scope="col"><span className="trib-sr">Ações</span></th></tr></thead>
          <tbody>
            {linhas.map((l, i) => {
              const r = REDUCOES[l.tipo];
              const v = lerNumero(l.percentual);
              const estado = estadoDe(l);
              const chave = `${prefixoNota}-linha-${l.id}`;
              const travada = estado === 'nota';
              return (
                <tr key={l.id} data-nota={estado ?? undefined}>
                  <td>
                    <label className="trib-sr" htmlFor={`${id}-tipo-${l.id}`}>Tipo da linha {i + 1}</label>
                    <select id={`${id}-tipo-${l.id}`} value={l.tipo} disabled={travada} onChange={(ev) => atualizar(l.id, { tipo: ev.target.value as CodigoReducao })}>
                      {[l.tipo, ...livres].map((t) => <option key={t} value={t}>{REDUCOES[t].nome}</option>)}
                    </select>
                    <small>Ex.: {r.exemplo}{!r.conferido && '. Percentual a conferir na LC 214/2025'}</small>
                    <SeloNotas estado={estado} alterado={estado ? `${l.tipo}|${l.percentual}` !== trava?.valorNota(chave) : false}/>
                  </td>
                  <td>{r.reducao === 100 ? 'Alíquota zero' : `${pct(r.reducao)} de redução`}</td>
                  <td>
                    <label className="trib-sr" htmlFor={`${id}-pct-${l.id}`}>Percentual da linha {i + 1}</label>
                    <div className="trib-entrada trib-entrada-mini" data-unidade="%" data-travado={travada || undefined}>
                      <input id={`${id}-pct-${l.id}`} inputMode="decimal" value={l.percentual} readOnly={travada} aria-invalid={!!erros[`${id}-${l.id}`]} onChange={(ev) => atualizar(l.id, { percentual: ev.target.value })}/>
                      <span aria-hidden="true">%</span>
                    </div>
                  </td>
                  <td className="num">{Number.isFinite(v) ? moeda((valorBase * v) / 100) : 'Valor inválido'}</td>
                  <td>
                    <div className="trib-acoes-linha">
                      {estado && trava && <BotaoNota estado={estado} rotulo={r.nome} alterar={() => trava.alterar(chave)} restaurar={() => trava.restaurar(chave)} foco={`${id}-pct-${l.id}`}/>}
                      {!travada && <button type="button" className="trib-botao-icone" onClick={() => aoMudar(linhas.filter((x) => x.id !== l.id))} aria-label={`Remover ${r.nome}`}><Trash2 size={16} aria-hidden="true"/></button>}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr><th scope="row">Tributação integral</th><td/><td>{pct(Math.max(0, 100 - soma))}</td><td className="num">{moeda((valorBase * Math.max(0, 100 - soma)) / 100)}</td><td/></tr>
          </tfoot>
        </table>
      )}
      {removidas.length > 0 && trava && (
        <button type="button" className="trib-botao-nota" data-tipo="restaurar" onClick={() => removidas.forEach((k) => trava.restaurar(k))}>
          <RotateCcw size={14} aria-hidden="true"/>Restaurar {removidas.length === 1 ? 'a linha removida' : `${removidas.length} linhas removidas`} das notas
        </button>
      )}
      {livres.length > 0 && (
        <button type="button" className="trib-adicionar" onClick={() => aoMudar([...linhas, { id: novoId(), tipo: livres[0], percentual: '' }])}><Plus size={16} aria-hidden="true"/>{rotuloAdicionar}</button>
      )}
      {linhas.length === 0 && <p className="trib-dica">Sem linhas, tudo entra na tributação integral.</p>}
    </div>
  );
}

// ---------- Passo 3 ----------

function Passo3({ f, mudar, erros, novoId, resultado, origem, faturamentoMensal, linkNotas, trava }: PropsPasso & { novoId: () => number; resultado: Resultado; origem: OrigemNotas | null; faturamentoMensal?: number; linkNotas?: string; trava: Trava }) {
  const simplesPct = lerNumero(f.fornecedorSimples);
  const r = origem?.resumo;
  return <>
    {r && <CabecalhoNotas resumo={r} linkNotas={linkNotas} texto='As respostas com "Das suas notas" foram calculadas com essas notas e ficam travadas. Use "Alterar" para mudar um valor.'/>}
    <Campo id="compras" rotulo="Quanto do faturamento vai para compras de mercadorias e insumos?" unidade="%" valor={f.compras} erro={erros.compras} aoMudar={(v) => mudar('compras', v)} largura="curta"
      chaveNota="compras" trava={trava}
      origem={r ? { resumo: origemCompras(r, faturamentoMensal), detalhe: <DetalheCompras resumo={r} faturamentoMensal={faturamentoMensal}/> } : undefined}
      dica={`Equivale a ${moeda(resultado.comprasAnuais)} por ano.`}/>
    <Campo id="fornecedorSimples" rotulo="Quanto das compras vem de fornecedores do Simples tradicional?" unidade="%" valor={f.fornecedorSimples} erro={erros.fornecedorSimples} aoMudar={(v) => mudar('fornecedorSimples', v)} largura="curta"
      chaveNota="fornecedorSimples" trava={trava}
      origem={r ? { resumo: origemFornecedores(r), detalhe: <DetalheFornecedores resumo={r}/> } : undefined}
      dica="Essas compras geram crédito limitado ao que o fornecedor recolheu no DAS. As demais são de fornecedores do regime regular ou do Simples híbrido."/>
    {simplesPct > 0 && (
      <Campo id="creditoSimples" rotulo="Crédito estimado de compra de fornecedor do Simples" unidade="%" valor={f.creditoSimples} erro={erros.creditoSimples} aoMudar={(v) => mudar('creditoSimples', v)} largura="curta"
        chaveNota="creditoSimples" trava={trava}
        origem={r?.creditoFornecedorSimplesPercentual != null ? {
          resumo: `Percentual de CBS informado em ${r.notasComCreditoSimples} notas de fornecedores do Simples`,
          detalhe: <p>Média dos percentuais de crédito de CBS das notas, ponderada pelo valor das compras de cada fornecedor do Simples. Resultado: {pct(r.creditoFornecedorSimplesPercentual, 4)}.</p>,
        } : undefined}
        dica={r?.creditoFornecedorSimplesPercentual != null
          ? 'Preenchido com os dados fiscais das notas. Use “Alterar” para ajustar o percentual nesta simulação.'
          : `Estimativa editável: ${pct(ALIQUOTA_FORNECEDOR_SIMPLES)} × ${pct(PARCELA_CBS_DAS_FORNECEDOR)} = ${pct(CREDITO_FORNECEDOR_SIMPLES_PADRAO, 4)}. Usada quando as notas não informam esse percentual.`}/>
    )}
    <div className="trib-secao-campo">
      <h3>Compras com alíquota reduzida</h3>
      <p className="trib-ajuda">{r ? 'Classificadas pelo NCM de cada item das notas.' : 'Informe que parte das compras tem redução de IBS e CBS.'} O que faltar para 100% entra na tributação integral.</p>
      {r && <OrigemNota resumo={origemReduzidas(r)}><DetalheReduzidas resumo={r}/></OrigemNota>}
      <LinhasReduzidas id="comprasReduzidas" linhas={f.comprasReduzidas} aoMudar={(l) => mudar('comprasReduzidas', l)} novoId={novoId} valorBase={resultado.comprasAnuais} rotuloValor="Compras por ano" erros={erros} rotuloAdicionar="Adicionar tipo de compra" prefixoNota="compras" trava={trava}/>
    </div>
  </>;
}

// ---------- Passo 4 ----------

function Passo4({ f, mudar, erros, novoId, resultado, origem, origemVendasEmpresas, trava, linkNotas }: PropsPasso & { novoId: () => number; resultado: Resultado; origem: OrigemNotas | null; origemVendasEmpresas: ResumoVendasEmpresas | null; trava: Trava; linkNotas?: string }) {
  const a27 = aliquotasDoAno(2027);
  const posTransicao = CBS_REFERENCIA[2027] + IBS_REFERENCIA;
  return <>
    {origem?.vendas && <CabecalhoNotas resumo={origem.resumo} linkNotas={linkNotas} texto='As vendas com regra própria foram estimadas com essas notas e os preços de venda cadastrados. Use "Alterar" para mudar um valor.'/>}
    <Campo id="vendasEmpresas" rotulo="Quanto das vendas é para empresas (CNPJ)?" unidade="%" valor={f.vendasEmpresas} erro={erros.vendasEmpresas} aoMudar={(v) => mudar('vendasEmpresas', v)} largura="curta"
      chaveNota="vendasEmpresas" trava={trava}
      origem={origemVendasEmpresas ? {
        resumo: `${moeda(origemVendasEmpresas.totalEmpresas)} vendidos para CNPJ de ${moeda(origemVendasEmpresas.total)} em vendas`,
        detalhe: <dl className="trib-origem-conta">
          <div><dt>Notas de saída</dt><dd>{origemVendasEmpresas.quantidadeNotas} notas de venda</dd></div>
          <div><dt>Vendas para empresas (CNPJ)</dt><dd>{moeda(origemVendasEmpresas.totalEmpresas)}</dd></div>
          <div><dt>Total vendido</dt><dd>{moeda(origemVendasEmpresas.total)}</dd></div>
          <div><dt>Participação das empresas</dt><dd>{pct(origemVendasEmpresas.percentual)}</dd></div>
        </dl>,
      } : undefined}
      dica="Entra como contexto: no híbrido, o cliente empresa aproveita crédito maior."/>
    <div className="trib-secao-campo">
      <h3>Vendas com regra própria</h3>
      <p className="trib-ajuda">Cesta básica, hortícolas, medicamentos e outros itens com alíquota reduzida, em percentual da receita. O restante segue a regra geral.</p>
      {origem?.vendas && <OrigemNota resumo={origemVendas(origem.vendas)}><DetalheVendas vendas={origem.vendas}/></OrigemNota>}
      <LinhasReduzidas id="vendasReduzidas" linhas={f.vendasReduzidas} aoMudar={(l) => mudar('vendasReduzidas', l)} novoId={novoId} valorBase={resultado.receitaAnual} rotuloValor="Receita por ano" erros={erros} rotuloAdicionar="Adicionar tipo de venda" prefixoNota="vendas" trava={trava}/>
    </div>
    <Aviso>
      Regra geral em 2027: CBS de {pct(a27.cbs)} e IBS de {pct(a27.ibs)}, somando {pct(a27.cbs + a27.ibs)}. Depois da transição, a soma estimada fica perto de {pct(posTransicao)} (CBS de {pct(CBS_REFERENCIA[2027])} do TCU e IBS de {pct(IBS_REFERENCIA)} do Comitê Gestor), ou {pct(CENARIO_CGIBS.total)} no cenário do próprio Comitê Gestor. São estimativas de órgãos diferentes: servem só como cenário.
    </Aviso>
    <Opcoes nome="tratamento" legenda="Como você vai tratar o preço no Simples híbrido?" valor={f.tratamento} aoMudar={(v) => mudar('tratamento', v)}
      opcoes={[
        { valor: 'MANTER', rotulo: 'Manter o preço final', dica: 'CBS e IBS ficam embutidos no preço. A base de cálculo é a receita dividida por 1 + alíquota, porque IBS e CBS não integram a própria base.' },
        { valor: 'REPASSAR', rotulo: 'Repassar o tributo ao cliente', dica: 'CBS e IBS são somados ao preço. A base de cálculo é a receita informada.' },
      ]}/>
  </>;
}

// ---------- Resumo em tempo real ----------

function ResumoTempoReal({ passo, f, resultado, origem }: { passo: number; f: Form; resultado: Resultado; origem: OrigemNotas | null }) {
  const a = resultado.anos[0];
  const credito = a.hibrido.cbs.credito + a.hibrido.ibs.credito;
  const temReceita = resultado.rbt12 > 0;
  const atividade = resultado.atividades[0];
  return (
    <aside className="trib-cartao trib-resumo" aria-labelledby="trib-resumo-titulo">
      <h2 id="trib-resumo-titulo">Resumo em tempo real</h2>
      <p className="trib-dica">Atualiza a cada resposta. Valores de 2027.</p>
      <dl>
        <div><dt>Porte</dt><dd>{f.porte === 'ME' ? 'Microempresa' : f.porte === 'EPP' ? 'Empresa de pequeno porte' : f.porte === 'MEI' ? 'MEI' : 'A informar'}</dd></div>
        <div><dt>Receita de 12 meses</dt><dd>{temReceita ? moeda(resultado.rbt12) : 'A informar'}</dd></div>
        {temReceita && resultado.atividades.length === 1 && <div><dt>Faixa e alíquota efetiva</dt><dd>Faixa {atividade.faixa}, {pct(atividade.aliquotaEfetiva, 4)}</dd></div>}
        {temReceita && <div><dt>Simples tradicional</dt><dd>{moeda(a.tradicional.total)}</dd></div>}
        {temReceita && passo >= 3 && <div><dt>Crédito das compras</dt><dd>{moeda(credito)}</dd></div>}
        {temReceita && passo >= 3 && <div><dt>Simples híbrido</dt><dd>{moeda(a.hibrido.total)}</dd></div>}
        {temReceita && passo >= 3 && <div className="trib-resumo-destaque"><dt>Diferença do híbrido</dt><dd>{a.diferenca > 0 ? '+' : ''}{moeda(a.diferenca)}</dd></div>}
      </dl>
      {temReceita && passo === 3 && <p className="trib-dica">O híbrido ainda considera todas as vendas na regra geral. Ajuste no passo 4.</p>}
      {origem && (
        <div className="trib-resumo-fonte">
          <FileText size={16} aria-hidden="true"/>
          <div><strong>Dados das notas fiscais</strong><span>{origem.resumo.quantidadeNotas} NF-e, {origem.resumo.quantidadeFornecedores} fornecedores, {periodoNotas(origem.resumo)}</span></div>
        </div>
      )}
    </aside>
  );
}

// ---------- Encerramento ----------

function Encerramento({ titulo, children, voltar, refazer }: { titulo: string; children: ReactNode; voltar: () => void; refazer: () => void }) {
  return (
    <section className="trib-cartao trib-encerramento" aria-labelledby="trib-encerramento-titulo">
      <h2 id="trib-encerramento-titulo">{titulo}</h2>
      {children}
      <div className="trib-navegacao">
        <button type="button" className="button button-secondary" onClick={voltar}><ArrowLeft size={16} aria-hidden="true"/>Voltar ao perfil</button>
        <button type="button" className="button button-secondary" onClick={refazer}><RotateCcw size={16} aria-hidden="true"/>Recomeçar</button>
      </div>
    </section>
  );
}

// ---------- Resultado ----------

const NOME_OPCAO = { TRADICIONAL: 'Simples tradicional', HIBRIDO: 'Simples híbrido' } as const;

function TelaResultado({ f, entrada, resultado, editar, refazer, dadosLoja, origem, linkProduto, linkNotas }: {
  f: Form; entrada: Entrada; resultado: Resultado; editar: () => void; refazer: () => void;
  dadosLoja?: DadosLoja; origem: OrigemNotas | null; linkProduto?: (id: string) => string; linkNotas?: string;
}) {
  const a = resultado.anos[0];
  const prazo = prazoNaData(new Date());
  const r = resultado.recomendada;
  const saldo = a.hibrido.cbs.saldoCredor + a.hibrido.ibs.saldoCredor;
  const posTransicao = CBS_REFERENCIA[2027] + IBS_REFERENCIA;
  const creditoAlterado = 'creditoSimples' in f.notas
    ? f.editando.includes('creditoSimples') && f.creditoSimples !== f.notas.creditoSimples
    : f.creditoSimples !== numeroBr(CREDITO_FORNECEDOR_SIMPLES_PADRAO, 4);
  const fonteCreditoSimples = creditoAlterado ? 'Alterado por você nesta simulação'
    : 'creditoSimples' in f.notas ? 'Notas fiscais de compra da loja (dados demonstrativos)' : FONTE_CREDITO_SIMPLES.fonte;
  const reducoesNaoConferidas = [...entrada.comprasReduzidas, ...entrada.vendasReduzidas].map((l) => l.tipo).filter((t, i, lista) => !REDUCOES[t].conferido && lista.indexOf(t) === i);
  const titulo = r === 'EMPATE' ? 'Com esses números, as duas opções custam o mesmo em 2027' : `Com esses números, o ${NOME_OPCAO[r]} sai mais barato em 2027`;
  const frase = Math.abs(a.diferenca) < 0.005
    ? 'Optando pelo híbrido, você pagaria o mesmo valor em 2027.'
    : `Optando pelo híbrido, você pagaria ${moeda(Math.abs(a.diferenca))} a ${a.diferenca > 0 ? 'mais' : 'menos'} em 2027.`;

  return (
    <section className="trib-resultado" aria-labelledby="trib-resultado-titulo">
      <header className="trib-cartao trib-resultado-topo">
        {r !== 'EMPATE' && <span className="trib-selo">Menor imposto em 2027: {NOME_OPCAO[r]}</span>}
        <h2 id="trib-resultado-titulo">{titulo}</h2>
        <p>{frase} {origem ? `Estimativa com o faturamento da ${dadosLoja?.nome ?? 'loja'} e as notas fiscais de compra.` : 'Estimativa educativa com os números que você informou.'}</p>
        {origem && <FaixaNotas resumo={origem.resumo} linkNotas={linkNotas}/>}
      </header>

      <div className="trib-prazo trib-cartao" data-situacao={prazo.situacao}>
        <CalendarClock size={20} aria-hidden="true"/>
        <div>
          <strong>{prazo.titulo}</strong>
          <p>{prazo.texto} A opção vale por semestre, não por ano.</p>
          <p className="trib-fonte">Fonte: {FONTE_PRAZOS.fonte}, consulta em {FONTE_PRAZOS.consulta}. <a href={PORTAL_SIMPLES} target="_blank" rel="noopener noreferrer">Portal do Simples Nacional<ExternalLink size={13} aria-hidden="true"/></a></p>
        </div>
      </div>

      {resultado.alertas.length > 0 && (
        <div className="trib-alertas" aria-label="Alertas de coerência">
          {resultado.alertas.map((al) => <Aviso key={al.texto} tom="atencao">{al.texto}</Aviso>)}
        </div>
      )}

      <div className="trib-cartoes">
        {(['TRADICIONAL', 'HIBRIDO'] as const).map((op) => {
          const total = op === 'TRADICIONAL' ? a.tradicional.total : a.hibrido.total;
          const efetiva = op === 'TRADICIONAL' ? resultado.aliquotaEfetivaTradicional : resultado.aliquotaEfetivaHibrido;
          return (
            <article key={op} className="trib-cartao trib-opcao" data-melhor={r === op}>
              <h3>{NOME_OPCAO[op]}</h3>
              <p className="trib-dica">{op === 'TRADICIONAL' ? 'IBS e CBS dentro do DAS' : 'IBS e CBS por fora do DAS, com crédito das compras'}</p>
              <strong className="trib-valor">{moeda(total)}<small> por ano</small></strong>
              <dl>
                <div><dt>Por mês</dt><dd>{moeda(total / 12)}</dd></div>
                <div><dt>Alíquota efetiva sobre a receita</dt><dd>{pct(efetiva)}</dd></div>
              </dl>
            </article>
          );
        })}
      </div>
      <p className="trib-frase">{frase}</p>

      <section className="trib-cartao" aria-labelledby="trib-comparativo">
        <h3 id="trib-comparativo">Comparativo detalhado de 2027</h3>
        <div className="trib-rolagem">
          <table className="trib-tabela">
            <thead><tr><th scope="col">Composição</th><th scope="col" className="num">Simples tradicional</th><th scope="col" className="num">Simples híbrido</th></tr></thead>
            <tbody>
              <tr><th scope="row">IRPJ, CSLL, CPP e IPI no DAS</th><td className="num">{moeda(a.tradicional.demais)}</td><td className="num">{moeda(a.hibrido.demais)}</td></tr>
              <tr><th scope="row">ICMS ou ISS no DAS</th><td className="num">{moeda(a.tradicional.icmsIssDentro)}</td><td className="num">{moeda(a.hibrido.icmsIssDentro)}</td></tr>
              <tr><th scope="row">CBS dentro do DAS (parcela de PIS e Cofins)</th><td className="num">{moeda(a.tradicional.cbsDentro)}</td><td className="num">Sai do DAS</td></tr>
              <tr className="trib-subtotal"><th scope="row">DAS</th><td className="num">{moeda(a.tradicional.das)}</td><td className="num">{moeda(a.hibrido.dasResidual)}</td></tr>
              <tr><th scope="row">Débito de CBS nas vendas ({pct(a.aliquotas.cbs)})</th><td className="num">No DAS</td><td className="num">{moeda(a.hibrido.cbs.debito)}</td></tr>
              <tr><th scope="row">Crédito de CBS das compras</th><td className="num">Sem crédito</td><td className="num">{abatimento(a.hibrido.cbs.credito)}</td></tr>
              <tr><th scope="row">CBS a pagar</th><td className="num">No DAS</td><td className="num">{moeda(a.hibrido.cbs.aPagar)}</td></tr>
              <tr><th scope="row">Débito de IBS nas vendas ({pct(a.aliquotas.ibs)})</th><td className="num">No DAS</td><td className="num">{moeda(a.hibrido.ibs.debito)}</td></tr>
              <tr><th scope="row">Crédito de IBS das compras</th><td className="num">Sem crédito</td><td className="num">{abatimento(a.hibrido.ibs.credito)}</td></tr>
              <tr><th scope="row">IBS a pagar</th><td className="num">No DAS</td><td className="num">{moeda(a.hibrido.ibs.aPagar)}</td></tr>
            </tbody>
            <tfoot><tr><th scope="row">Total em 2027</th><td className="num">{moeda(a.tradicional.total)}</td><td className="num">{moeda(a.hibrido.total)}</td></tr></tfoot>
          </table>
        </div>
        {saldo > 0 && (
          <Aviso>Saldo credor de {moeda(saldo)}: o crédito das compras passou do débito das vendas. Ele pode abater CBS e IBS de períodos seguintes, mas não é dinheiro em conta e não reduz o DAS.</Aviso>
        )}
        {entrada.vendasEmpresas > 0 && (
          <Aviso>{pct(entrada.vendasEmpresas)} das suas vendas são para empresas. No híbrido, o cliente empresa aproveita o crédito de CBS e IBS pelas regras gerais. No tradicional, o crédito dele fica limitado ao valor que você recolhe no DAS. Isso pode pesar na negociação com esses clientes, além do imposto calculado aqui.</Aviso>
        )}
      </section>

      <PontoDeVirada entrada={entrada}/>
      {dadosLoja?.notas?.length ? <CreditoFornecedores notas={dadosLoja.notas} entrada={entrada}/> : null}
      {dadosLoja?.notas?.length && dadosLoja.produtos?.length ? <PrecoMargem produtos={dadosLoja.produtos} notas={dadosLoja.notas} resultado={resultado} entrada={entrada} linkProduto={linkProduto}/> : null}

      <section className="trib-cartao" aria-labelledby="trib-projecao">
        <h3 id="trib-projecao">Projeção de 2027 a 2033</h3>
        <p className="trib-dica">Mesma receita e mesmas compras em todos os anos. A partir de 2029, ICMS e ISS caem e o IBS sobe, até a troca completa em 2033.</p>
        <div className="trib-rolagem">
          <table className="trib-tabela">
            <thead><tr><th scope="col">Ano</th><th scope="col">CBS e IBS do ano</th><th scope="col" className="num">Simples tradicional</th><th scope="col" className="num">Simples híbrido</th><th scope="col" className="num">Diferença do híbrido</th></tr></thead>
            <tbody>
              {resultado.anos.map((ano) => (
                <tr key={ano.ano}>
                  <th scope="row">{ano.ano}{ano.ano >= 2029 && <span className="trib-marca">a confirmar</span>}</th>
                  <td>CBS {pct(ano.aliquotas.cbs)}, IBS {pct(ano.aliquotas.ibs)}</td>
                  <td className="num">{moeda(ano.tradicional.total)}</td>
                  <td className="num">{moeda(ano.hibrido.total)}</td>
                  <td className="num">{ano.diferenca > 0 ? '+' : ''}{moeda(ano.diferenca)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="trib-nota">De 2029 em diante, os valores dependem de alíquotas que ainda não foram fixadas: as alíquotas de referência do IBS para 2029 a 2033 ainda serão fixadas pelo Senado. Depois da transição, a soma de CBS e IBS estimada fica perto de {pct(posTransicao)} (CBS de {pct(CBS_REFERENCIA[2027])} do TCU e IBS de {pct(IBS_REFERENCIA)} do Comitê Gestor); no cenário do próprio Comitê Gestor, {pct(CENARIO_CGIBS.total)} (IBS de {pct(CENARIO_CGIBS.ibs)} e CBS de {pct(CENARIO_CGIBS.cbs)}).</p>
      </section>

      <section className="trib-cartao trib-como" aria-labelledby="trib-como">
        <h3 id="trib-como">Como calculamos</h3>
        <h4>Premissas</h4>
        <ul>
          <li>Receita de 12 meses (RBT12) = soma dos faturamentos mensais × 12. Cada ano da projeção repete essa receita.</li>
          <li>Alíquota efetiva do Simples = (RBT12 × alíquota nominal menos a parcela a deduzir) ÷ RBT12, sem arredondar etapas internas. Só o valor exibido é arredondado ao centavo.</li>
          <li>No híbrido, a parcela de PIS e Cofins sai do DAS, e CBS e IBS passam a ser apurados por fora, com crédito das compras.</li>
          <li>{entrada.tratamentoPreco === 'MANTER'
            ? `Preço final mantido: CBS e IBS ficam embutidos, e a base de cálculo é a receita dividida por 1 + alíquota do ano (em 2027, por ${numeroBr(1 + (a.aliquotas.cbs + a.aliquotas.ibs) / 100, 4)}). A mesma regra vale para as compras.`
            : 'Tributo repassado ao cliente: a base de cálculo é a receita informada. A mesma regra vale para as compras.'}</li>
          <li>CBS a pagar = débito menos crédito, nunca abaixo de zero. O excedente aparece como saldo credor.</li>
          <li>Nas compras de fornecedores do Simples tradicional ({pct(entrada.comprasFornecedorSimples)} das compras), a simulação híbrida usa crédito de CBS de {pct(entrada.creditoFornecedorSimples, 4)}, ajustado pelas reduções das compras. Fonte: {fonteCreditoSimples}. No tradicional, não há crédito próprio de IBS/CBS.</li>
          <li>Vendas para empresas entram só como contexto e não mudam o valor calculado.</li>
        </ul>

        <h4>Parâmetros a confirmar</h4>
        <div className="trib-rolagem">
          <table className="trib-tabela">
            <thead><tr><th scope="col">Parâmetro</th><th scope="col">Valor usado</th><th scope="col">Fonte</th><th scope="col">Consulta</th></tr></thead>
            <tbody>
              {PARAMETROS_A_CONFIRMAR.map((p) => <tr key={p.nome}><th scope="row">{p.nome}</th><td>{p.valor}</td><td>{p.fonte}</td><td>{p.consulta}</td></tr>)}
              <tr><th scope="row">Crédito de compra de fornecedor do Simples</th><td>{pct(entrada.creditoFornecedorSimples, 4)} do valor da compra</td><td>{fonteCreditoSimples}</td><td>{creditoAlterado ? 'Nesta consulta' : 'creditoSimples' in f.notas && origem ? dataBr(origem.resumo.fim) : FONTE_CREDITO_SIMPLES.consulta}</td></tr>
              {reducoesNaoConferidas.map((t) => <tr key={t}><th scope="row">Redução: {REDUCOES[t].nome}</th><td>{pct(REDUCOES[t].reducao)}</td><td>{REDUCOES[t].base}</td><td>29/11/2026</td></tr>)}
              {origem && <tr><th scope="row">Classificação das compras pelo NCM</th><td>Prefixos de NCM ligados a cada redução</td><td>{FONTE_NCM_REDUCOES.fonte}</td><td>{FONTE_NCM_REDUCOES.consulta}</td></tr>}
              {origem && <tr><th scope="row">Compras por ano a partir das notas</th><td>Média de {origem.resumo.meses} {origem.resumo.meses === 1 ? 'mês' : 'meses'} de notas, repetida nos 12 meses</td><td>Notas fiscais de compra da loja</td><td>{dataBr(origem.resumo.fim)}</td></tr>}
            </tbody>
          </table>
        </div>
        <p className="trib-fonte">Demais parâmetros: {FONTE_ANEXOS.fonte}; transição de ICMS, ISS e IBS pela {FONTE_TRANSICAO.fonte}; redução da CBS e reduções de alíquota: {FONTE_REDUCAO_CBS.fonte}. Consulta em {FONTE_ANEXOS.consulta}.</p>

        <h4>Dados informados</h4>
        <dl className="trib-dados">
          <div><dt>Porte</dt><dd>{f.porte === 'EPP' ? 'Empresa de pequeno porte (EPP)' : 'Microempresa (ME)'}</dd></div>
          {resultado.atividades.map((at, i) => (
            <div key={i}><dt>Atividade {i + 1}</dt><dd>{at.cnae ? `${at.cnae}, ` : ''}{ANEXOS[at.anexo].nome}, {moeda(at.faturamentoMensal)} por mês. Faixa {at.faixa}, alíquota efetiva de {pct(at.aliquotaEfetiva, 4)}</dd></div>
          ))}
          <div><dt>Receita de 12 meses</dt><dd>{moeda(resultado.rbt12)}</dd></div>
          <div><dt>Folha de pagamento mensal</dt><dd>{moeda(entrada.folhaMensal)}</dd></div>
          <div><dt>Compras</dt><dd>{pct(entrada.comprasPercentual)} do faturamento, {moeda(resultado.comprasAnuais)} por ano</dd></div>
          <div><dt>Compras com alíquota reduzida</dt><dd>{entrada.comprasReduzidas.length ? entrada.comprasReduzidas.map((l) => `${REDUCOES[l.tipo].nome}: ${pct(l.percentual)}`).join('; ') : 'Nenhuma'}</dd></div>
          <div><dt>Vendas para empresas</dt><dd>{pct(entrada.vendasEmpresas)}</dd></div>
          <div><dt>Vendas com regra própria</dt><dd>{entrada.vendasReduzidas.length ? entrada.vendasReduzidas.map((l) => `${REDUCOES[l.tipo].nome}: ${pct(l.percentual)}`).join('; ') : 'Nenhuma'}</dd></div>
          <div><dt>Preço no híbrido</dt><dd>{entrada.tratamentoPreco === 'MANTER' ? 'Manter o preço final' : 'Repassar o tributo ao cliente'}</dd></div>
        </dl>
      </section>

      <p className="trib-aviso-final">Estimativa preliminar, para orientação inicial. Ela não substitui o contador nem a consultoria do Sebrae. Antes de optar pelo Simples híbrido ou pelo tradicional, procure seu contador ou o Sebrae.</p>

      <div className="trib-acoes trib-sem-impressao">
        <button type="button" className="button button-secondary" onClick={editar}><ArrowLeft size={16} aria-hidden="true"/>Editar respostas</button>
        <button type="button" className="button button-secondary" onClick={refazer}><RotateCcw size={16} aria-hidden="true"/>Refazer</button>
        <button type="button" className="button button-primary" onClick={() => window.print()}><Printer size={16} aria-hidden="true"/>Baixar simulação (PDF)</button>
        <a className="button button-secondary" href={LINK_SAIBA_MAIS} target="_blank" rel="noopener noreferrer">Saiba mais<ExternalLink size={15} aria-hidden="true"/></a>
      </div>
    </section>
  );
}
