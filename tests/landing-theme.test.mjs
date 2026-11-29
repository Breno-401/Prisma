import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script,createContext} from 'node:vm';
import ts from 'typescript';
const source=ts.createSourceFile('layout.tsx',readFileSync(new URL('../src/app/layout.tsx',import.meta.url),'utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
let script;function visit(node){if(ts.isVariableDeclaration(node)&&node.name.getText(source)==='themeScript')script=node.initializer.text;ts.forEachChild(node,visit);}visit(source);
function initial(path,saved=null,blocked=false){const root={dataset:{}};const env=createContext({document:{documentElement:root},window:{location:{pathname:path},matchMedia:()=>({matches:true})},localStorage:{getItem(){if(blocked)throw Error('blocked');return saved;}}});new Script(script).runInContext(env);return root.dataset.theme;}
test('primeiro acesso público começa claro mesmo com sistema escuro',()=>{for(const path of ['/','/privacidade','/cookies','/termos/'])assert.equal(initial(path),'light');assert.equal(initial('/',null,true),'light');});
test('escolha explícita de tema é preservada nas páginas públicas',()=>{assert.equal(initial('/','dark'),'dark');assert.equal(initial('/cookies','light'),'light');});
test('padrão da aplicação interna continua acompanhando o sistema',()=>{assert.equal(initial('/plataforma'),'dark');assert.equal(initial('/plataforma/precificacao'),'dark');});
