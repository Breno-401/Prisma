import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Script, createContext } from 'node:vm';
import ts from 'typescript';

const source = ts.transpileModule(readFileSync(new URL('../src/components/landing-motion.tsx',import.meta.url),'utf8'),{
  compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.React,jsxFactory:'createElement'},
}).outputText;

function mount(reduce=false,roiStart='') {
  const effects=[],animations=[],observed=[],preferences=new Map();
  let callback,options;
  function target(kind) { return { kind,parentElement:null,contains:()=>false,matches:selector=>kind==='track'&&selector.includes('track'),
    querySelectorAll:()=>[],animate:(frames,timing)=>{
      const animation={frames,timing,finished:false,finish(){this.finished=true;this.onfinish?.();},cancel(){this.oncancel?.();}};
      animations.push(animation); return animation;
    } }; }
  const heading=target('heading'),bar=target('bar'),track=target('track');
  bar.style={getPropertyValue:()=>roiStart};
  track.querySelectorAll=()=>[bar];
  const surface={dataset:{},style:{setProperty(){},removeProperty(){}},addEventListener(){},removeEventListener(){},
    querySelector:()=>null,querySelectorAll:selector=>selector.includes('tax-section-heading')?[heading]:selector==='.composition-track,.supplier-cost-track'?[track]:[]};
  const env=createContext({exports:{},createElement:()=>null,require:name=>name==='react'?{useEffect:fn=>effects.push(fn),useRef:()=>({current:surface})}:{},
    window:{innerWidth:1440,innerHeight:900,scrollY:0,requestAnimationFrame:()=>1,cancelAnimationFrame(){},addEventListener(){},removeEventListener(){},matchMedia:query=>{
      if(!preferences.has(query)){const listeners=new Set();preferences.set(query,{matches:query.includes('reduced-motion')?reduce:false,addEventListener:(_type,fn)=>listeners.add(fn),removeEventListener:(_type,fn)=>listeners.delete(fn),listeners});}
      return preferences.get(query);
    }},document:{hidden:false,activeElement:null,documentElement:{scrollHeight:5000},addEventListener(){},removeEventListener(){}},navigator:{hardwareConcurrency:8},
    getComputedStyle:()=>({transform:'matrix(0.8, 0, 0, 1, 0, 0)'}),
    IntersectionObserver:class {constructor(fn,config){callback=fn;options=config;}observe(node){observed.push(node);}unobserve(){}disconnect(){}},
  });
  new Script(source).runInContext(env);env.exports.LandingMotion({children:null});const cleanup=effects[0]();
  return{animations,options,observed,surface,enter:(node=heading)=>callback([{target:node,isIntersecting:true}]),track,
    reduce(){const media=preferences.get('(prefers-reduced-motion: reduce)');media.matches=true;media.listeners.forEach(fn=>fn());},cleanup};
}

test('reveal espera entrada real, tem contraste perceptível e acontece uma vez',()=>{
  const ui=mount();
  assert.equal(ui.animations.length,0,'conteúdo abaixo da dobra não anima na montagem');
  assert.ok(parseFloat(ui.options.rootMargin.split(' ')[2])<=0,'não antecipar a entrada fora da viewport');
  ui.enter();assert.equal(ui.animations.length,1);
  assert.ok(ui.animations[0].frames[0].opacity<0.5,'entrada deve ser perceptível');
  ui.enter();assert.equal(ui.animations.length,1);
  ui.reduce();assert.equal(ui.animations[0].finished,true);assert.equal(ui.surface.dataset.landingMotion,'reduced');ui.cleanup();
});

test('crescimento da barra preserva a proporção calculada e movimento reduzido não desloca',()=>{
  const ui=mount();ui.enter(ui.track);
  assert.equal(ui.animations[0].frames.at(-1).transform,'matrix(0.8, 0, 0, 1, 0, 0)');ui.cleanup();
  const reduced=mount(true);reduced.enter();assert.equal(reduced.animations.length,0);reduced.cleanup();
});

test('barra de retorno mantém o deslocamento da parcela desde o primeiro frame',()=>{
  const ui=mount(false,'12.475%');ui.enter(ui.track);
  assert.equal(ui.animations[0].frames[0].transform,'translateX(12.475%) scaleX(0)');
  assert.equal(ui.animations[0].frames.at(-1).transform,'matrix(0.8, 0, 0, 1, 0, 0)');ui.cleanup();
  const reduced=mount(true,'12.475%');reduced.enter(reduced.track);
  assert.equal(reduced.animations.length,0);reduced.cleanup();
});
