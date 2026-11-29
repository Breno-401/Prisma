'use client';

import { useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import { useDemo } from '@/components/plataforma/demo';
import { lerDecimal } from '@/lib/entrada';
import { percentualFixo, percentualVariavel } from '@/lib/demo/motor';

/** Margem própria do produto. Vazio volta a usar a margem padrão da loja. */
export function CampoMargem({ produtoId, descricao, margem, propria, instancia = 'tabela' }: { produtoId: string; descricao: string; margem: number; propria: boolean; instancia?: string }) {
  const { estado, definirMargem } = useDemo();
  const [erro, setErro] = useState<string>();
  const [salvo, setSalvo] = useState(false);
  const campoId = `margem-${instancia}-${produtoId}`;
  const erroId = `${campoId}-erro`;

  function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const valor = lerDecimal(String(new FormData(evento.currentTarget).get('margem') ?? ''), 4);
    const margemEfetiva = valor ?? estado.parametros.margemDesejada;
    if (valor === undefined || !Number.isFinite(margemEfetiva) || margemEfetiva + percentualFixo(estado.parametros) + percentualVariavel(estado.parametros) >= 100) {
      setErro('Use uma margem que, somada às despesas e impostos, fique abaixo de 100%.');
      setSalvo(false);
      return;
    }
    setErro(undefined);
    definirMargem(produtoId, valor);
    setSalvo(true);
  }

  return (
    <form onSubmit={salvar} className="app-preco app-margem">
      <label className="app-visualmente-oculto" htmlFor={campoId}>Margem desejada de {descricao} (vazio usa a padrão)</label>
      <input
        key={`${margem}-${propria}`}
        id={campoId}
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
