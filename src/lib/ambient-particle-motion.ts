import type { StarPoint } from '../components/vendor/brenoweb/connectaParticleModel.ts';

// Screen-space expansion and slow orbit, layered onto BrenoWeb's original stars.
// Seconds, rather than frames, keep the same perceived speed at 30 and 60 fps.
export function advanceAmbientStar(star: StarPoint, elapsedMs: number, width: number, height: number): StarPoint {
  if (width <= 0 || height <= 0 || !Number.isFinite(elapsedMs) || elapsedMs <= 0) return star;
  const seconds = Math.min(elapsedMs, 64) / 1000;
  const expansion = Math.exp((0.045 + star.z * 0.055) * seconds);
  const angle = (0.01 + star.z * 0.008) * seconds;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const x = (star.x - 0.52) * width, y = (star.y - 0.46) * height;
  return {
    ...star,
    x: 0.52 + (x * cos - y * sin) * expansion / width,
    y: 0.46 + (x * sin + y * cos) * expansion / height,
  };
}
