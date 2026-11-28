'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Calculator, FileText, Landmark, LayoutGrid, Lightbulb, Package, Truck, type LucideIcon } from 'lucide-react';
import { MODULOS } from '@/lib/modulos';

const ICONES: Record<string, LucideIcon> = {
  notas: FileText,
  produtos: Package,
  precificacao: Calculator,
  fornecedores: Truck,
  tributario: Landmark,
  oportunidades: Lightbulb,
};

const ITENS = [{ chave: 'inicio', titulo: 'Visão geral', href: '/plataforma', icone: LayoutGrid }, ...MODULOS.map((modulo) => ({ ...modulo, icone: ICONES[modulo.chave] }))];

export function NavegacaoPlataforma() {
  const caminho = usePathname();
  return (
    <nav className="app-nav" aria-label="Módulos da plataforma">
      <ul>
        {ITENS.map(({ chave, titulo, href, icone: Icone }) => {
          const ativo = href === '/plataforma' ? caminho === href : caminho.startsWith(href);
          return (
            <li key={chave}>
              <Link href={href} aria-current={ativo ? 'page' : undefined}>
                <Icone size={18} aria-hidden="true"/>
                <span>{titulo}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
