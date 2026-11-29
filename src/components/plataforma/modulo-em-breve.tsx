import Link from 'next/link';
import { moduloPorChave } from '@/lib/modulos';

export function CabecalhoPagina({ titulo, descricao }: { titulo: string; descricao?: string }) {
  return (
    <div className="app-cabecalho-pagina">
      <h1>{titulo}</h1>
      {descricao && <p>{descricao}</p>}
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
