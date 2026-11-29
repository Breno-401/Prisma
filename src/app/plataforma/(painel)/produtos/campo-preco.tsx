'use client';

import { useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import { useDemo } from '@/components/plataforma/demo';
import { lerDecimal } from '@/lib/entrada';

export function CampoPreco({ produtoId, descricao, preco }: { produtoId: string; descricao: string; preco: number | null }) {
  const { definirPreco } = useDemo();
  const [erro, setErro] = useState<string>();
  const [salvo, setSalvo] = useState(false);
  const erroId = `preco-erro-${produtoId}`;

  function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const valor = lerDecimal(String(new FormData(evento.currentTarget).get('preco') ?? ''));
    if (valor === undefined) {
      setErro('Use um valor como 129,90.');
      setSalvo(false);
      return;
    }
    setErro(undefined);
    definirPreco(produtoId, valor);
    setSalvo(true);
  }

  return (
    <form onSubmit={salvar} className="app-preco">
      <label className="app-visualmente-oculto" htmlFor={`preco-${produtoId}`}>Preço de venda de {descricao}</label>
      <span aria-hidden="true">R$</span>
      <input id={`preco-${produtoId}`} name="preco" inputMode="decimal" defaultValue={preco == null ? '' : preco.toFixed(2).replace('.', ',')} placeholder="0,00" aria-invalid={Boolean(erro)} aria-describedby={erro ? erroId : undefined} onChange={() => setSalvo(false)}/>
      <button type="submit" className="app-icone-botao app-salvar-preco">Salvar</button>
      {salvo && !erro && <Check className="app-preco-ok" size={16} aria-label="Preço aplicado"/>}
      {erro && <span id={erroId} className="app-preco-erro" role="alert">{erro}</span>}
    </form>
  );
}
