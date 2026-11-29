'use client';

import { useId, useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import { useDemo } from '@/components/plataforma/demo';
import { lerDecimal } from '@/lib/entrada';

export function CampoPreco({ produtoId, descricao, preco }: { produtoId: string; descricao: string; preco: number | null }) {
  const { definirPreco } = useDemo();
  const [erro, setErro] = useState<string>();
  const [salvo, setSalvo] = useState(false);
  const campoId = useId();
  const erroId = `${campoId}-erro`;

  function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const valor = lerDecimal(String(new FormData(evento.currentTarget).get('preco') ?? ''));
    if (valor === undefined || (valor != null && (!Number.isFinite(valor) || valor <= 0))) {
      setErro('Informe um preço maior que zero, como 129,90. Deixe vazio para remover.');
      setSalvo(false);
      return;
    }
    setErro(undefined);
    definirPreco(produtoId, valor);
    setSalvo(true);
  }

  return <form id={`preco-${produtoId}`} onSubmit={salvar} className="app-preco app-comercial-preco">
    <label className="app-visualmente-oculto" htmlFor={campoId}>Preço de venda de {descricao}</label>
    <span aria-hidden="true">R$</span>
    <input id={campoId} name="preco" inputMode="decimal" defaultValue={preco == null ? '' : preco.toFixed(2).replace('.', ',')} placeholder="0,00" aria-invalid={Boolean(erro)} aria-describedby={erro ? erroId : `${campoId}-status`} onChange={() => { setSalvo(false); setErro(undefined); }}/>
    <button type="submit" className="app-icone-botao app-salvar-preco" aria-label={`Salvar preço de ${descricao}`}>Salvar</button>
    <span id={`${campoId}-status`} role="status" className="app-comercial-preco-status">{salvo && !erro && <><Check size={14} aria-hidden="true"/>{preco == null ? 'Preço removido' : 'Preço salvo'}</>}</span>
    {erro && <span id={erroId} className="app-preco-erro" role="alert">{erro}</span>}
  </form>;
}
