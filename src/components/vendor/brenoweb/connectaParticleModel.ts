export type StarPoint = {
  x: number
  y: number
  z: number
  phase: number
  glyph?: string
}

export type Point3D = { x: number; y: number; z: number }
export type PointerPoint = { x: number; y: number }
export type SilhouetteBoundaryPoint = { x: number; y: number }

export const STAR_GLYPHS = ['+', '·', '×', '✳'] as const
export const SHAPE_POINT_COUNT = 1050
export const MAX_DPR = 2

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export function getStarCount(initialWidth: number) {
  return initialWidth < 760 ? 130 : 260
}

export function createStar(random: () => number = Math.random): StarPoint {
  const x = random()
  const y = random()
  const z = 0.25 + random() * 0.75
  const phase = random() * Math.PI * 2
  const glyph = random() < 0.12 ? STAR_GLYPHS[Math.floor(random() * STAR_GLYPHS.length)] : undefined

  return { x, y, z, phase, ...(glyph ? { glyph } : {}) }
}

export function createStars(count: number, random: () => number = Math.random) {
  return Array.from({ length: count }, () => createStar(random))
}

export function advanceStar(star: StarPoint, random: () => number = Math.random, reducedMotion = false): StarPoint {
  if (reducedMotion) return star
  if (star.y + 0.000045 * star.z * 16 > 1.02) {
    return { ...star, x: random(), y: -0.02 }
  }
  return { ...star, y: star.y + 0.000045 * star.z * 16 }
}

export function getStarVisual(
  star: StarPoint,
  timeMs: number,
  width: number,
  height: number,
  pointer?: PointerPoint,
  pointerEnabled = false,
) {
  let x = star.x * width
  let y = star.y * height
  if (pointer && pointerEnabled) {
    const dx = x - pointer.x
    const dy = y - pointer.y
    const distance = Math.hypot(dx, dy)
    if (distance < 150 && distance > 0.01) {
      const lens = (1 - distance / 150) ** 2 * 26 * star.z
      x += (dx / distance) * lens
      y += (dy / distance) * lens
    }
  }

  const twinkle = 0.55 + 0.45 * Math.sin(timeMs * 0.0011 + star.phase)
  const alpha = clamp(0.12 + star.z * 0.42 * twinkle, 0.06, 0.6)
  return { x, y, size: 1 + star.z * 1.3, alpha, glyph: star.glyph }
}

export function getTorusTarget(index: number, count = SHAPE_POINT_COUNT): Point3D {
  const arcs = Math.floor(count / 26)
  const angle = 1.05 + (Math.floor(index / 26) / arcs) * 4.18
  const tubeAngle = (index % 26) / 26 * Math.PI * 2
  const tubeRadius = 0.26
  const radial = 0.78 + tubeRadius * Math.cos(tubeAngle)
  return {
    x: radial * Math.cos(angle),
    y: radial * Math.sin(angle),
    z: tubeRadius * Math.sin(tubeAngle),
  }
}

export function createTorusTargets(count = SHAPE_POINT_COUNT): Point3D[] {
  return Array.from({ length: count }, (_, index) => getTorusTarget(index, count))
}

function galaxyNoise(seed: number) {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return value - Math.floor(value)
}

export function createGalaxyTargets(count = SHAPE_POINT_COUNT): Point3D[] {
  const coreCount = Math.floor(count * 0.24)
  const armCount = Math.max(1, count - coreCount)

  return Array.from({ length: count }, (_, index) => {
    if (index < coreCount) {
      const radius = Math.sqrt(galaxyNoise(index + 1)) * 0.26
      const angle = galaxyNoise(index + count + 1) * Math.PI * 2
      return {
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius * 0.72,
        z: (galaxyNoise(index + count * 2 + 1) - 0.5) * 0.3,
      }
    }

    const armParticle = index - coreCount
    const arm = armParticle % 3
    const step = Math.floor(armParticle / 3)
    const armSteps = Math.ceil(armCount / 3)
    const progress = (step + 0.5) / armSteps
    const radius = 0.12 + progress ** 0.88 * 0.98 + (galaxyNoise(index + count * 3) - 0.5) * 0.14
    const angle = arm * Math.PI * 2 / 3
      + progress * 4.7
      + (galaxyNoise(index + count * 4) - 0.5) * 0.32

    return {
      x: Math.cos(angle) * radius * 1.18,
      y: Math.sin(angle) * radius * 0.72,
      z: (galaxyNoise(index + count * 5) - 0.5) * (0.22 + progress * 0.2),
    }
  })
}

export function getSilhouetteBoundaryPoints(
  pixels: ArrayLike<number>,
  width: number,
  height: number,
): SilhouetteBoundaryPoint[] {
  const filled = (x: number, y: number) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return false
    return pixels[(y * width + x) * 4 + 3] > 128
  }
  const points: SilhouetteBoundaryPoint[] = []
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const value = filled(x, y)
      if (value !== filled(x - 1, y)
        || value !== filled(x + 1, y)
        || value !== filled(x, y - 1)
        || value !== filled(x, y + 1)) {
        points.push({
          x: (x / width) * 2 - 1,
          y: ((y / height) * 2 - 1) * (height / width),
        })
      }
    }
  }
  return points
}

export function createSilhouetteTargets(
  pixels: ArrayLike<number>,
  width: number,
  height: number,
  count = SHAPE_POINT_COUNT,
): Point3D[] | null {
  const boundary = getSilhouetteBoundaryPoints(pixels, width, height)
  if (boundary.length <= 60) return null
  return Array.from({ length: count }, (_, index) => {
    const point = boundary[(index * 7919) % boundary.length]
    return {
      x: point.x * 0.95 + (Math.sin(index * 78.233) * 43758.5453) % 0.008,
      y: point.y * 0.95 + (Math.sin(index * 39.425) * 43758.5453) % 0.008,
      z: (Math.sin(index * 12.9898) * 43758.5453) % 0.1,
    }
  })
}

export function prepareSilhouetteMaskSvg(source: string): string | null {
  const document = new DOMParser().parseFromString(source, 'image/svg+xml')
  const root = document.documentElement
  if (root.localName !== 'svg' || document.querySelector('parsererror')) return null

  const viewBox = root.getAttribute('viewBox')?.trim().split(/[\s,]+/).map(Number)
  if (!viewBox || viewBox.length !== 4 || !Number.isFinite(viewBox[2]) || !Number.isFinite(viewBox[3])) return null

  root.querySelectorAll('rect').forEach(background => background.remove())
  root.querySelectorAll('path, circle, ellipse, polygon, polyline, line').forEach(shape => {
    shape.setAttribute('fill', '#ffffff')
    if (shape.hasAttribute('stroke')) shape.setAttribute('stroke', '#ffffff')
  })
  root.setAttribute('width', String(viewBox[2]))
  root.setAttribute('height', String(viewBox[3]))
  return new XMLSerializer().serializeToString(root)
}

export function createInitialPoint(random: () => number = Math.random): Point3D {
  return {
    x: (random() * 2 - 1) * 2.4,
    y: (random() * 2 - 1) * 2.4,
    z: (random() * 2 - 1) * 2.4,
  }
}

export function morphPoint(current: Point3D, target: Point3D, reducedMotion = false): Point3D {
  const amount = reducedMotion ? 1 : 0.045
  return {
    x: current.x + (target.x - current.x) * amount,
    y: current.y + (target.y - current.y) * amount,
    z: current.z + (target.z - current.z) * amount,
  }
}

export function getShapeProjection(
  point: Point3D,
  rotation: { rotX: number; rotY: number },
  viewport: { width: number; height: number },
  scale = 1,
  center?: { x: number; y: number },
) {
  const { width, height } = viewport
  const centerX = center?.x ?? width * 0.74
  const centerY = center?.y ?? height * 0.46
  const radius = Math.min(width * 0.21, height * 0.34) * scale
  const cosY = Math.cos(rotation.rotY)
  const sinY = Math.sin(rotation.rotY)
  const cosX = Math.cos(rotation.rotX)
  const sinX = Math.sin(rotation.rotX)
  const rotatedX = point.x * cosY - point.z * sinY
  const rotatedZ = point.x * sinY + point.z * cosY
  const rotatedY = point.y * cosX - rotatedZ * sinX
  const depth = point.y * sinX + rotatedZ * cosX
  const perspective = 3.6 / (3.6 + depth)

  return {
    x: centerX + rotatedX * radius * perspective,
    y: centerY + rotatedY * radius * perspective,
    perspective,
  }
}

export type ShapeYawDirection = 1 | -1

export const MAX_MARK_YAW = Math.PI / 3

export function advanceShapeYaw(
  rotationY: number,
  velocityY: number,
  direction: ShapeYawDirection,
) {
  let nextRotationY = rotationY + velocityY
  let nextVelocityY = velocityY
  let nextDirection = direction

  while (nextRotationY > MAX_MARK_YAW || nextRotationY < -MAX_MARK_YAW) {
    if (nextRotationY > MAX_MARK_YAW) {
      nextRotationY = 2 * MAX_MARK_YAW - nextRotationY
      nextDirection = -1
      nextVelocityY = -Math.abs(nextVelocityY)
    } else {
      nextRotationY = -2 * MAX_MARK_YAW - nextRotationY
      nextDirection = 1
      nextVelocityY = Math.abs(nextVelocityY)
    }
  }

  nextVelocityY += (nextDirection * 0.0022 - nextVelocityY) * 0.02
  return { rotationY: nextRotationY, velocityY: nextVelocityY, direction: nextDirection }
}

export function getShapeAlpha(perspective: number, iconReady = false, detachedAlphaFactor = 1) {
  return clamp((0.6 * perspective - 0.2) * (iconReady ? 1.6 : 1), 0.05, 0.85) * detachedAlphaFactor
}

export function getShapeSize(perspective: number) {
  return clamp(1.9 * perspective, 0.6, 2.6)
}

export function applyPointerSpring(
  offset: PointerPoint,
  velocity: PointerPoint,
  projectedPoint: PointerPoint,
  pointer: PointerPoint,
  swirl: number,
) {
  const dx = projectedPoint.x + offset.x - pointer.x
  const dy = projectedPoint.y + offset.y - pointer.y
  const distanceSquared = dx * dx + dy * dy
  let vx = velocity.x
  let vy = velocity.y

  if (distanceSquared < 150 * 150 && distanceSquared > 0.01) {
    const distance = Math.sqrt(distanceSquared)
    const falloff = 1 - distance / 150
    const force = falloff * falloff * 6.4 / distance
    vx += dx * force - dy * force * swirl
    vy += dy * force + dx * force * swirl
  }

  vx = (vx - offset.x * 0.038) * 0.87
  vy = (vy - offset.y * 0.038) * 0.87
  const nextOffset = { x: offset.x + vx, y: offset.y + vy }
  const detached = Math.abs(nextOffset.x) + Math.abs(nextOffset.y)
  return {
    offset: nextOffset,
    velocity: { x: vx, y: vy },
    alphaFactor: detached > 2 ? clamp(1 - detached / 170, 0.25, 1) : 1,
  }
}
