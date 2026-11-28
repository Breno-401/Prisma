import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Script, createContext } from 'node:vm';
import ts from 'typescript';
const source=ts.transpileModule(readFileSync(new URL('../src/components/landing-motion.tsx',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.React,jsxFactory:'createElement'}}).outputText;
function mount({reduce=false,top=1200,roiStart='',supported=true}={}){
 const effects=[],animations=[],observed=[],events=[],preferences=new Map();let callback,options;
 function element(kind){return{kind,dataset:{},parentElement:null,children:[],style:{getPropertyValue:()=>roiStart},getBoundingClientRect:()=>({top,bottom:top+400}),contains:()=>false,matches:s=>kind==='track'?s.includes('track'):kind==='heading'?s.includes('tax-section-heading'):false,querySelectorAll:()=>[],animate:(frames,timing)=>{const a={frames,timing,finish(){this.onfinish?.();},cancel(){this.oncancel?.();}};animations.push(a);return a;}};}
 const heading=element('heading'),workspace=element('workspace'),child=element('heading'),bar=element('bar'),track=element('track');track.querySelectorAll=()=>[bar];
 const surface={dataset:{},children:[heading,workspace],addEventListener(){},removeEventListener(){},querySelectorAll:s=>s==='.composition-track,.supplier-cost-track'?[track]:s.includes('tax-section-heading >h2')?[heading,child]:s.includes('.invoice-workspace,')?[workspace]:[]};
 heading.parentElement=surface;workspace.parentElement=surface;child.parentElement=workspace;workspace.children=[child];
 function FakeElement(){};FakeElement.prototype.animate=()=>{};
 const env=createContext({exports:{},createElement:()=>null,Element:FakeElement,require:name=>name==='react'?{useLayoutEffect:fn=>effects.push(fn),useRef:()=>({current:surface})}:{},
 window:{innerHeight:900,addEventListener:type=>events.push(type),removeEventListener(){},matchMedia:query=>{if(!preferences.has(query)){const listeners=new Set();preferences.set(query,{matches:query.includes('reduced-motion')?reduce:false,addEventListener:(_t,fn)=>listeners.add(fn),removeEventListener:(_t,fn)=>listeners.delete(fn),listeners});}return preferences.get(query);}},
 document:{hidden:false,activeElement:null,addEventListener(){},removeEventListener(){}},getComputedStyle:()=>({transform:'matrix(0.8, 0, 0, 1, 0, 0)'}),
 IntersectionObserver:supported?class{constructor(fn,config){callback=fn;options=config;}observe(node){observed.push(node);}unobserve(){}disconnect(){}}:undefined,
 });new Script(source).runInContext(env);env.exports.LandingMotion({children:null});const cleanup=effects[0]();
 return{heading,workspace,child,track,animations,observed,options,events,surface,enter:(node=heading)=>callback([{target:node,isIntersecting:true}]),reduce(){const m=preferences.get('(prefers-reduced-motion: reduce)');m.matches=true;m.listeners.forEach(fn=>fn());},cleanup};
}
test('entrada é preparada fora da viewport, tem um dono e só ocorre uma vez',()=>{
 const ui=mount();assert.equal(ui.heading.dataset.revealState,'pending');assert.equal(ui.workspace.dataset.revealState,'pending');assert.equal(ui.child.dataset.revealState,undefined);assert.ok(!ui.observed.includes(ui.child));assert.equal(ui.animations.length,0);
 ui.enter();assert.equal(ui.animations.length,1);assert.equal(ui.animations[0].timing.duration,600);assert.equal(ui.animations[0].timing.easing,'cubic-bezier(0.22, 1, 0.36, 1)');assert.equal(ui.animations[0].frames[0].transform,'translate3d(0,20px,0)');
 ui.animations[0].finish();assert.equal(ui.heading.dataset.revealState,undefined);ui.enter();assert.equal(ui.animations.length,1);assert.ok(!ui.events.includes('scroll'));ui.cleanup();
});
test('reload no meio da página e ambientes sem observer mantêm conteúdo visível',()=>{
 for(const options of [{top:200},{supported:false}]){const ui=mount(options);assert.equal(ui.heading.dataset.revealState,undefined);assert.equal(ui.observed.length,0);ui.cleanup();}
});
test('movimento reduzido limpa entradas pendentes e finaliza entradas ativas',()=>{
 const ui=mount();ui.enter();ui.reduce();assert.equal(ui.heading.dataset.revealState,undefined);assert.equal(ui.workspace.dataset.revealState,undefined);assert.equal(ui.surface.dataset.landingMotion,'reduced');ui.cleanup();
 const reduced=mount({reduce:true});assert.equal(reduced.observed.length,0);assert.equal(reduced.animations.length,0);reduced.cleanup();
});
test('barras preservam proporção e origem da parcela sem repetir no scroll',()=>{
 const ui=mount({roiStart:'12.475%'});ui.enter(ui.track);assert.equal(ui.animations[0].frames[0].transform,'translateX(12.475%) scaleX(0)');assert.equal(ui.animations[0].frames.at(-1).transform,'matrix(0.8, 0, 0, 1, 0, 0)');ui.enter(ui.track);assert.equal(ui.animations.length,1);ui.cleanup();
});
