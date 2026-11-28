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

Prisma adaptation: preserves the original circle distribution, variable opacity, edge fading and slow multidirectional drift. One fixed global canvas uses 145 points on desktop, 102 on intermediate widths and 58 on mobile, DPR capped at 1.5 and drawing capped at 30fps. Lifecycle uses effect-local animation state, pauses for reduced motion/document visibility, updates colors on theme changes, attenuates particles near foreground content, and removes the original per-mousemove React renders. Listeners, observers and animation frames are cleaned up on unmount. No per-section environmental canvases.
