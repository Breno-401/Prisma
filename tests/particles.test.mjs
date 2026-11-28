import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPrismaTargets, applyPointerSpring } from '../src/lib/particle-model.ts';

test('sampling preserves the logo bounds, facets and requested budget', () => {
  const points = createPrismaTargets(1600);
  assert.equal(points.length, 1600);
  assert.ok(points.every(p => p.x >= 0 && p.x <= 100 && p.y >= 0 && p.y <= 84));
  assert.equal(new Set(points.map(p => p.facet)).size, 4);
});

test('cursor disperses nearby particles and the spring returns them to origin', () => {
  let result = applyPointerSpring({x:0,y:0}, {x:0,y:0}, {x:20,y:10}, {x:0,y:0}, 0.4);
  assert.ok(Math.hypot(result.offset.x,result.offset.y) > 0);
  for(let i=0;i<360;i++) result=applyPointerSpring(result.offset,result.velocity,{x:20,y:10},{x:-10000,y:-10000},0.4);
  assert.ok(Math.hypot(result.offset.x,result.offset.y) < 0.001);
});
