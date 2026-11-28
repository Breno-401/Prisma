Name: Animated Beam
Source: Magic UI official registry at commit `52bc69354621e5cd7c9bc84a0e42b42f2d0c07b1`
Official URL: https://github.com/magicuidesign/magicui/blob/52bc69354621e5cd7c9bc84a0e42b42f2d0c07b1/apps/www/registry/magicui/animated-beam.tsx
Author: Magic UI
License: MIT (see `LICENSE`)
Status: vendored
Dependencies: React; `motion` (`motion/react`); Tailwind CSS; SVG; ResizeObserver. Requires Tailwind. Requires Motion.
Runtime cost: MEDIUM
Recommended use: Integration diagrams, architecture, flows, and process relationships.
Avoid when: The relationship can be explained more clearly as static text, nodes frequently reflow, or many simultaneous beams would add noise.
Accessibility notes: The beam is decorative and should not be the only representation of a relationship; provide labels or adjacent explanatory content.
Reduced motion: No built-in reduced-motion branch; consumers should disable the animated gradient or substitute a static path.

Local adaptation: replaced the upstream `@/lib/utils` `cn` import with an equivalent local class-name joiner. Behavior and Tailwind classes are otherwise preserved.
