'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Calculator, Package } from 'lucide-react';
import { Calculadora } from './calculadora';
import { ConteudoPrecificacao } from './conteudo-precificacao';

/** Abas da Precificação. Links antigos (?simular=, ?produto=) continuam abrindo a análise dos produtos. */
export function AbasPrecificacao() {
  const busca = useSearchParams();
  const aba = busca.get('aba') ?? (busca.has('simular') || busca.has('produto') ? 'produtos' : 'calculadora');
  return (
    <>
      <nav className="app-abas" aria-label="Seções da precificação">
        <Link href="/plataforma/precificacao?aba=calculadora" aria-current={aba === 'calculadora' ? 'page' : undefined}><Calculator size={16} aria-hidden="true"/>Calculadora de preço</Link>
        <Link href="/plataforma/precificacao?aba=produtos" aria-current={aba === 'produtos' ? 'page' : undefined}><Package size={16} aria-hidden="true"/>Produtos da loja</Link>
      </nav>
      {aba === 'produtos' ? <ConteudoPrecificacao/> : <Calculadora/>}
    </>
  );
}
