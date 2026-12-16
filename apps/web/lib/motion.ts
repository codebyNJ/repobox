// Shared, mutable motion state read every frame by the painting shaders.
// gust: the intro's wind (tweened by GSAP); scroll: how fast the page is scrolling.

export const motion = { gust: 0, scroll: 0, mx: -1e4, my: -1e4 };

let tracking = false;
export function trackPointer() {
  if (tracking) return;
  tracking = true;
  addEventListener(
    "pointermove",
    (e) => {
      motion.mx = e.clientX;
      motion.my = e.clientY;
    },
    { passive: true },
  );
}

export const prefersCalm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
