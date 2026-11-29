import {test} from 'node:test';
import assert from 'node:assert/strict';
import {monitorarCustos,resumirImpactoNota} from '../src/lib/demo/monitor.ts';
import {LOJA,FORNECEDORES,PRODUTOS,NOTAS,NOTA_PARA_IMPORTAR,PARAMETROS_INICIAIS,TRIBUTARIOS_INICIAIS} from '../src/lib/demo/dados.ts';
import {analisar} from '../src/lib/demo/motor.ts';
const estado={loja:LOJA,fornecedores:FORNECEDORES,produtos:PRODUTOS,notas:NOTAS,precos:{},margens:{},parametros:PARAMETROS_INICIAIS,tributarios:TRIBUTARIOS_INICIAIS};
test('monitor compares the most recent two purchases and holds current selling price constant',()=>{
 const antes=JSON.stringify(estado),fone=monitorarCustos(estado).find(p=>p.produtoId==='p-fone');
 assert.equal(fone.anterior.custoEconomico,41.2);assert.equal(fone.atual.custoEconomico,48);
 assert.equal(fone.variacaoUnitaria,6.8);assert.equal(fone.variacaoPercentual,16.5);
 assert.equal(fone.impactoResultadoUnitario,-6.8);assert.equal(fone.impactoLote,-136);
 assert.equal(fone.margemAtual,analisar(48,79.9,estado.parametros).margemLiquida);
 assert.equal(JSON.stringify(estado),antes);
});
test('the supplied sample actually lowers two costs and updates related economic analyses',()=>{
 const depois={...estado,notas:[...NOTAS,NOTA_PARA_IMPORTAR]};const resumo=resumirImpactoNota(depois,NOTA_PARA_IMPORTAR.id);
 assert.equal(resumo.produtosIdentificados,2);assert.equal(resumo.alteracoes.length,2);
 const mochila=resumo.alteracoes.find(p=>p.produtoId==='p-mochila'),panos=resumo.alteracoes.find(p=>p.produtoId==='p-panos');
 assert.deepEqual([mochila.anterior.custoEconomico,mochila.atual.custoEconomico,mochila.variacaoUnitaria,mochila.impactoLote],[71.4,67.2,-4.2,42]);
 assert.deepEqual([panos.anterior.custoEconomico,panos.atual.custoEconomico,panos.impactoResultadoUnitario,panos.impactoLote],[11.5,10.9,.6,24]);
 assert.equal(monitorarCustos(estado).some(p=>p.produtoId==='p-mochila'),false);
 assert.ok(resumo.oportunidadesRelacionadas.some(o=>o.produtoId==='p-mochila'));
});
test('missing price yields no invented margin/loss, and selling-price edits recalculate consequences',()=>{
 const caderno=monitorarCustos(estado).find(p=>p.produtoId==='p-caderno');
 assert.equal(caderno.precoAtual,null);assert.equal(caderno.impactoLote,null);assert.equal(caderno.margemAtual,null);
 const fone=monitorarCustos({...estado,precos:{'p-fone':100}}).find(p=>p.produtoId==='p-fone');
 assert.equal(fone.impactoResultadoUnitario,-6.8);assert.equal(fone.margemAtual,analisar(48,100,estado.parametros).margemLiquida);
 assert.equal(resumirImpactoNota(estado,'missing'),null);
});
test('credit assumptions are applied by the existing engine once in historical unit costs',()=>{
 const monitor=monitorarCustos({...estado,tributarios:{...estado.tributarios,creditaIcms:true}});
 const fone=monitor.find(p=>p.produtoId==='p-fone');
 assert.equal(fone.atual.custoEconomico,(960-161.5)/20);
 assert.ok(Math.abs(fone.anterior.custoEconomico-(618-105.06)/15)<.000001);
 assert.ok(Number.isFinite(fone.variacaoPercentual));
});
