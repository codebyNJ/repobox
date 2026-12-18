"use client";

import { type Ref, useEffect, useRef } from "react";
import { cx } from "@/lib/cx";
import { motion, prefersCalm, trackPointer } from "@/lib/motion";
import styles from "./Painting.module.css";

type Props = {
  src: string;
  /** below this height (0–1 of the image) the grass sways and parts under the cursor */
  grass: number;
  /** above this height the sky drifts */
  sky: number;
  /** vertical anchor when the image is cropped to cover (0 top, 1 bottom) */
  anchor?: number;
  className?: string;
  ref?: Ref<HTMLCanvasElement>;
};

const VERT =
  "attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}";
const FRAG = `precision mediump float;varying vec2 v;uniform sampler2D T;uniform vec2 R,I,M;uniform float t,G,gr,sk,an;
void main(){float k=max(R.x/I.x,R.y/I.y);vec2 sz=I*k,px=v*R;vec2 u=(px-(R-sz)*vec2(.5,an))/sz;
 float g=smoothstep(gr,1.,u.y);g*=g;
 float w=sin(t*1.25+u.y*22.+u.x*7.)*.55+sin(t*.55+u.x*4.+u.y*3.)*.45;
 float dx=(w*.0045+G*.014*(.7+.3*sin(t*4.+u.y*40.)))*g;
 vec2 d=px-M;float r=exp(-dot(d,d)/(2.*110.*110.*R.y/R.y));dx+=-sign(d.x)*r*.016*g*(1.-smoothstep(0.,300.,abs(d.y)));
 float s=1.-smoothstep(sk*.6,sk,u.y);
 u+=vec2(sin(t*.18+u.y*9.)*.0035,cos(t*.14+u.x*7.)*.0025)*s;
 u.x+=dx;u.y+=abs(dx)*.35;
 vec3 c=texture2D(T,clamp(u,.001,.999)).rgb;float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,.88)*vec3(.96,1.,1.05);gl_FragColor=vec4(mix(c,vec3(1.),.05),1.);}`;

/** A public-domain painting that breathes: the grass sways, parts under the cursor and takes
 *  the intro's gust and the scroll's speed; the sky drifts slowly. Falls back to a still image. */
export function Painting({ src, grass, sky, anchor = 0, className, ref }: Props) {
  const local = useRef<HTMLCanvasElement | null>(null);
  const fallback = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const cv = local.current;
    const gl = cv?.getContext("webgl", { premultipliedAlpha: false });
    if (!cv || !gl) {
      if (fallback.current) fallback.current.hidden = false;
      return;
    }
    trackPointer();
    const calm = prefersCalm();
    const sh = (type: number, code: string) => {
      const o = gl.createShader(type) as WebGLShader;
      gl.shaderSource(o, code);
      gl.compileShader(o);
      return o;
    };
    const pr = gl.createProgram() as WebGLProgram;
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    // biome-ignore lint/correctness/useHookAtTopLevel: WebGL's useProgram, not a React hook
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(pr, n);
    const [uR, uI, uM, uT, uG] = ["R", "I", "M", "t", "G"].map(U);
    gl.uniform1f(U("gr"), grass);
    gl.uniform1f(U("sk"), sky);
    gl.uniform1f(U("an"), anchor);

    let ready = false;
    let visible = true;
    let raf = 0;
    let mx = -1e4;
    let my = -1e4;
    const frame = (ts: number) => {
      if (!ready) return;
      const dpr = Math.min(devicePixelRatio, 1) * 0.8;
      const r = cv.getBoundingClientRect();
      const W = Math.round(cv.offsetWidth * dpr);
      const H = Math.round(cv.offsetHeight * dpr);
      const q = W / r.width;
      if (cv.width !== W || cv.height !== H) {
        cv.width = W;
        cv.height = H;
        gl.viewport(0, 0, W, H);
        gl.uniform2f(uR, W, H);
      }
      mx += ((motion.mx - r.left) * q - mx) * 0.12;
      my += ((motion.my - r.top) * q - my) * 0.12;
      gl.uniform2f(uM, mx, my);
      gl.uniform1f(uT, calm ? 0 : ts / 1000);
      gl.uniform1f(uG, Math.max(motion.gust, motion.scroll));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (visible && !calm) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    };

    const img = new Image();
    img.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.uniform2f(uI, img.width, img.height);
      ready = true;
      kick();
    };
    img.src = src;

    // stop drawing while off screen
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) kick();
    });
    io.observe(cv);
    addEventListener("resize", kick);
    return () => {
      ready = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener("resize", kick);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [src, grass, sky, anchor]);

  return (
    <>
      <canvas
        className={cx(styles.painting, className)}
        ref={(el) => {
          local.current = el;
          if (typeof ref === "function") ref(el);
          else if (ref) ref.current = el;
        }}
      />
      <img ref={fallback} className={cx(styles.painting, className)} src={src} alt="" hidden />
    </>
  );
}

/** A painting's museum credit. Place it with `className`. */
export function Credit({ className, children }: { className?: string; children: string }) {
  return <span className={cx(styles.credit, className)}>{children}</span>;
}
