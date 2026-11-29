import { landingPlans, landingPlanFAQ, landingPlanDisclaimer } from '../src/lib/landing-plans.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import { documentLocaleTag, isLocale, translate, formatMoney } from '../src/lib/locale.ts';
import { translations } from '../src/lib/translations.ts';

test('idiomas válidos, espaços e substituições preservam texto e valores', () => {
  assert.deepEqual(['pt','en','es','de',null].map(isLocale),[true,true,true,false,false]);
  assert.equal(translate(' Meu diagnóstico ', 'pt'),' Meu diagnóstico ');
  assert.equal(translate('Meu diagnóstico','en'),'My diagnosis');
  assert.equal(translate('Meu diagnóstico','es'),'Mi diagnóstico');
  assert.equal(translate('{amount} {direction} por unidade.','en',{amount:'R$10.00',direction:'more'}),'R$10.00 more per unit.');
  assert.equal(translate(' ', 'es'), ' ');
});

test('inglês e espanhol têm traduções e os mesmos parâmetros da origem', () => {
  const placeholders = text => [...text.matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort();
  for (const [source,pair] of Object.entries(translations)) for (const target of pair) {
    assert.ok(target.trim(),source);
    assert.deepEqual(placeholders(target),placeholders(source),source);
  }
});

test('formatos locais preservam a moeda brasileira e o valor sem conversão', () => {
  assert.match(formatMoney(129.9,'en'), /129\.90/);
  assert.match(formatMoney(129.9,'es'), /129,90/);
  for(const locale of ['pt','en','es']) assert.match(formatMoney(129.9,locale), /R\$|BRL/);
});

test('todas as mensagens literais usadas pela interface têm tradução', () => {
  const directory=new URL('../src/components/',import.meta.url);
  const missing=[];
  for(const filename of fs.readdirSync(directory).filter(n=>n.endsWith('.tsx'))){
    const source=ts.createSourceFile(filename,fs.readFileSync(new URL(filename,directory),'utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
    const visit=n=>{
      if(ts.isCallExpression(n)&&n.expression.getText(source)==='t'&&n.arguments[0]&&ts.isStringLiteral(n.arguments[0])){
        const key=n.arguments[0].text.trim();
        if(key&&!translations[key])missing.push(`${filename}: ${key}`);
      }
      ts.forEachChild(n,visit);
    };visit(source);
  }
  assert.deepEqual(missing,[]);
});

test('catálogo comercial centralizado possui traduções completas',()=>{
 const copy=[landingPlanFAQ,landingPlanDisclaimer,...landingPlans.flatMap(plan=>[plan.audience,plan.value,...plan.features])];
 for(const label of copy)for(const locale of ['en','es'])assert.notEqual(translate(label,locale),label,label+' / '+locale);
});

test('idioma do documento respeita a plataforma em português sem substituir a preferência da landing',()=>{
 for(const locale of ['pt','en','es'])for(const path of ['/plataforma','/plataforma/notas/n-812'])assert.equal(documentLocaleTag(locale,path),'pt-BR');
 assert.equal(documentLocaleTag('en','/'),'en-US');assert.equal(documentLocaleTag('es','/privacidade'),'es-ES');assert.equal(documentLocaleTag('en','/plataforma-exemplo'),'en-US');
});
