import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resumirOportunidades,ordenarOportunidades,destinoOportunidade,validarArquivosDemo} from '../src/lib/demo/inteligencia.ts';
import {oportunidades} from '../src/lib/demo/motor.ts';
import {LOJA,FORNECEDORES,PRODUTOS,NOTAS,NOTA_PARA_IMPORTAR,PARAMETROS_INICIAIS,TRIBUTARIOS_INICIAIS} from '../src/lib/demo/dados.ts';
const estado={loja:LOJA,fornecedores:FORNECEDORES,produtos:PRODUTOS,notas:NOTAS,precos:{},margens:{},parametros:PARAMETROS_INICIAIS,tributarios:TRIBUTARIOS_INICIAIS};
test('initial potential derives from five opportunities on distinct products and categories',()=>{
 const resumo=resumirOportunidades(oportunidades(estado));
 assert.deepEqual(resumo,{potencialPrecos:149.6,potencialCompras:211,sobreposicao:false,potencialTotal:360.6,quantidade:5});
});
test('editing a price separates overlapping price and purchase benefits on the same product',()=>{
 const painel=oportunidades({...estado,notas:[...NOTAS,NOTA_PARA_IMPORTAR],precos:{'p-fone':55}});
 const resumo=resumirOportunidades(painel);
 assert.equal(resumo.sobreposicao,true);assert.equal(resumo.potencialTotal,null);
 assert.ok(resumo.potencialCompras>0&&resumo.potencialPrecos>0);
});
test('price changes recalculate opportunities; severity ordering and product destinations are preserved',()=>{
 const painel=oportunidades(estado),antes=JSON.stringify(painel);
 assert.equal(ordenarOportunidades(painel.oportunidades)[0].tipo,'PREJUIZO');
 assert.equal(JSON.stringify(painel),antes);
 assert.ok(!oportunidades({...estado,precos:{'p-panos':30}}).oportunidades.some(o=>o.produtoId==='p-panos'));
 for(const o of painel.oportunidades)assert.ok(destinoOportunidade(o).includes(o.produtoId));
});
test('upload validation accepts XML/ZIP, explains invalid files and supports empty-state recovery',()=>{
 assert.equal(validarArquivosDemo(['nota.XML','notas.zip']),null);
 assert.match(validarArquivosDemo([]),/exemplo/);
 assert.match(validarArquivosDemo(['foto.jpg']),/foto.jpg/);
});
