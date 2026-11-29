import Link from 'next/link';
import type { ReactNode } from 'react';
import { moduloPorChave } from '@/lib/modulos';

/** Cabeçalho padrão das páginas internas: título funcional, apoio curto e ações à direita. */
export function CabecalhoPagina({ titulo, descricao, acoes }: { titulo: string; descricao?: string; acoes?: ReactNode }) {
  return (
    <div className="app-cabecalho-pagina" data-com-acoes={acoes ? 'true' : undefined}>
      <div className="app-cabecalho-texto">
        <h1>{titulo}</h1>
        {descricao && <p>{descricao}</p>}
      </div>
      {acoes && <div className="app-cabecalho-acoes">{acoes}</div>}
    </div>
  );
}

export function ModuloEmBreve({ chave }: { chave: string }) {
  const modulo = moduloPorChave(chave);
  return (
    <>
      <CabecalhoPagina titulo={modulo.titulo} descricao={modulo.resumo}/>
      <section className="app-cartao app-vazio" aria-labelledby="em-breve">
        <span className="app-selo">Fase {modulo.fase}</span>
        <h2 id="em-breve">Este módulo ainda está em construção</h2>
        <p>Ele entra na fase {modulo.fase} do plano da plataforma. Enquanto isso, confira os dados da loja na visão geral.</p>
        <Link href="/plataforma" className="button button-secondary">Ir para a visão geral</Link>
      </section>
    </>
  );
}
