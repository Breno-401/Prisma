export type Point = { x: number; y: number };
export type PrismaPoint = Point & { z: number; phase: number; facet: number };

// Same coordinates as the SVG brand. Barycentric sampling preserves each facet.
const faces = [
  { points: [[51, 0], [0, 84], [51, 50]], facet: 0 },
  { points: [[51, 0], [51, 50], [100, 78]], facet: 1 },
  { points: [[0, 84], [69, 62], [100, 78]], facet: 2 },
  { points: [[0, 84], [100, 78], [77, 84]], facet: 2 },
  { points: [[0, 84], [51, 50], [69, 62]], facet: 3 },
] as const;

const areas = faces.map(({ points: [a, b, c] }) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2);
const totalArea = areas.reduce((sum, area) => sum + area, 0);
const fraction = (n: number) => n - Math.floor(n);

export function createPrismaTargets(count: number): PrismaPoint[] {
  const budget = Math.max(0, Math.min(6000, Number.isFinite(count) ? Math.floor(count) : 0));
  return Array.from({ length: budget }, (_, i) => {
    let areaPosition = fraction((i + 1) * 0.61803398875) * totalArea;
    let faceIndex = 0;
    while (faceIndex < faces.length - 1 && areaPosition > areas[faceIndex]) areaPosition -= areas[faceIndex++];
    const { points: [a, b, c], facet } = faces[faceIndex];
    const u = Math.sqrt(fraction((i + 1) * 0.754877666));
    const v = fraction((i + 1) * 0.569840291);
    return {
      x: (1 - u) * a[0] + u * (1 - v) * b[0] + u * v * c[0],
      y: (1 - u) * a[1] + u * (1 - v) * b[1] + u * v * c[1],
      z: (facet === 0 ? -0.12 : facet === 1 ? 0.18 : 0.04) + fraction(i * 0.3183) * 0.06,
      phase: fraction(i * 0.41421356) * Math.PI * 2,
      facet,
    };
  });
}

// Reused from Breno-401/breno-web/src/components/connectaParticleModel.ts.
// Preserve the original spring, damping, local repulsion and swirl behavior.
export function applyPointerSpring(offset: Point, velocity: Point, projectedPoint: Point, pointer: Point, swirl: number) {
  const dx = projectedPoint.x + offset.x - pointer.x;
  const dy = projectedPoint.y + offset.y - pointer.y;
  const distanceSquared = dx * dx + dy * dy;
  let vx = velocity.x;
  let vy = velocity.y;
  if (distanceSquared < 150 * 150 && distanceSquared > 0.01) {
    const distance = Math.sqrt(distanceSquared);
    const falloff = 1 - distance / 150;
    const force = falloff * falloff * 6.4 / distance;
    vx += dx * force - dy * force * swirl;
    vy += dy * force + dx * force * swirl;
  }
  vx = (vx - offset.x * 0.038) * 0.87;
  vy = (vy - offset.y * 0.038) * 0.87;
  const nextOffset = { x: offset.x + vx, y: offset.y + vy };
  const detached = Math.abs(nextOffset.x) + Math.abs(nextOffset.y);
  return {
    offset: nextOffset,
    velocity: { x: vx, y: vy },
    alphaFactor: detached > 2 ? Math.min(1, Math.max(0.25, 1 - detached / 170)) : 1,
  };
}
