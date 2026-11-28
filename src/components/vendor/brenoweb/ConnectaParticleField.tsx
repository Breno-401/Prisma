'use client';

// Adapted directly from Breno-401/breno-web @ d112693cb595ed205339a65a1236790b29406095.
// Changes are limited to Prisma mask/colors, framing, and mobile/accessibility integration.
import { useEffect, useRef, useState } from 'react'
import { createPrismaMaskTargets, preparePrismaMaskSvg, type PrismaMaskTarget } from '@/lib/prisma-mask'
import { subscribeToSharedPointerPosition } from './sharedPointerPosition'
import {
  advanceStar,
  advanceShapeYaw,
  applyPointerSpring,
  createGalaxyTargets,
  createSilhouetteTargets,
  createInitialPoint,
  createStars,
  createTorusTargets,
  getShapeAlpha,
  getShapeProjection,
  getShapeSize,
  getStarCount,
  getStarVisual,
  morphPoint,
  prepareSilhouetteMaskSvg,
  MAX_DPR,
  SHAPE_POINT_COUNT,
  type Point3D,
  type ShapeYawDirection,
} from './connectaParticleModel'

type FormationParticle = {
  point: Point3D
  target: Point3D
  offsetX: number
  offsetY: number
  velocityX: number
  velocityY: number
  swirl: number
  color?: string
  darkColor?: string
}

const INK = '240, 239, 236'
const BRAND_SYMBOL_SOURCE = '/favicon.svg'

type ConnectaParticleLabProps = { silhouetteSrc?: string; prismaMask?: boolean; ambient?: boolean; renderPadding?: number; framingScale?: number }
type ConnectaParticleFieldProps = ConnectaParticleLabProps & { presentation: 'lab' | 'hero' | 'closing' }

export function ConnectaParticleLab(props: ConnectaParticleLabProps) {
  return (
    <main className="connecta-particle-lab">
      <ConnectaParticleField {...props} presentation="lab" />
    </main>
  )
}

export function ConnectaParticleField({
  silhouetteSrc = BRAND_SYMBOL_SOURCE,
  presentation,
  prismaMask = false,
  ambient = true,
  renderPadding = 0,
  framingScale = 1,
}: ConnectaParticleFieldProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const starsRef = useRef<HTMLCanvasElement>(null)
  const shapeRef = useRef<HTMLCanvasElement>(null)
  // Match the server's first render; synchronize the original density on mount.
  const [viewportWidth, setViewportWidth] = useState(0)
  const starCount = ambient ? getStarCount(viewportWidth) : 0
  const pointCount = prismaMask && viewportWidth >= 900 ? 1320 : SHAPE_POINT_COUNT
  const shapeInitiallyEnabled = prismaMask || presentation === 'closing' || viewportWidth >= 900

  useEffect(() => {
    const updateViewportWidth = () => {
      const nextWidth = window.innerWidth
      setViewportWidth(currentWidth => currentWidth === nextWidth ? currentWidth : nextWidth)
    }
    updateViewportWidth()
    window.addEventListener('resize', updateViewportWidth, { passive: true })
    return () => window.removeEventListener('resize', updateViewportWidth)
  }, [])

  useEffect(() => {
    const root = rootRef.current
    const starCanvas = starsRef.current
    const shapeCanvas = shapeRef.current
    if (!root || !starCanvas || !shapeCanvas) return
    root.dataset.particleState = 'loading'
    delete root.dataset.shapeSource
    const showFallback = () => { root.dataset.particleState = 'fallback' }
    const initialRect = root.getBoundingClientRect()
    if (initialRect.width <= 0 || initialRect.height <= 0) return
    let starContext: CanvasRenderingContext2D | null
    let shapeContext: CanvasRenderingContext2D | null
    try {
      starContext = starCanvas.getContext('2d')
      shapeContext = shapeCanvas.getContext('2d')
    } catch { showFallback(); return }
    if (!starContext || !shapeContext) { showFallback(); return }

    let width = 0
    let height = 0
    let dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
    let reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let finePointer = window.matchMedia('(pointer: fine)').matches
    let fieldVisible = initialRect.bottom > 0 && initialRect.top < window.innerHeight
    let animationFrame = 0
    let rotationY = 0
    let rotationX = -0.18
    let velocityY = 0.0022
    let yawDirection: ShapeYawDirection = 1
    let velocityX = 0
    let dragging = false
    let lastPointerX = 0
    let lastPointerY = 0
    let settled = true
    let inside = false
    let pointerX = -10000
    let pointerY = -10000
    let iconReady = false
    let darkTheme = document.documentElement.dataset.theme === 'dark'
    let touchActive = false
    let symbolRequest: AbortController | undefined
    let symbolObjectUrl: string | undefined

    const stars = createStars(starCount)
    const targets = !shapeInitiallyEnabled
      ? []
      : presentation === 'closing'
        ? createGalaxyTargets(pointCount)
        : createTorusTargets(pointCount)
    const shapeParticles: FormationParticle[] = shapeInitiallyEnabled
      ? targets.map(target => ({
          point: createInitialPoint(),
          target,
          offsetX: 0,
          offsetY: 0,
          velocityX: 0,
          velocityY: 0,
          swirl: (Math.random() * 2 - 1) * 0.9,
        }))
      : []

    const setCanvasBuffersVisible = (visible: boolean) => {
      for (const canvas of [starCanvas, shapeCanvas]) {
        const layerVisible = visible && (canvas === starCanvas ? ambient : shapeInitiallyEnabled)
        const backingWidth = layerVisible ? Math.max(1, Math.round(width * dpr)) : 1
        const backingHeight = layerVisible ? Math.max(1, Math.round(height * dpr)) : 1
        if (canvas.width !== backingWidth) canvas.width = backingWidth
        if (canvas.height !== backingHeight) canvas.height = backingHeight
        canvas.style.width = `${width}px`
        canvas.style.height = `${height}px`
      }
      starContext.setTransform(dpr, 0, 0, dpr, 0, 0)
      shapeContext.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const resize = () => {
      const rect = root.getBoundingClientRect()
      width = rect.width
      height = rect.height
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      setCanvasBuffersVisible(fieldVisible && !document.hidden)
      root.dataset.dpr = String(dpr)
      root.dataset.viewportWidth = String(Math.round(width))
      if (reduced) draw(0)
    }

    const drawStars = (time: number) => {
      if (!ambient || !fieldVisible || width <= 0 || height <= 0) return
      starContext.clearRect(0, 0, width, height)
      starContext.font = "12px 'Geist Mono', monospace"
      starContext.textAlign = 'center'
      starContext.textBaseline = 'middle'
      for (let index = 0; index < stars.length; index += 1) {
        if (!reduced) stars[index] = advanceStar(stars[index])
        const visual = getStarVisual(
          stars[index],
          time,
          width,
          height,
          { x: pointerX, y: pointerY },
          finePointer && !reduced,
        )
        starContext.fillStyle = `rgba(${INK}, ${visual.alpha})`
        if (visual.glyph) {
          starContext.fillText(visual.glyph, visual.x, visual.y)
        } else {
          starContext.fillRect(visual.x - visual.size / 2, visual.y - visual.size / 2, visual.size, visual.size)
        }
      }
    }

    const drawShape = () => {
      if (!shapeInitiallyEnabled || !fieldVisible || width <= 0 || height <= 0) return
      // Do not advance formation or rotation behind an invisible, still-loading mask.
      if (prismaMask && !iconReady) return
      const baseRadius = Math.min(width * 0.21, height * 0.34)
      const shapeScale = prismaMask
        ? Math.min((width - renderPadding * 2) * 0.36, (height - renderPadding * 2) * 0.4) / baseRadius * framingScale
        : presentation === 'hero'
        ? 1.15
        : presentation === 'closing'
          ? Math.min(width * 0.42, height * 0.55) / baseRadius
          : 1
      const centerX = prismaMask || presentation === 'closing' ? width * 0.5 : width * 0.74
      const centerY = height * (prismaMask ? 0.5 : 0.46)
      const projectionCenter = prismaMask || presentation === 'closing' ? { x: centerX, y: centerY } : undefined
      const radius = baseRadius * shapeScale
      if (!reduced) {
        const yaw = advanceShapeYaw(rotationY, velocityY, yawDirection)
        rotationY = yaw.rotationY
        velocityY = yaw.velocityY
        yawDirection = yaw.direction
        rotationX += velocityX
        velocityX += (0 - velocityX) * 0.03
        rotationX = Math.min(1.2, Math.max(-1.2, rotationX))
      }

      const hover = (finePointer || (prismaMask && touchActive)) && !reduced
      const near = hover && inside && (!dragging || (prismaMask && touchActive))
        && Math.abs(pointerX - centerX) < radius * 1.25 + 150
        && Math.abs(pointerY - centerY) < radius * 1.25 + 150
      const physics = near || !settled

      shapeContext.clearRect(0, 0, width, height)
      shapeContext.fillStyle = `rgb(${INK})`
      let moving = false
      for (const particle of shapeParticles) {
        particle.point = morphPoint(particle.point, particle.target, reduced)
        const projected = getShapeProjection(
          particle.point,
          { rotX: rotationX, rotY: rotationY },
          { width, height },
          shapeScale,
          projectionCenter,
        )
        let x = projected.x
        let y = projected.y
        let detachedAlphaFactor = 1

        if (physics) {
          const result = applyPointerSpring(
            { x: particle.offsetX, y: particle.offsetY },
            { x: particle.velocityX, y: particle.velocityY },
            near ? { x, y } : { x: Number.POSITIVE_INFINITY, y: Number.POSITIVE_INFINITY },
            { x: pointerX, y: pointerY },
            particle.swirl,
          )
          particle.offsetX = result.offset.x
          particle.offsetY = result.offset.y
          particle.velocityX = result.velocity.x
          particle.velocityY = result.velocity.y
          detachedAlphaFactor = result.alphaFactor
          if (!moving && (Math.abs(particle.offsetX) > 0.3 || Math.abs(particle.offsetY) > 0.3 || Math.abs(particle.velocityX) > 0.05)) {
            moving = true
          }
          x += particle.offsetX
          y += particle.offsetY
        }

        const alpha = getShapeAlpha(projected.perspective, iconReady || presentation === 'closing', detachedAlphaFactor)
        const size = getShapeSize(projected.perspective)
          * (presentation === 'hero' ? 1.1 : presentation === 'closing' ? 1.18 : 1)
        // Extra drawing room fades only displaced points near the outer canvas edge.
        const edgeFade = renderPadding ? Math.min(1, Math.max(0, Math.min(x, width - x, y, height - y) / 50)) : 1
        shapeContext.globalAlpha = alpha * edgeFade
        if (particle.color) shapeContext.fillStyle = darkTheme ? particle.darkColor! : particle.color
        shapeContext.fillRect(x - size / 2, y - size / 2, size, size)
      }
      shapeContext.globalAlpha = 1
      root.dataset.particleState = 'ready'
      if (physics) {
        settled = !near && !moving
        if (settled) {
          for (const particle of shapeParticles) {
            particle.offsetX = 0
            particle.offsetY = 0
            particle.velocityX = 0
            particle.velocityY = 0
          }
        }
      }
    }

    const draw = (time: number) => {
      drawStars(time)
      drawShape()
    }
    const loadSilhouette = async () => {
      if (!shapeInitiallyEnabled || presentation === 'closing') return
      symbolRequest = new AbortController()
      try {
        const response = await fetch(silhouetteSrc, { signal: symbolRequest.signal })
        if (!response.ok) { showFallback(); return }
        const svgSource = await response.text()
        const maskSvg = prismaMask ? preparePrismaMaskSvg(svgSource) : prepareSilhouetteMaskSvg(svgSource)
        if (symbolRequest.signal.aborted) return
        if (!maskSvg) { showFallback(); return }

        symbolObjectUrl = URL.createObjectURL(new Blob([maskSvg], { type: 'image/svg+xml' }))
        const image = new Image()
        image.onload = () => {
          if (symbolRequest?.signal.aborted) return
          try {
            const sampleWidth = prismaMask ? 256 : 110
            const sampleHeight = Math.max(1, Math.round(sampleWidth * image.naturalHeight / image.naturalWidth))
            const sampleCanvas = document.createElement('canvas')
            sampleCanvas.width = sampleWidth
            sampleCanvas.height = sampleHeight
            const sampleContext = sampleCanvas.getContext('2d', { willReadFrequently: true })
            if (!sampleContext) { showFallback(); return }
            sampleContext.drawImage(image, 0, 0, sampleWidth, sampleHeight)
            const pixels = sampleContext.getImageData(0, 0, sampleWidth, sampleHeight).data
            const silhouetteTargets = prismaMask
              ? createPrismaMaskTargets(pixels, sampleWidth, sampleHeight, pointCount)
              : createSilhouetteTargets(pixels, sampleWidth, sampleHeight, pointCount)
            if (!silhouetteTargets) { showFallback(); return }
            for (let index = 0; index < shapeParticles.length; index += 1) {
              shapeParticles[index].target = silhouetteTargets[index]
              if (prismaMask) {
                const target = silhouetteTargets[index] as PrismaMaskTarget
                shapeParticles[index].color = target.color
                shapeParticles[index].darkColor = target.darkColor
              }
            }
            iconReady = true
            root.dataset.shapeSource = silhouetteSrc
            // Visibility follows the first rendered frame, not a timer or fetch alone.
            syncAnimation()
          } catch { showFallback() }
          finally {
            if (symbolObjectUrl) URL.revokeObjectURL(symbolObjectUrl)
            symbolObjectUrl = undefined
          }
        }
        image.onerror = () => {
          if (!symbolRequest?.signal.aborted) showFallback()
          if (symbolObjectUrl) URL.revokeObjectURL(symbolObjectUrl)
          symbolObjectUrl = undefined
        }
        image.src = symbolObjectUrl
      } catch {
        if (!symbolRequest?.signal.aborted) showFallback()
      }
    }
    const shouldAnimate = () => !reduced && !document.hidden && fieldVisible && (!prismaMask || iconReady)
    const loop = (time: number) => {
      animationFrame = 0
      draw(time)
      if (shouldAnimate()) animationFrame = window.requestAnimationFrame(loop)
    }
    const stop = () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame)
      animationFrame = 0
    }
    const start = () => {
      if (!animationFrame && shouldAnimate()) animationFrame = window.requestAnimationFrame(loop)
    }
    const syncAnimation = () => {
      const visible = fieldVisible && !document.hidden
      setCanvasBuffersVisible(visible)
      if (!visible) {
        stop()
        return
      }
      if (reduced) {
        stop()
        draw(0)
        return
      }
      draw(performance.now())
      start()
    }
    const updateDocumentVisibility = () => syncAnimation()
    const updatePointerMode = (event: MediaQueryListEvent) => {
      finePointer = event.matches
      if (!finePointer) inside = false
      draw(performance.now())
    }
    const updateReducedMotion = (event: MediaQueryListEvent) => {
      reduced = event.matches
      syncAnimation()
    }
    const updatePointerPosition = (
      event: { clientX: number; clientY: number; pointerType: string } | null,
      applyDrag = false,
    ) => {
      if (!event) {
        inside = false
        return
      }
      const rect = root.getBoundingClientRect()
      pointerX = event.clientX - rect.left
      pointerY = event.clientY - rect.top
      inside = (event.pointerType === 'mouse' || event.pointerType === 'pen' || (prismaMask && touchActive))
        && pointerX >= 0
        && pointerX <= rect.width
        && pointerY >= 0
        && pointerY <= rect.height
      if (applyDrag && dragging && !reduced && !touchActive) {
        velocityY = (event.clientX - lastPointerX) * 0.00035 + velocityY * 0.6
        if (Math.abs(velocityY) > 0.00005) yawDirection = velocityY > 0 ? 1 : -1
        velocityX = (event.clientY - lastPointerY) * 0.00028 + velocityX * 0.6
        lastPointerX = event.clientX
        lastPointerY = event.clientY
      }
    }
    const onPointerMove = (event: PointerEvent) => updatePointerPosition(event)
    const onSharedPointerMove = (event: { clientX: number; clientY: number; pointerType: string } | null) =>
      updatePointerPosition(event, true)
    const onPointerLeave = () => { inside = false }
    const onPointerDown = (event: PointerEvent) => {
      touchActive = prismaMask && event.pointerType === 'touch'
      updatePointerPosition(event)
      dragging = true
      lastPointerX = event.clientX
      lastPointerY = event.clientY
      shapeCanvas.setPointerCapture?.(event.pointerId)
    }
    const onShapePointerMove = (event: PointerEvent) => {
      if (!dragging || reduced) return
      velocityY = (event.clientX - lastPointerX) * 0.00035 + velocityY * 0.6
      if (Math.abs(velocityY) > 0.00005) yawDirection = velocityY > 0 ? 1 : -1
      velocityX = (event.clientY - lastPointerY) * 0.00028 + velocityX * 0.6
      lastPointerX = event.clientX
      lastPointerY = event.clientY
    }
    const onPointerUp = () => { dragging = false; if (touchActive) inside = false; touchActive = false }
    const onWindowBlur = () => { onPointerUp(); inside = false }
    const themeObserver = new MutationObserver(() => {
      darkTheme = document.documentElement.dataset.theme === 'dark'
      if (reduced) draw(0)
    })
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    window.addEventListener('blur', onWindowBlur)

    resize()
    window.addEventListener('resize', resize, { passive: true })
    const unsubscribeSharedPointer = presentation === 'hero' || presentation === 'closing'
      ? subscribeToSharedPointerPosition(onSharedPointerMove)
      : undefined
    if (presentation === 'lab') {
      window.addEventListener('pointermove', onPointerMove)
      window.addEventListener('pointerleave', onPointerLeave)
    }
    if (presentation !== 'closing') {
      shapeCanvas.addEventListener('pointerdown', onPointerDown)
      if (presentation === 'lab') shapeCanvas.addEventListener('pointermove', onShapePointerMove)
      shapeCanvas.addEventListener('pointerup', onPointerUp)
      shapeCanvas.addEventListener('pointercancel', onPointerUp)
    }

    const pointerMedia = window.matchMedia('(pointer: fine)')
    const reducedMedia = window.matchMedia('(prefers-reduced-motion: reduce)')
    pointerMedia.addEventListener?.('change', updatePointerMode)
    reducedMedia.addEventListener?.('change', updateReducedMotion)

    let observer: IntersectionObserver | undefined
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.target === root) fieldVisible = entry.isIntersecting && entry.intersectionRatio >= 0.5
        }
        syncAnimation()
      }, { threshold: [0, 0.5] })
      observer.observe(root)
    }

    document.addEventListener('visibilitychange', updateDocumentVisibility)
    root.dataset.starCount = String(starCount)
    root.dataset.shapeCount = String(shapeParticles.length)
    root.dataset.shapeInitialized = String(shapeInitiallyEnabled)
    void loadSilhouette()
    syncAnimation()

    return () => {
      stop()
      themeObserver.disconnect()
      window.removeEventListener('blur', onWindowBlur)
      symbolRequest?.abort()
      if (symbolObjectUrl) URL.revokeObjectURL(symbolObjectUrl)
      root.dataset.particleState = 'loading'
      delete root.dataset.shapeSource
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', updateDocumentVisibility)
      if (presentation === 'lab') {
        window.removeEventListener('pointermove', onPointerMove)
        window.removeEventListener('pointerleave', onPointerLeave)
        shapeCanvas.removeEventListener('pointermove', onShapePointerMove)
      }
      unsubscribeSharedPointer?.()
      if (presentation !== 'closing') {
        shapeCanvas.removeEventListener('pointerdown', onPointerDown)
        shapeCanvas.removeEventListener('pointerup', onPointerUp)
        shapeCanvas.removeEventListener('pointercancel', onPointerUp)
      }
      pointerMedia.removeEventListener?.('change', updatePointerMode)
      reducedMedia.removeEventListener?.('change', updateReducedMotion)
      observer?.disconnect()
    }
  }, [presentation, shapeInitiallyEnabled, silhouetteSrc, starCount, prismaMask, pointCount, ambient, renderPadding, framingScale])

  return (
    <div
      ref={rootRef}
      className={`connecta-particle-field connecta-particle-field--${presentation}`}
      data-testid={presentation === 'lab' ? 'connecta-particle-lab' : undefined}
      data-presentation={presentation}
      data-particle-state="loading"
      data-shape-enabled={shapeInitiallyEnabled}
      aria-hidden={presentation === 'hero' || presentation === 'closing' ? 'true' : undefined}
      role={presentation === 'lab' ? 'img' : undefined}
      aria-label={presentation === 'lab' ? 'Símbolo interativo' : undefined}
    >
      <canvas
        ref={starsRef}
        hidden={!ambient}
        data-layer="heroCanvas"
        data-point-count={starCount}
        aria-hidden="true"
      />
      <canvas
        ref={shapeRef}
        data-layer="shapeCanvas"
        data-point-count={shapeInitiallyEnabled ? pointCount : 0}
        aria-hidden="true"
      />
    </div>
  )
}
