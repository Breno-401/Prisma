import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowRight, type LucideIcon } from 'lucide-react';

export type TomIndicador = 'alerta' | 'atencao' | 'ok';

/** Cartão de indicador: ícone, rótulo, número principal, apoio e link opcional. */
export function Indicador({ icone: Icone, rotulo, valor, apoio, href, rotuloLink = 'Ver detalhes', tom, children }: {
  icone: LucideIcon; rotulo: string; valor: ReactNode; apoio?: ReactNode; href?: string; rotuloLink?: string; tom?: TomIndicador; children?: ReactNode;
}) {
  return (
    <div className="app-kpi" data-tom={tom}>
      <div className="app-kpi-topo">
        <span className="app-kpi-icone" aria-hidden="true"><Icone size={18}/></span>
        <span className="app-kpi-rotulo">{rotulo}</span>
      </div>
      <strong className="app-kpi-valor">{valor}</strong>
      {apoio && <span className="app-kpi-apoio">{apoio}</span>}
      {children}
      {href && <Link href={href} className="app-kpi-link">{rotuloLink}<ArrowRight size={14} aria-hidden="true"/></Link>}
    </div>
  );
}

/** Linha de indicadores no topo das páginas (3 ou 4 colunas). */
export function GradeIndicadores({ rotulo, children, colunas = 4 }: { rotulo: string; children: ReactNode; colunas?: 3 | 4 }) {
  return <section className="app-kpis" data-colunas={colunas} aria-label={rotulo}>{children}</section>;
}

/** Aviso em destaque com ação: o ponto principal da página, sem virar manchete. */
export function Alerta({ icone: Icone, tom = 'atencao', titulo, children, acao }: {
  icone: LucideIcon; tom?: TomIndicador; titulo: ReactNode; children?: ReactNode; acao?: ReactNode;
}) {
  return (
    <div className="app-alerta" data-tom={tom} role="note">
      <span className="app-alerta-icone" aria-hidden="true"><Icone size={18}/></span>
      <div className="app-alerta-texto"><strong>{titulo}</strong>{children && <div>{children}</div>}</div>
      {acao && <div className="app-alerta-acao">{acao}</div>}
    </div>
  );
}
