'use client';

import Link from 'next/link';
import { useRef, useState, type FormEvent } from 'react';
import { CircleAlert, CircleCheck, Copy, FileUp } from 'lucide-react';
import { useDemo } from '@/components/plataforma/demo';
import { Mensagem } from '@/components/plataforma/formulario';
import { moeda } from '@/lib/formatar';
import type { ResultadoImportacao } from '@/lib/tipos-api';

const ICONES = { IMPORTADA: CircleCheck, DUPLICADA: Copy, ERRO: CircleAlert } as const;
const ROTULOS = { IMPORTADA: 'Importada', DUPLICADA: 'Já importada', ERRO: 'Erro' } as const;

export function ImportarNotas() {
  const { importar } = useDemo();
  const entrada = useRef<HTMLInputElement>(null);
  const [erro, setErro] = useState<string>();
  const [resultado, setResultado] = useState<ResultadoImportacao>();

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    const nomes = [...(entrada.current?.files ?? [])].map((arquivo) => arquivo.name);
    if (nomes.length === 0) {
      setErro('Escolha pelo menos um arquivo .xml ou .zip.');
      return;
    }
    setErro(undefined);
    setResultado(importar(nomes));
    if (entrada.current) entrada.current.value = '';
  }

  return (
    <section className="app-cartao app-importacao" aria-labelledby="importar">
      <form onSubmit={enviar} className="app-importacao-form">
        <div>
          <h2 id="importar">Importar XML de notas de compra</h2>
          <p>Envie os XMLs das NF-e que seus fornecedores emitiram para a loja, soltos ou num .zip. Na demonstração, qualquer arquivo simula a leitura de uma nota fictícia.</p>
        </div>
        <label className="app-arquivo">
          <FileUp size={20} aria-hidden="true"/>
          <span>Escolher arquivos .xml ou .zip</span>
          <input ref={entrada} type="file" name="arquivos" accept=".xml,.zip,text/xml,application/xml,application/zip" multiple/>
        </label>
        <button type="submit" className="button button-primary app-botao-largo">Importar notas</button>
      </form>

      {erro && <Mensagem tipo="erro">{erro}</Mensagem>}

      {resultado && (
        <div className="app-resultado" role="status">
          <p>
            <strong>{resultado.importadas}</strong> importada{resultado.importadas === 1 ? '' : 's'},{' '}
            <strong>{resultado.duplicadas}</strong> já existente{resultado.duplicadas === 1 ? '' : 's'},{' '}
            <strong>{resultado.comErro}</strong> com erro.
          </p>
          <ul>
            {resultado.arquivos.map((arquivo, indice) => {
              const Icone = ICONES[arquivo.situacao];
              return (
                <li key={`${arquivo.arquivo}-${indice}`} className={`app-resultado-${arquivo.situacao.toLowerCase()}`}>
                  <Icone size={18} aria-hidden="true"/>
                  <div>
                    <span className="app-resultado-arquivo">{arquivo.arquivo}</span>
                    <span>
                      {ROTULOS[arquivo.situacao]}
                      {arquivo.numero != null && <> · NF {arquivo.numero}</>}
                      {arquivo.fornecedor && <> · {arquivo.fornecedor}</>}
                      {arquivo.valorTotal != null && <> · {moeda(arquivo.valorTotal)}</>}
                      {arquivo.mensagem && <> · {arquivo.mensagem}</>}
                    </span>
                  </div>
                  {arquivo.notaId && <Link href={`/plataforma/notas/${arquivo.notaId}`}>Ver nota</Link>}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
