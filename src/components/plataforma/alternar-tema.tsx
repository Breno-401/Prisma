'use client';

import { Moon, Sun } from 'lucide-react';

// Usa a mesma chave da landing ('prisma-theme'); o script do layout raiz aplica o tema antes da pintura.
export function AlternarTema() {
  const alternar = () => {
    const atual = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    const proximo = atual === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = proximo;
    try { localStorage.setItem('prisma-theme', proximo); } catch { /* armazenamento indisponível */ }
  };
  return (
    <button type="button" className="app-icone-botao" onClick={alternar} aria-label="Alternar tema claro e escuro">
      <Sun className="app-tema-sol" size={18} aria-hidden="true"/>
      <Moon className="app-tema-lua" size={18} aria-hidden="true"/>
    </button>
  );
}
