'use client';

import { useLocale } from './locale-provider';

import { useId } from 'react';

export function PrismaMark({ className = '' }: { className?: string }) {
  const id = useId().replaceAll(':', '');
  return (
    <svg viewBox="0 0 100 84" fill="none" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-a`} x1="51" y1="0" x2="16" y2="84" gradientUnits="userSpaceOnUse"><stop stopColor="var(--mark-left-top, #073D9E)"/><stop offset="1" stopColor="var(--mark-left-bottom, #07152F)"/></linearGradient>
        <linearGradient id={`${id}-b`} x1="51" y1="20" x2="100" y2="78" gradientUnits="userSpaceOnUse"><stop stopColor="#06B6F0"/><stop offset="1" stopColor="#0657F9"/></linearGradient>
        <linearGradient id={`${id}-c`} x1="0" y1="84" x2="100" y2="78" gradientUnits="userSpaceOnUse"><stop stopColor="#0648F6"/><stop offset="1" stopColor="#06B6F0"/></linearGradient>
      </defs>
      <path d="M51 0 0 84 51 50Z" fill={`url(#${id}-a)`}/>
      <path d="M51 0 51 50 100 78Z" fill={`url(#${id}-b)`}/>
      <path d="M0 84 69 62 100 78 77 84Z" fill={`url(#${id}-c)`}/>
      <path d="M0 84 51 50 69 62Z" fill="#D9F0FF"/>
      <path d="M51 0V50L0 84M51 50 100 78M0 84 69 62 100 78" stroke="#A5D8FF" strokeWidth=".3"/>
    </svg>
  );
}

export function Brand({ signature = false }: { signature?: boolean }) {
  const { t } = useLocale();
  return <span className="brand"><PrismaMark/><span className="brand-text"><span className="wordmark">PRISMA</span>{signature && <span className="brand-signature">{t("inteligência de precificação")}</span>}</span></span>;
}
