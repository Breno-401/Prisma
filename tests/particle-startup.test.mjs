import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Script, createContext } from 'node:vm';
import ts from 'typescript';
import * as model from '../src/components/vendor/brenoweb/connectaParticleModel.ts';
import * as mask from '../src/lib/prisma-mask.ts';

const code = ts.transpileModule(readFileSync(new URL('../src/components/vendor/brenoweb/ConnectaParticleField.tsx', import.meta.url), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React, jsxFactory: 'createElement' },
}).outputText;

function mount({ unsupported = false, viewportWidth = 1280, reduced = false } = {}) {
  const effects = [], frames = new Map(), images = [];
  const preferences = new Map();
  let nextFrame = 0, draws = 0, resolveFetch;
  const pixels = new Uint8ClampedArray(256 * 256 * 4);
  for (let i = 0; i < pixels.length; i += 4) pixels.set([6, 87, 249, 255], i);
  const context = { setTransform() {}, clearRect() {}, fillText() {}, drawImage() {}, fillRect() { draws++; }, getImageData() { return { data: pixels }; } };
  const canvas = () => ({ width: 0, height: 0, style: {}, getContext: () => unsupported ? null : context, addEventListener() {}, removeEventListener() {} });
  const root = { dataset: {}, getBoundingClientRect: () => ({ width: 800, height: 600, top: 0, bottom: 600 }) };
  const refs = [root, canvas(), canvas()];
  const react = { useRef: () => ({ current: refs.shift() }), useState: () => [viewportWidth, () => {}], useEffect: effect => effects.push(effect) };
  const sandbox = createContext({
    exports: {}, createElement: () => null,
    // XML parsing itself belongs to the browser; exercise the real sampler and engine here.
    require: name => name === 'react' ? react : name.includes('prisma-mask') ? { ...mask, preparePrismaMaskSvg: source => source } : name.includes('sharedPointerPosition') ? { subscribeToSharedPointerPosition: () => () => {} } : model,
    window: { innerWidth: viewportWidth, innerHeight: 900, devicePixelRatio: 1, matchMedia: query => {
      if (!preferences.has(query)) {
        const listeners = new Set();
        preferences.set(query, { matches: query.includes('reduced-motion') && reduced, listeners, addEventListener: (_type, fn) => listeners.add(fn), removeEventListener: (_type, fn) => listeners.delete(fn) });
      }
      return preferences.get(query);
    },
      addEventListener() {}, removeEventListener() {}, requestAnimationFrame: callback => { frames.set(++nextFrame, callback); return nextFrame; }, cancelAnimationFrame: id => frames.delete(id) },
    document: { hidden: false, documentElement: { dataset: { theme: 'light' } }, createElement: canvas, addEventListener() {}, removeEventListener() {} },
    fetch: () => new Promise(resolve => { resolveFetch = resolve; }),
    Image: class { naturalWidth = 256; naturalHeight = 256; constructor() { images.push(this); } },
    MutationObserver: class { observe() {} disconnect() {} },
    URL: { createObjectURL: () => 'blob:mask', revokeObjectURL() {} }, Blob, AbortController, performance: { now: () => 0 },
  });
  new Script(code).runInContext(sandbox);
  sandbox.exports.ConnectaParticleField({ presentation: 'hero', silhouetteSrc: '/prisma-symbol.svg', prismaMask: true, ambient: false, renderPadding: 90, framingScale: 1.18 });
  const cleanups = effects.map(effect => effect());
  return { root, frames, get draws() { return draws; },
    setReduced(value) { const media = preferences.get('(prefers-reduced-motion: reduce)'); media.matches = value; media.listeners.forEach(fn => fn({ matches: value })); },
    async load(ok = true) { resolveFetch({ ok, text: async () => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path fill="#0657f9" d="M0 0h10v10H0z"/></svg>' }); await new Promise(resolve => setImmediate(resolve)); },
    decode() { images.at(-1).onload(); }, failDecode() { images.at(-1).onerror(); },
    cleanup() { cleanups.reverse().forEach(cleanup => cleanup?.()); },
  };
}

for (const viewportWidth of [390, 1280]) test(`máscara lenta mantém o símbolo vazio e preserva a formação em ${viewportWidth}px`, async () => {
  const engine = mount({ viewportWidth });
  assert.equal(engine.root.dataset.particleState, 'loading');
  assert.equal(engine.draws, 0);
  assert.equal(engine.frames.size, 0);
  await engine.load();
  assert.equal(engine.root.dataset.particleState, 'loading', 'fetch não é suficiente: a imagem ainda precisa ser decodificada');
  engine.decode();
  assert.equal(engine.root.dataset.particleState, 'ready');
  assert.ok(engine.draws > 0);
  assert.equal(engine.frames.size, 1);
  assert.equal(Number(engine.root.dataset.shapeCount), viewportWidth >= 900 ? 1320 : 1050);
  engine.cleanup();
  assert.equal(engine.frames.size, 0);
  assert.equal(engine.root.dataset.particleState, 'loading');
});

test('movimento reduzido impede o loop e acompanha mudanças de preferência', async () => {
  const engine = mount({ reduced: true });
  await engine.load();
  engine.decode();
  assert.equal(engine.frames.size, 0);
  engine.setReduced(false);
  assert.equal(engine.frames.size, 1);
  engine.setReduced(true);
  assert.equal(engine.frames.size, 0);
  engine.cleanup();
});

test('falhas reais de canvas, rede ou decodificação habilitam o fallback', async () => {
  const unsupported = mount({ unsupported: true });
  assert.equal(unsupported.root.dataset.particleState, 'fallback');
  unsupported.cleanup();
  const network = mount();
  await network.load(false);
  assert.equal(network.root.dataset.particleState, 'fallback');
  network.cleanup();
  const decode = mount();
  await decode.load();
  decode.failDecode();
  assert.equal(decode.root.dataset.particleState, 'fallback');
  decode.cleanup();
});
