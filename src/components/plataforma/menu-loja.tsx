'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { ArrowUpRight, Calculator, ChevronDown, Landmark } from 'lucide-react';
import { LOJA } from '@/lib/demo/dados';
import { documento } from '@/lib/formatar';

const REGIMES = { SIMPLES_NACIONAL: 'Simples Nacional', LUCRO_PRESUMIDO: 'Lucro Presumido', LUCRO_REAL: 'Lucro Real' } as const;
const iniciais = LOJA.nome.split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase();

/** Menu da loja no topo: identificação, dados cadastrais fictícios e atalhos de configuração. */
export function MenuLoja() {
  const [aberto, setAberto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const id = useId();
  const caminho = usePathname();

  // Fecha ao navegar para outra página.
  const [caminhoAnterior, setCaminhoAnterior] = useState(caminho);
  if (caminho !== caminhoAnterior) {
    setCaminhoAnterior(caminho);
    setAberto(false);
  }

  useEffect(() => {
    if (!aberto) return;
    const fora = (evento: PointerEvent) => { if (!raiz.current?.contains(evento.target as Node)) setAberto(false); };
    const tecla = (evento: KeyboardEvent) => { if (evento.key === 'Escape') { setAberto(false); botao.current?.focus(); } };
    document.addEventListener('pointerdown', fora);
    document.addEventListener('keydown', tecla);
    return () => { document.removeEventListener('pointerdown', fora); document.removeEventListener('keydown', tecla); };
  }, [aberto]);

  return (
    <div className="app-menu-loja" ref={raiz}>
      <button ref={botao} type="button" className="app-menu-loja-botao" aria-expanded={aberto} aria-controls={id} onClick={() => setAberto((a) => !a)}>
        <span className="app-avatar" aria-hidden="true">{iniciais}</span>
        <span className="app-menu-loja-texto">
          <strong>{LOJA.nome}</strong>
          <span className="app-demo-aviso">Dados fictícios</span>
        </span>
        <ChevronDown size={16} aria-hidden="true" className="app-menu-loja-seta"/>
      </button>
      {aberto && (
        <div id={id} className="app-menu-loja-painel">
          <div className="app-menu-loja-cabecalho">
            <span className="app-avatar app-avatar-grande" aria-hidden="true">{iniciais}</span>
            <div><strong>{LOJA.nome}</strong><span>Loja de demonstração</span></div>
          </div>
          <dl className="app-menu-loja-dados">
            <div><dt>CNPJ (fictício)</dt><dd>{documento(LOJA.cnpj)}</dd></div>
            <div><dt>Regime tributário</dt><dd>{REGIMES[LOJA.regime]}</dd></div>
            <div><dt>Local</dt><dd>{LOJA.municipio} · {LOJA.uf}</dd></div>
          </dl>
          <ul className="app-menu-loja-links">
            <li><Link href="/plataforma/precificacao"><Calculator size={16} aria-hidden="true"/>Parâmetros de precificação</Link></li>
            <li><Link href="/plataforma/tributario?aba=creditos"><Landmark size={16} aria-hidden="true"/>Hipóteses tributárias</Link></li>
            <li><Link href="/"><ArrowUpRight size={16} aria-hidden="true"/>Voltar ao site</Link></li>
          </ul>
          <p className="app-menu-loja-nota">As alterações valem só nesta sessão. Recarregar a página restaura os dados de exemplo.</p>
        </div>
      )}
    </div>
  );
}
