import Link from 'next/link';
import { Scale } from 'lucide-react';
import { CabecalhoPagina } from '@/components/plataforma/modulo-em-breve';
import { Suspense } from 'react';
import '@/components/plataforma/intelligence-modules.css';
import { AbasTributario } from './abas-tributario';

export const metadata = { title: 'Tributário' };

const CALENDARIO = [
  { ano: '2026', texto: 'Ano de teste: CBS de 0,9% e IBS de 0,1% destacados na nota, compensáveis com PIS/COFINS.' },
  { ano: '2027', texto: 'CBS passa a valer e PIS/COFINS deixam de existir. IPI vai a zero (exceto Zona Franca de Manaus) e começa o Imposto Seletivo. IBS segue em teste até 2028.' },
  { ano: '2029 a 2032', texto: 'Transição: ICMS e ISS caem para 90%, 80%, 70% e 60% das alíquotas, enquanto o IBS sobe.' },
  { ano: '2033', texto: 'ICMS e ISS extintos; IBS e CBS plenos.' },
];

const calendario = (
  <details className="app-cartao app-int-detalhes" aria-labelledby="calendario">
    <summary id="calendario"><span>Calendário da Reforma</span><span className="app-int-apoio">Referência de transição usada pela demonstração</span></summary>
    <ol className="app-calendario">
      {CALENDARIO.map((etapa) => <li key={etapa.ano}><strong>{etapa.ano}</strong><span>{etapa.texto}</span></li>)}
    </ol>
    <p className="app-nota-rodape">Resumo da Emenda Constitucional 132/2023 e da Lei Complementar 214/2025. Alíquotas definitivas e regras de transição podem mudar: confira as atualizações com o contador.</p>
  </details>
);

export default function PaginaTributario() {
  return (
    <>
      <CabecalhoPagina
        titulo="Tributário"
        descricao="Simule quanto a loja vai pagar de imposto a partir de 2027 no Simples tradicional e no híbrido, e acompanhe créditos das compras e fornecedores. Estimativas a validar com o contador."
        acoes={<Link href="/plataforma/tributario?aba=creditos#comparacao" className="button button-secondary"><Scale size={16} aria-hidden="true"/>Comparar fornecedores</Link>}
      />
      <Suspense><AbasTributario calendario={calendario}/></Suspense>
    </>
  );
}
