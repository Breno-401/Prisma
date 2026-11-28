import { test } from 'node:test';
import assert from 'node:assert/strict';
import { advanceAmbientStar } from '../src/lib/ambient-particle-motion.ts';

const star = { x: 0.75, y: 0.65, z: 0.7, phase: 0 };
const distance = p => Math.hypot((p.x - 0.52) * 1000, (p.y - 0.46) * 800);

test('estrelas se afastam do centro e as mais próximas avançam mais', () => {
  const near = advanceAmbientStar({ ...star, z: 1 }, 50, 1000, 800);
  const far = advanceAmbientStar({ ...star, z: 0.25 }, 50, 1000, 800);
  assert.ok(distance(near) > distance(far));
  assert.ok(distance(far) > distance(star));
  assert.equal(star.x, 0.75);
});

test('30 e 60 fps produzem o mesmo percurso em um segundo', () => {
  const advance = frames => {
    let point = star;
    for (let i = 0; i < frames; i++) point = advanceAmbientStar(point, 1000 / frames, 1000, 800);
    return point;
  };
  const a = advance(30), b = advance(60);
  assert.ok(Math.abs(a.x - b.x) < 1e-10);
  assert.ok(Math.abs(a.y - b.y) < 1e-10);
});

test('retomada limita saltos e dimensões inválidas não geram movimento', () => {
  assert.deepEqual(advanceAmbientStar(star, 10000, 1000, 800), advanceAmbientStar(star, 64, 1000, 800));
  assert.equal(advanceAmbientStar(star, 50, 0, 800), star);
  assert.equal(advanceAmbientStar(star, NaN, 1000, 800), star);
});
