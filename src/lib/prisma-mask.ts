export type PrismaMaskTarget = { x: number; y: number; z: number; color: string; darkColor: string };

// Geometry/color adapter only. Physics, projection, point count and reconstruction
// remain in the unchanged BrenoWeb model. Coordinates and jitter match its sampler.
export function createPrismaMaskTargets(pixels: ArrayLike<number>, width: number, height: number, count: number): PrismaMaskTarget[] | null {
  if (width <= 0 || height <= 0 || pixels.length < width * height * 4) return null;
  const filled: number[] = [];
  const boundary: number[] = [];
  const opaque = (x: number, y: number) => x >= 0 && x < width && y >= 0 && y < height && pixels[(y * width + x) * 4 + 3] > 128;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!opaque(x, y)) continue;
      const index = y * width + x;
      filled.push(index);
      const colorEdge = [[-1, 0], [1, 0], [0, -1], [0, 1]].some(([dx, dy]) => {
        if (!opaque(x + dx, y + dy)) return true;
        const neighbor = ((y + dy) * width + x + dx) * 4;
        const current = index * 4;
        return Math.abs(pixels[current] - pixels[neighbor]) + Math.abs(pixels[current + 1] - pixels[neighbor + 1]) + Math.abs(pixels[current + 2] - pixels[neighbor + 2]) > 80;
      });
      if (colorEdge) boundary.push(index);
    }
  }
  if (!filled.length || !boundary.length) return null;
  return Array.from({ length: count }, (_, index) => {
    // Retain a defined outline and every internal facet, with surface points too.
    const pool = index % 3 === 2 ? filled : boundary;
    const pixel = pool[(index * 7919) % pool.length];
    const x = pixel % width;
    const y = Math.floor(pixel / width);
    const rgb = [pixels[pixel * 4], pixels[pixel * 4 + 1], pixels[pixel * 4 + 2]];
    const brightness = rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
    const dark = brightness < 110 ? rgb.map((value, channel) => Math.round(value * 0.35 + [110, 175, 255][channel] * 0.65)) : rgb;
    return {
      x: ((x / width) * 2 - 1) * 0.95 + (Math.sin(index * 78.233) * 43758.5453) % 0.008,
      y: (((y / height) * 2 - 1) * (height / width)) * 0.95 + (Math.sin(index * 39.425) * 43758.5453) % 0.008,
      z: (Math.sin(index * 12.9898) * 43758.5453) % 0.1,
      color: `rgb(${rgb.join(',')})`,
      darkColor: `rgb(${dark.join(',')})`,
    };
  });
}

export function preparePrismaMaskSvg(source: string): string | null {
  const document = new DOMParser().parseFromString(source, 'image/svg+xml');
  const root = document.documentElement;
  if (root.localName !== 'svg' || document.querySelector('parsererror')) return null;
  const viewBox = root.getAttribute('viewBox')?.trim().split(/[\s,]+/).map(Number);
  if (!viewBox || viewBox.length !== 4 || !Number.isFinite(viewBox[2]) || !Number.isFinite(viewBox[3])) return null;
  root.setAttribute('width', String(viewBox[2]));
  root.setAttribute('height', String(viewBox[3]));
  return new XMLSerializer().serializeToString(root);
}
