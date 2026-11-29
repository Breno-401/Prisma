'use client';

import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {Calculator,FileText,Landmark,LayoutGrid,Lightbulb,Package,Truck} from 'lucide-react';

export const GRUPOS_NAVEGACAO = [
  {titulo:'Principal',itens:[{titulo:'Visão geral',href:'/plataforma',icone:LayoutGrid},{titulo:'Oportunidades',href:'/plataforma/oportunidades',icone:Lightbulb}]},
  {titulo:'Dados do negócio',itens:[{titulo:'Notas de compra',href:'/plataforma/notas',icone:FileText},{titulo:'Produtos',href:'/plataforma/produtos',icone:Package},{titulo:'Fornecedores',href:'/plataforma/fornecedores',icone:Truck}]},
  {titulo:'Inteligência',itens:[{titulo:'Precificação',href:'/plataforma/precificacao',icone:Calculator},{titulo:'Tributário',href:'/plataforma/tributario',icone:Landmark}]},
];

export function NavegacaoPlataforma({aoNavegar,recolhida=false}:{aoNavegar?:()=>void;recolhida?:boolean}) {
 const caminho=usePathname();
 return <nav className="app-nav" aria-label="Módulos da plataforma">{GRUPOS_NAVEGACAO.map(grupo=><div className="app-nav-grupo" key={grupo.titulo}>
  <span className="app-nav-grupo-titulo">{grupo.titulo}</span><ul>{grupo.itens.map(({titulo,href,icone:Icone})=>{
   const ativo=href==='/plataforma'?caminho===href:caminho.startsWith(href);
   return <li key={href}><Link href={href} onClick={aoNavegar} aria-current={ativo?'page':undefined} aria-label={recolhida?titulo:undefined} className="app-nav-link"><Icone size={19} aria-hidden="true"/><span className="app-nav-texto">{titulo}</span>{recolhida&&<span className="app-tooltip" role="tooltip">{titulo}</span>}</Link></li>;
  })}</ul></div>)}</nav>;
}
