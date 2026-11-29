'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Landmark, Scale } from 'lucide-react';
import { useDemo } from '@/components/plataforma/demo';
import { dadosLojaParaConsulta } from '@/lib/demo/tributacao';
import { SimuladorTributario } from '@/tributacao/simulador';
import { ConteudoTributario } from './conteudo-tributario';

/** Abas do Tributário. A Consulta tributária é a principal; links antigos (?produto=) abrem créditos e fornecedores. */
export function AbasTributario({ calendario }: { calendario: React.ReactNode }) {
  const busca = useSearchParams();
  const router = useRouter();
  const aba = busca.get('aba') ?? (busca.has('produto') ? 'creditos' : 'consulta');
  const { estado } = useDemo();
  // Endereços antigos só com #comparacao abriam a comparação de fornecedores.
  useEffect(() => {
    const conferir = () => {
      if (!busca.get('aba') && window.location.hash === '#comparacao') router.replace('/plataforma/tributario?aba=creditos#comparacao');
    };
    conferir();
    window.addEventListener('hashchange', conferir);
    return () => window.removeEventListener('hashchange', conferir);
  }, [busca, router]);
  return (
    <>
      <nav className="app-abas" aria-label="Seções do tributário">
        <Link href="/plataforma/tributario?aba=consulta" aria-current={aba !== 'creditos' ? 'page' : undefined}><Landmark size={16} aria-hidden="true"/>Consulta tributária</Link>
        <Link href="/plataforma/tributario?aba=creditos" aria-current={aba === 'creditos' ? 'page' : undefined}><Scale size={16} aria-hidden="true"/>Créditos e fornecedores</Link>
      </nav>
      {aba === 'creditos'
        ? <><ConteudoTributario/>{calendario}</>
        : <SimuladorTributario dadosLoja={dadosLojaParaConsulta(estado)} linkProduto={(id) => `/plataforma/precificacao?produto=${encodeURIComponent(id)}`} linkNotas="/plataforma/notas"/>}
    </>
  );
}
