import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Brand } from '@/components/brand';
import { AlternarTema } from '@/components/plataforma/alternar-tema';
import { ProvedorDemo } from '@/components/plataforma/demo';
import { NavegacaoPlataforma } from '@/components/plataforma/navegacao';
import { LOJA } from '@/lib/demo/dados';

// Demonstração: loja e dados fictícios, tudo calculado no navegador, sem login nem servidor.
export default function LayoutPainel({ children }: { children: React.ReactNode }) {
  return (
    <ProvedorDemo>
      <div className="app">
        <a className="app-pular" href="#main-content">Pular para o conteúdo</a>
        <aside className="app-lateral">
          <Link href="/plataforma" className="app-marca" aria-label="Prisma — visão geral"><Brand/></Link>
          <NavegacaoPlataforma/>
        </aside>
        <div className="app-area">
          <header className="app-topo">
            <div className="app-loja">
              <strong>{LOJA.nome}</strong>
              <span className="app-demo-aviso">Demonstração com dados fictícios</span>
            </div>
            <div className="app-acoes">
              <AlternarTema/>
              <Link href="/" className="app-icone-botao app-sair">
                <ArrowLeft size={18} aria-hidden="true"/>
                <span>Voltar ao site</span>
              </Link>
            </div>
          </header>
          <main id="main-content" className="app-conteudo">{children}</main>
        </div>
      </div>
    </ProvedorDemo>
  );
}
