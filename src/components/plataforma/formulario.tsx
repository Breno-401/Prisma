'use client';

import type { ComponentProps, ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import { LoaderCircle } from 'lucide-react';

export function Campo({ rotulo, dica, id, ...props }: ComponentProps<'input'> & { rotulo: string; dica?: string; id: string }) {
  const dicaId = dica ? `${id}-dica` : undefined;
  return (
    <div className="app-campo">
      <label htmlFor={id}>{rotulo}</label>
      <input id={id} aria-describedby={dicaId} {...props}/>
      {dica && <p id={dicaId} className="app-campo-dica">{dica}</p>}
    </div>
  );
}

export function Selecao({ rotulo, id, children, ...props }: ComponentProps<'select'> & { rotulo: string; id: string; children: ReactNode }) {
  return (
    <div className="app-campo">
      <label htmlFor={id}>{rotulo}</label>
      <select id={id} {...props}>{children}</select>
    </div>
  );
}

export function BotaoEnviar({ children, pendente }: { children: ReactNode; pendente: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="button button-primary app-botao-largo" disabled={pending} aria-disabled={pending}>
      {pending ? <><LoaderCircle className="app-girando" size={18} aria-hidden="true"/>{pendente}</> : children}
    </button>
  );
}

export function Mensagem({ tipo, children }: { tipo: 'erro' | 'aviso'; children: ReactNode }) {
  return <p className={`app-mensagem app-mensagem-${tipo}`} role={tipo === 'erro' ? 'alert' : 'status'}>{children}</p>;
}
