'use client';
import { ShieldCheck } from 'lucide-react';
import { useLocale } from './locale-provider';
import './institutional.css';
export function PrivacyNote() {
  const {t}=useLocale();
  return <aside className="landing-privacy-note" aria-label={t('Sua privacidade importa.')}><ShieldCheck size={20} aria-hidden="true"/><div><strong>{t('Sua privacidade importa.')}</strong><p>{t('Notas fiscais podem conter dados pessoais e informações comerciais confidenciais. Esta demonstração usa apenas dados fictícios e não recebe arquivos reais.')}</p><a href="/privacidade">{t('Leia como tratamos os dados')}</a></div></aside>;
}
