Name: Particles
Source: Magic UI official registry at commit `52bc69354621e5cd7c9bc84a0e42b42f2d0c07b1`
Original URL: https://github.com/magicuidesign/magicui/blob/52bc69354621e5cd7c9bc84a0e42b42f2d0c07b1/apps/www/registry/magicui/particles.tsx
Author/Provider: Magic UI
License: MIT (see `LICENSE`)
Status: vendored
Dependencies: React; Tailwind CSS utility classes; browser Canvas 2D, requestAnimationFrame, pointer and resize APIs
Purpose: animated background
Recommended use: Decorative ambient background behind restrained foreground content.
Limitations: Client-only continuous canvas animation; quantity and device pixel ratio affect CPU/GPU cost. Performance: HIGH.

Prisma adaptation: retains the library renderer, edge fading and single fixed canvas. Star distribution, depth and twinkle reuse `createStar` and `getStarVisual` from BrenoWeb's `connectaParticleModel.ts` (blob `45fe6b8b8a5e28811a1ac82234f45b4793c4a92f`). The live reference https://brenoweb.com.br/ and original `AmbientParticleLayer.tsx` were inspected on 2026-11-28. Prisma adds an outward orbital flow in `src/lib/ambient-particle-motion.ts`, preserving the identity symbol's separate physical model. This is an adaptation rather than a byte-identical copy of the reference's downward star drift.

One global canvas uses up to 260 points on desktop, 182 on intermediate widths and 130 on mobile. DPR remains capped at 1.5, drawing at 30fps. Movement uses elapsed seconds, with depth-dependent expansion, slow rotation, edge fading and recycled stars that fade back in. Lifecycle pauses for reduced motion/document visibility, updates theme colors and attenuates particles near foreground content. Listeners, observers and animation frames are cleaned up on unmount. No per-section environmental canvases or per-frame React renders.
