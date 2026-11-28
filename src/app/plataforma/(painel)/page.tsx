import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { CabecalhoPagina } from '@/components/plataforma/modulo-em-breve';
import { formatarCnpj } from '@/lib/cnpj';
import { LOJA } from '@/lib/demo/dados';
import { MODULOS } from '@/lib/modulos';

export const metadata = { title: 'Visão geral' };

const REGIMES = { SIMPLES_NACIONAL: 'Simples Nacional', LUCRO_PRESUMIDO: 'Lucro Presumido', LUCRO_REAL: 'Lucro Real' } as const;

export default function PaginaVisaoGeral() {
  return (
    <>
      <CabecalhoPagina titulo="Visão geral" descricao="Demonstração da plataforma com uma loja e notas fictícias. Navegue pelos módulos: preços, parâmetros e simuladores recalculam na hora, e nada é salvo."/>

      <section className="app-cartao app-dados-loja" aria-labelledby="dados-loja">
        <h2 id="dados-loja">Dados da loja</h2>
        <dl>
          <div><dt>Loja</dt><dd>{LOJA.nome}</dd></div>
          <div><dt>CNPJ (fictício)</dt><dd>{formatarCnpj(LOJA.cnpj)}</dd></div>
          <div><dt>Regime tributário</dt><dd>{REGIMES[LOJA.regime]}</dd></div>
          <div><dt>Local</dt><dd>{LOJA.municipio} — {LOJA.uf}</dd></div>
        </dl>
      </section>

      <section aria-labelledby="modulos">
        <h2 id="modulos" className="app-titulo-secao">Módulos</h2>
        <ul className="app-grade-modulos">
          {MODULOS.map((modulo) => (
            <li key={modulo.chave}>
              <Link href={modulo.href} className="app-cartao app-modulo">
                <strong>{modulo.titulo}</strong>
                <span>{modulo.resumo}</span>
                <ArrowRight className="app-modulo-seta" size={18} aria-hidden="true"/>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
