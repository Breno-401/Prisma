'use client';

import { useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import { useDemo } from '@/components/plataforma/demo';
import { lerDecimal } from '@/lib/entrada';

/** Margem própria do produto. Vazio volta a usar a margem padrão da loja. */
export function CampoMargem({ produtoId, descricao, margem, propria }: { produtoId: string; descricao: string; margem: number; propria: boolean }) {
  const { definirMargem } = useDemo();
  const [erro, setErro] = useState<string>();
  const [salvo, setSalvo] = useState(false);
  const erroId = `margem-erro-${produtoId}`;

  function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const valor = lerDecimal(String(new FormData(evento.currentTarget).get('margem') ?? ''), 4);
    if (valor === undefined || (valor ?? 0) >= 100) {
      setErro('Use um percentual como 15.');
      setSalvo(false);
      return;
    }
    setErro(undefined);
    definirMargem(produtoId, valor);
    setSalvo(true);
  }

  return (
    <form onSubmit={salvar} className="app-preco app-margem">
      <label className="app-visualmente-oculto" htmlFor={`margem-${produtoId}`}>Margem desejada de {descricao} (vazio usa a padrão)</label>
      <input
        id={`margem-${produtoId}`}
        name="margem"
        inputMode="decimal"
        defaultValue={propria ? margem.toLocaleString('pt-BR', { maximumFractionDigits: 4 }) : ''}
        placeholder={`${margem.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} padrão`}
        aria-invalid={Boolean(erro)}
        aria-describedby={erro ? erroId : undefined}
        onChange={() => setSalvo(false)}
      />
      <span aria-hidden="true">%</span>
      <button type="submit" className="app-icone-botao app-salvar-preco">Ok</button>
      {salvo && !erro && <Check className="app-preco-ok" size={16} aria-label="Margem aplicada"/>}
      {erro && <span id={erroId} className="app-preco-erro" role="alert">{erro}</span>}
    </form>
  );
}
