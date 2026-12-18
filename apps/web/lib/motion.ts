// Shared, mutable motion state the painting shaders read every frame.
// gust: the intro's wind (tweened by GSAP); scroll: how fast the page is scrolling;
// mx/my: the pointer, in viewport pixels.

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
