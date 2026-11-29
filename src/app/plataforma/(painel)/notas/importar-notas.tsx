'use client';

import Link from 'next/link';
import {ResultadoNota} from '@/components/plataforma/resultado-nota';
import {useRef,useState,type ChangeEvent,type DragEvent,type FormEvent} from 'react';
import {ArrowRight,CircleAlert,CircleCheck,Copy,FileUp,LoaderCircle} from 'lucide-react';
import {useDemo} from '@/components/plataforma/demo';
import {Mensagem} from '@/components/plataforma/formulario';
import {validarArquivosDemo} from '@/lib/demo/inteligencia';
import {NOTA_PARA_IMPORTAR} from '@/lib/demo/dados';
import {moeda} from '@/lib/formatar';
import type {ResultadoImportacao} from '@/lib/tipos-api';

const icones={IMPORTADA:CircleCheck,DUPLICADA:Copy,ERRO:CircleAlert};
const rotulos={IMPORTADA:'Adicionada à demonstração',DUPLICADA:'Já existe na sessão',ERRO:'Não adicionada'};

export function ImportarNotas(){
 const {importar}=useDemo();
 const input=useRef<HTMLInputElement>(null),ocupada=useRef(false),profundidade=useRef(0);
 const [nomes,setNomes]=useState<string[]>([]),[arrastando,setArrastando]=useState(false),[processando,setProcessando]=useState(false);
 const [erro,setErro]=useState<string|null>(null),[resultado,setResultado]=useState<ResultadoImportacao>();
 function selecionar(novos:string[]){setResultado(undefined);const erro=validarArquivosDemo(novos);setErro(erro);setNomes(erro?[]:novos);}
 function selecionarInput(e:ChangeEvent<HTMLInputElement>){selecionar(Array.from(e.target.files??[],f=>f.name));}
 function soltar(e:DragEvent){e.preventDefault();profundidade.current=0;setArrastando(false);if(!ocupada.current)selecionar(Array.from(e.dataTransfer.files,f=>f.name));}
 async function executar(arquivos:string[]){
  if(ocupada.current)return;
  const erro=validarArquivosDemo(arquivos);if(erro){setErro(erro);return;}
  ocupada.current=true;setErro(null);setProcessando(true);setResultado(undefined);
  // Yield one paint for honest state feedback; no fake network or fiscal processing delay.
  await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));
  try{setResultado(importar(arquivos));setNomes([]);if(input.current)input.current.value='';}
  catch{setErro('Não foi possível atualizar a demonstração. Tente novamente ou utilize a nota de exemplo.');}
  finally{ocupada.current=false;setProcessando(false);}
 }
 function enviar(e:FormEvent){e.preventDefault();void executar(nomes);}
 const exemplo=()=>{setNomes([]);void executar([`nota-exemplo-${NOTA_PARA_IMPORTAR.numero}.xml`]);};
 const produto=NOTA_PARA_IMPORTAR.itens[0].produtoId;
 return <section className="app-cartao app-importacao" aria-labelledby="importar">
  <form onSubmit={enviar}>
   <div className="app-dropzone" data-dragging={arrastando} aria-busy={processando} onDragEnter={e=>{e.preventDefault();profundidade.current++;setArrastando(true);}} onDragOver={e=>e.preventDefault()} onDragLeave={e=>{e.preventDefault();profundidade.current--;if(profundidade.current<=0)setArrastando(false);}} onDrop={soltar}>
    <FileUp size={30} strokeWidth={1.5} aria-hidden="true"/><h2 id="importar">Uma nota. Novas perspectivas.</h2><p>Arraste arquivos XML ou ZIP para começar, ou selecione uma nota de exemplo. Descubra o custo dos produtos e continue para a análise de preços.</p>
    <div className="app-drop-acoes"><label className="app-arquivo"><span>Selecionar arquivos</span><input ref={input} type="file" multiple accept=".xml,.zip,text/xml,application/xml,application/zip" aria-label="Selecionar arquivos XML ou ZIP" onChange={selecionarInput} disabled={processando}/></label><button type="button" className="button button-primary" onClick={exemplo} disabled={processando}>Utilizar nota fiscal de exemplo<ArrowRight size={16}/></button></div>
    <p>Formatos aceitos: .xml e .zip · Nenhum arquivo é enviado.</p>
    {nomes.length>0&&<><ul className="app-arquivos-selecionados" aria-label="Arquivos selecionados">{nomes.map((nome,i)=><li key={`${nome}-${i}`}>{nome}</li>)}</ul><button className="button button-primary" type="submit" disabled={processando}>Simular importação de {nomes.length} arquivo{nomes.length===1?'':'s'}</button></>}
    {processando&&<p role="status"><LoaderCircle className="app-girando" size={16} aria-hidden="true"/>Atualizando a demonstração…</p>}
   </div>
  </form>
  <p className="app-nota-rodape">Demonstração: a seleção simula a leitura da mesma NF {NOTA_PARA_IMPORTAR.numero}, com {NOTA_PARA_IMPORTAR.itens.length} produtos fictícios. O conteúdo dos arquivos não é lido. Não é importação ou validação fiscal real.</p>
  {erro&&<Mensagem tipo="erro">{erro}</Mensagem>}
  {resultado&&<div className="app-resultado" role="status"><div className="app-importacao-confirmada"><p><strong>{resultado.importadas>0?'Nota de exemplo adicionada.':'Esta nota já está na demonstração.'}</strong><br/>{resultado.importadas>0?'Custos, preços sugeridos e oportunidades foram recalculados.':'Nenhum registro foi duplicado. Você pode continuar a análise.'}</p><Link href={`/plataforma/precificacao?simular=${produto}#simulador`} className="button button-secondary">Analisar impacto<ArrowRight size={15}/></Link></div><ResultadoNota notaId={NOTA_PARA_IMPORTAR.id}/><ul>{resultado.arquivos.map((a,i)=>{const Icone=icones[a.situacao];return <li key={`${a.arquivo}-${i}`} className={`app-resultado-${a.situacao.toLowerCase()}`}><Icone size={18}/><div><span className="app-resultado-arquivo">{a.arquivo}</span><span>{rotulos[a.situacao]}{a.numero!=null&&` · NF ${a.numero}`}{a.fornecedor&&` · ${a.fornecedor}`}{a.itens!=null&&` · ${a.itens} itens`}{a.valorTotal!=null&&` · ${moeda(a.valorTotal)}`}{a.mensagem&&` · ${a.mensagem}`}</span></div><Link href={`/plataforma/notas/${a.notaId??NOTA_PARA_IMPORTAR.id}`} className="app-link-acao">Ver detalhes</Link></li>;})}</ul><Link className="app-link-acao" href={`/plataforma/produtos?produto=${produto}`}>Ver produtos e custos atualizados<ArrowRight size={15}/></Link></div>}
 </section>;
}
