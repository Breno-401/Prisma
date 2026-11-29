'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import { LandingPrivacy } from './privacy-note';
import { Navigation } from './navigation';
import { Footer } from './footer';
import { useLocale } from './locale-provider';
import { landingPlanPriceValues } from '@/lib/landing-plans';
import { institutionalDocuments, type InstitutionalDocument } from '@/lib/institutional-content';
import { clearLandingPreferences } from '@/lib/landing-privacy';
import '../app/landing.css';
import './institutional.css';

export function InstitutionalPage({document:documentId}:{document:InstitutionalDocument}) {
  const {t,money}=useLocale();
  const document=institutionalDocuments[documentId];
  const [status,setStatus]=useState<'idle'|'cleared'|'error'>('idle');
  const clear=()=>{try{clearLandingPreferences(localStorage);setStatus('cleared');}catch{setStatus('error');}};
  return <div className="prisma-landing institutional-page"><LandingPrivacy showInitially={false}><Navigation homePath="/"/><main id="main-content" className="institutional-main container">
    <Link className="institutional-back" href="/"><ArrowLeft size={16} aria-hidden="true"/>{t('Voltar à landing')}</Link>
    <header><p>{t('Transparência da Prisma')}</p><h1>{t(document.title)}</h1><p>{t('Versão preliminar · 28 de novembro de 2026')}</p></header>
    <aside className="landing-privacy-note"><ShieldCheck size={20} aria-hidden="true"/><p>{t('Documento sujeito à revisão jurídica antes da operação comercial. Seu escopo é esta landing pública; não certifica conformidade da plataforma.')}</p></aside>
    <nav className="institutional-toc" aria-label={t('Nesta página')}>{document.sections.map(([id,title])=><a key={id} href={'#'+id}>{t(title)}</a>)}</nav>
    <article>{document.sections.map(([id,title,body])=><section key={id} id={id}><h2>{t(title)}</h2><p>{t(body,landingPlanPriceValues(money))}</p></section>)}</article>
    {documentId==='cookies'&&<section id="preferencias" className="institutional-preferences"><h2>{t('Preferências deste navegador')}</h2><p>{t('Não há cookies opcionais para autorizar nesta versão. Tema e idioma são preferências locais; use os controles da navbar para escolhê-los. Você pode apagar os dois registros abaixo. Ao escolher novamente, a preferência será salva de novo.')}</p><button type="button" className="button button-secondary" onClick={clear}>{t('Apagar preferências de tema e idioma')}</button><div role="status">{status==='cleared'&&<p>{t('Preferências removidas. Recarregue para aplicar o tema claro e o idioma padrão.')}</p>}{status==='error'&&<p>{t('Não foi possível acessar o armazenamento. Você pode limpar os dados deste site nas configurações do navegador.')}</p>}</div>{status==='cleared'&&<button className="inline-action" type="button" onClick={()=>window.location.reload()}>{t('Recarregar página')}</button>}</section>}
    <section className="institutional-sources"><h2>{t('Fontes oficiais')}</h2><a href="https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm" target="_blank" rel="noopener noreferrer">{t('Lei Geral de Proteção de Dados')}</a><a href="https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia_orientativo_cookies_e_protecao_de_dados_pessoais" target="_blank" rel="noopener noreferrer">{t('Guia de cookies da ANPD')}</a></section>
  </main><Footer homePath="/"/></LandingPrivacy></div>;
}
