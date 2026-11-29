'use client';
import { createContext, useContext, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode, type Ref } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { useLocale } from './locale-provider';
import { clearLandingPreferences, dismissPrivacyNotice, isPrivacyNoticeDismissed, privacyNoticeKey } from '@/lib/landing-privacy';
import './institutional.css';
import './privacy-notice.css';

type View='notice'|'preferences'|'closed'|'loading';
const listeners=new Set<()=>void>();
let transientView:View|undefined;
const emit=()=>listeners.forEach(listener=>listener());
const setView=(view:View)=>{transientView=view;emit();};
function snapshot():View {
  if(transientView)return transientView;
  try{return isPrivacyNoticeDismissed(localStorage)?'closed':'notice';}catch{return 'notice';}
}
function subscribe(listener:()=>void){
  listeners.add(listener);
  const sync=(event:StorageEvent)=>{if(event.key===privacyNoticeKey||event.key===null){transientView=undefined;emit();}};
  window.addEventListener('storage',sync);
  return()=>{listeners.delete(listener);window.removeEventListener('storage',sync);};
}
const PrivacyContext=createContext<{open:(trigger?:HTMLElement)=>void;expanded:boolean}|null>(null);
export const useLandingPrivacy=()=>useContext(PrivacyContext);

export function LandingPrivacy({children,showInitially=true}:{children:ReactNode;showInitially?:boolean}) {
  const view=useSyncExternalStore(subscribe,snapshot,()=>'loading' as const);
  const trigger=useRef<HTMLElement|null>(null);
  const panel=useRef<HTMLElement>(null);
  const open=(element?:HTMLElement)=>{trigger.current=element??null;setView('preferences');};
  const close=()=>{
    try{dismissPrivacyNotice(localStorage);}catch{/* Storage may be disabled. */}
    setView('closed');trigger.current?.focus({preventScroll:true});
  };
  useLayoutEffect(()=>{if(view==='preferences')panel.current?.querySelector<HTMLElement>('h2')?.focus({preventScroll:true});},[view]);
  return <PrivacyContext.Provider value={{open,expanded:view==='preferences'}}>{children}{(view==='preferences'||(showInitially&&view==='notice'))&&<PrivacyNote placement="floating" expanded={view==='preferences'} onDismiss={close} onPreferences={()=>setView('preferences')} panelRef={panel}/>}</PrivacyContext.Provider>;
}

function PresentationPreferences() {
  const {t,locale,changeLocale}=useLocale();
  const [theme,setTheme]=useState(()=>{try{const saved=localStorage.getItem('prisma-theme');return saved==='light'||saved==='dark'?saved:'system';}catch{return 'system';}});
  const [language,setLanguage]=useState(locale);
  const [error,setError]=useState(false);
  const save=()=>{
    try{
      if(theme==='system')localStorage.removeItem('prisma-theme');else localStorage.setItem('prisma-theme',theme);
      localStorage.setItem('prisma-locale',language);changeLocale(language);
      dismissPrivacyNotice(localStorage);window.location.reload();
    }catch{setError(true);}
  };
  const reset=()=>{try{clearLandingPreferences(localStorage);dismissPrivacyNotice(localStorage);window.location.reload();}catch{setError(true);}};
  return <div className="privacy-preferences"><p>{t('Não há cookies opcionais para autorizar. Aqui você controla apenas a apresentação da página.')}</p><div className="privacy-fields"><label htmlFor="privacy-theme">{t('Tema')}<select aria-label={t('Tema')} id="privacy-theme" value={theme} onChange={e=>setTheme(e.target.value)}><option value="system">{t('Usar tema do sistema')}</option><option value="light">{t('Claro')}</option><option value="dark">{t('Escuro')}</option></select></label><label htmlFor="privacy-language">{t('Idioma')}<select aria-label={t('Idioma')} id="privacy-language" value={language} onChange={e=>setLanguage(e.target.value as typeof locale)}><option value="pt">Português</option><option value="en">English</option><option value="es">Español</option></select></label></div><button type="button" className="privacy-action privacy-primary" onClick={save}>{t('Salvar preferências')}</button><button type="button" className="privacy-text-action" onClick={()=>{try{localStorage.removeItem(privacyNoticeKey);}catch{/* Session view still works. */}setView('notice');}}>{t('Reexibir aviso informativo')}</button><button type="button" className="privacy-text-action" onClick={reset}>{t('Restaurar tema do sistema e português')}</button>{error&&<p role="alert">{t('Não foi possível acessar o armazenamento. Você pode limpar os dados deste site nas configurações do navegador.')}</p>}</div>;
}

export function PrivacyNote({placement='context',expanded=false,onDismiss,onPreferences,panelRef}:{placement?:'context'|'floating';expanded?:boolean;onDismiss?:()=>void;onPreferences?:()=>void;panelRef?:Ref<HTMLElement>}) {
  const {t}=useLocale();
  if(placement==='context')return <aside className="landing-privacy-note" aria-label={t('Sua privacidade importa.')}><ShieldCheck size={20} aria-hidden="true"/><div><strong>{t('Sua privacidade importa.')}</strong><p>{t('Notas fiscais podem conter dados pessoais e informações comerciais confidenciais. Esta demonstração usa apenas dados fictícios e não recebe arquivos reais.')}</p><a href="/privacidade">{t('Leia como tratamos os dados')}</a></div></aside>;
  return <aside ref={panelRef} id="privacy-panel" className="privacy-widget" aria-labelledby="privacy-panel-title" data-expanded={expanded} data-particle-quiet onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();onDismiss?.();}}}>
    <header><ShieldCheck size={20} aria-hidden="true"/><h2 id="privacy-panel-title" tabIndex={-1}>{t(expanded?'Preferências de privacidade':'Sua privacidade importa.')}</h2><button type="button" className="privacy-close" onClick={onDismiss} aria-label={t('Fechar aviso de privacidade')}><X size={17} aria-hidden="true"/></button></header>
    {expanded?<PresentationPreferences/>:<><p>{t('Guardamos preferências de apresentação e o fechamento deste aviso no navegador. Não usamos cookies de publicidade ou analytics nesta demonstração.')}</p><div className="privacy-actions"><button type="button" className="privacy-action privacy-primary" onClick={onDismiss}>{t('Entendi')}</button><button type="button" className="privacy-action" onClick={onPreferences}>{t('Preferências de privacidade')}</button></div></>}
    <a className="privacy-policy-link" href="/privacidade" onClick={()=>setView('closed')}>{t('Política de Privacidade')}</a>
  </aside>;
}
