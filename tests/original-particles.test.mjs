import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyPointerSpring, advanceShapeYaw, MAX_MARK_YAW, morphPoint, SHAPE_POINT_COUNT, getShapeAlpha, getShapeSize } from '../src/components/vendor/brenoweb/connectaParticleModel.ts';
import { createPrismaMaskTargets } from '../src/lib/prisma-mask.ts';

test('preserves original density, initial reconstruction, opacity and point size', () => {
  assert.equal(SHAPE_POINT_COUNT, 1050);
  assert.deepEqual(morphPoint({x:1,y:1,z:1},{x:0,y:0,z:0}),{x:0.955,y:0.955,z:0.955});
  assert.deepEqual(morphPoint({x:1,y:1,z:1},{x:0,y:0,z:0},true),{x:0,y:0,z:0});
  assert.equal(getShapeSize(1),1.9);
  assert.ok(Math.abs(getShapeAlpha(1,true)-0.64)<1e-12);
});

test('repulsion reaches 150px and reconstruction returns to the original position', () => {
  const source={x:120,y:0};
  let result=applyPointerSpring({x:0,y:0},{x:0,y:0},source,{x:0,y:0},0.4);
  assert.ok(result.offset.x>0, 'the original 150px radius must reach points beyond 93px');
  assert.deepEqual(applyPointerSpring({x:0,y:0},{x:0,y:0},{x:160,y:0},{x:0,y:0},0).offset,{x:0,y:0});
  for(let i=0;i<360;i++) result=applyPointerSpring(result.offset,result.velocity,source,{x:-10000,y:-10000},0.4);
  assert.ok(Math.hypot(result.offset.x,result.offset.y)<0.001);
});

test('the original idle rotation traverses its full arc without inverting the mark', () => {
  let state={rotationY:0,velocityY:0.0022,direction:1};
  let min=0,max=0;
  for(let i=0;i<3500;i++) { state=advanceShapeYaw(state.rotationY,state.velocityY,state.direction); min=Math.min(min,state.rotationY);max=Math.max(max,state.rotationY);assert.ok(Math.abs(state.rotationY)<=MAX_MARK_YAW); }
  assert.ok(max>1 && min< -1);
});

test('mask sampling keeps the original budget, all face colors and mask proportions', () => {
  const width=40,height=32,pixels=new Uint8ClampedArray(width*height*4);
  const colors=[[7,21,47],[6,182,240],[6,87,249],[217,240,255]];
  for(let y=2;y<height-2;y++)for(let x=2;x<width-2;x++)pixels.set([...colors[(x<20?0:1)+(y<16?0:2)],255],(y*width+x)*4);
  const points=createPrismaMaskTargets(pixels,width,height,SHAPE_POINT_COUNT);
  assert.equal(points.length,1050);
  assert.equal(new Set(points.map(p=>p.color)).size,4);
  assert.ok(points.every(p=>p.x>=-0.96&&p.x<=0.96&&p.y>=-0.77&&p.y<=0.77));
  assert.equal(createPrismaMaskTargets(new Uint8ClampedArray(16),2,2,1050),null);
});
