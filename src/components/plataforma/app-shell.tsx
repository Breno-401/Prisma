'use client';

import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useEffect,useRef,useState,useSyncExternalStore,type ReactNode} from 'react';
import {ArrowUpRight,ChevronRight,Info,Menu,PanelLeftClose,PanelLeftOpen,X} from 'lucide-react';
import {Brand} from '@/components/brand';
import {LOJA} from '@/lib/demo/dados';
import {documento} from '@/lib/formatar';
import {AlternarTema} from './alternar-tema';
import {GRUPOS_NAVEGACAO,NavegacaoPlataforma} from './navegacao';

const chave='prisma-sidebar-collapsed';
function subscribe(fn:()=>void){window.addEventListener('storage',fn);window.addEventListener('prisma-sidebar',fn);return()=>{window.removeEventListener('storage',fn);window.removeEventListener('prisma-sidebar',fn);};}
let preferenciaSessao:boolean|undefined;
function snapshot(){try{return preferenciaSessao??localStorage.getItem(chave)==='true';}catch{return preferenciaSessao??false;}}
function alterar(recolhida:boolean){preferenciaSessao=recolhida;try{localStorage.setItem(chave,String(recolhida));}catch{/* Preference still works for this session. */}window.dispatchEvent(new Event('prisma-sidebar'));}

function InformacoesDemo(){return <details className="app-demo-info"><summary aria-label="Sobre a demonstração" title="Sobre a demonstração"><Info size={18} aria-hidden="true"/><span className="app-nav-texto">Sobre a demonstração</span></summary><div><strong>Explore com segurança</strong><p>Loja, notas e produtos fictícios. Os cálculos usam os parâmetros informados. As alterações duram nesta sessão; recarregar restaura os exemplos.</p><p>{LOJA.municipio} · {LOJA.uf}<br/>CNPJ fictício {documento(LOJA.cnpj)}</p></div></details>;}

export function AppShell({children}:{children:ReactNode}){
 const caminho=usePathname();
 const recolhida=useSyncExternalStore(subscribe,snapshot,()=>false);
 const drawer=useRef<HTMLDialogElement>(null);
 const [menuAberto,setMenuAberto]=useState(false);
 useEffect(()=>{const media=window.matchMedia('(max-width: 900px)');const atualizar=()=>{if(!media.matches)drawer.current?.close();};media.addEventListener('change',atualizar);return()=>media.removeEventListener('change',atualizar);},[]);
 const modulo=GRUPOS_NAVEGACAO.flatMap(g=>g.itens).find(i=>i.href==='/plataforma'?caminho===i.href:caminho.startsWith(i.href));
 const detalhe=caminho.startsWith('/plataforma/notas/');
 const fechar=()=>drawer.current?.close();
 return <div className="app" data-sidebar-collapsed={recolhida}>
  <a className="app-pular" href="#main-content">Pular para o conteúdo</a>
  <aside className="app-lateral" aria-label="Navegação principal">
   <div className="app-sidebar-marca"><Link href="/plataforma" className="app-marca" aria-label="Prisma — visão geral"><Brand/></Link><button type="button" className="app-sidebar-toggle" onClick={()=>alterar(!recolhida)} aria-expanded={!recolhida} aria-label={recolhida?'Expandir navegação':'Recolher navegação'} title={recolhida?'Expandir navegação':'Recolher navegação'}>{recolhida?<PanelLeftOpen size={18}/>:<PanelLeftClose size={18}/>}</button></div>
   <NavegacaoPlataforma recolhida={recolhida}/>
   <div className="app-sidebar-rodape"><InformacoesDemo/><Link href="/" className="app-sidebar-voltar" aria-label={recolhida?'Voltar ao site':undefined}><ArrowUpRight size={18} aria-hidden="true"/><span className="app-nav-texto">Voltar ao site</span>{recolhida&&<span className="app-tooltip">Voltar ao site</span>}</Link></div>
  </aside>
  <div className="app-area">
   <header className="app-topo">
    <div className="app-contexto"><div className="app-mobile-marca"><Link href="/plataforma" aria-label="Prisma — visão geral"><Brand/></Link></div><nav className="app-breadcrumb" aria-label="Caminho da página"><Link href="/plataforma">Minha loja</Link><ChevronRight size={14} aria-hidden="true"/>{detalhe?<><Link href="/plataforma/notas">Notas de compra</Link><ChevronRight size={14}/><span>Detalhes</span></>:<span aria-current="page">{modulo?.titulo??'Visão geral'}</span>}</nav></div>
    <div className="app-header-direita"><div className="app-loja"><strong>{LOJA.nome}</strong><span className="app-demo-aviso">Dados fictícios</span></div><AlternarTema/><button type="button" className="app-icone-botao app-mobile-menu" onClick={()=>{drawer.current?.showModal();setMenuAberto(true);}} aria-label="Abrir menu de módulos" aria-haspopup="dialog" aria-expanded={menuAberto} aria-controls="app-menu-mobile"><Menu size={21}/></button></div>
   </header>
   <main id="main-content" className="app-conteudo" tabIndex={-1}>{children}</main>
   <footer className="app-conteudo-rodape"><span>PRISMA · Inteligência para decidir.</span><span>Demonstração · dados fictícios · alterações em memória</span></footer>
  </div>
  <dialog ref={drawer} id="app-menu-mobile" className="app-drawer-nav" aria-labelledby="app-menu-titulo" onClose={()=>setMenuAberto(false)} onClick={e=>{if(e.target===e.currentTarget)fechar();}}>
   <div className="app-drawer-conteudo"><div className="app-drawer-cabecalho"><span id="app-menu-titulo"><Brand/></span><button type="button" className="app-icone-botao" onClick={fechar} aria-label="Fechar menu"><X size={21}/></button></div><NavegacaoPlataforma aoNavegar={fechar}/><div className="app-sidebar-rodape"><InformacoesDemo/><Link href="/" className="app-sidebar-voltar" onClick={fechar}><ArrowUpRight size={18}/><span>Voltar ao site</span></Link></div></div>
  </dialog>
 </div>;
}
