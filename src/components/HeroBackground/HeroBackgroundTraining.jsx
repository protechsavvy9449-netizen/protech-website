import { useEffect, useRef } from "react";
import { useCssColors } from "./useCssColors";
import { GrainOverlay } from "./GrainOverlay";

const COLOR_VARS = ["--hero-navy-deep", "--hero-blue-mid", "--hero-dot-blue", "--hero-gold"];

const GRID = 22; // px between dots
const DOT_RADIUS = 1.4; // px, resting radius
const CURSOR_RADIUS = 180; // px, influence range -- wide enough that the
  // falloff reads as light passing over the grid rather than a stamped
  // circle with a hard edge.
const CURSOR_MAX_DOT_RADIUS = 3; // px, at the cursor's exact position
const CURSOR_MAX_PUSH = 3; // px, max outward displacement -- kept small
  // deliberately: a bigger push visibly evacuates a ring of dots around
  // the cursor, which is what read as "a separate shape" rather than a
  // highlight sitting on top of the grid.
const CURSOR_POINTER_EASE = 0.1; // per-frame lerp toward the real pointer
  // position -- the cursor's effective position trails the actual mouse
  // softly instead of snapping to it every frame.
const GOLD_NEAREST_COUNT = 3; // only the ~2-4 closest dots shift toward gold
const IDLE_ALPHA_MIN = 0.18;
const IDLE_ALPHA_MAX = 0.4;
const EASE = 0.12; // per-frame lerp factor toward target -- softens the cursor response
const MOBILE_BREAKPOINT = 768;
const MOBILE_GRID = 30; // wider spacing -> fewer dots on small screens

/** Text-side fade: dots are invisible for the first ~28% of the width,
 *  ramp to full strength by ~60%, so the headline column never has a dot
 *  rendered under it while more of the right half shows the grid at full
 *  strength than before. */
function fadeMaskAlpha(xFraction) {
  const FADE_START = 0.28;
  const FADE_END = 0.6;
  if (xFraction <= FADE_START) return 0;
  if (xFraction >= FADE_END) return 1;
  return (xFraction - FADE_START) / (FADE_END - FADE_START);
}

/** Smoothstep (3t^2 - 2t^3) -- an S-curve falloff whose slope is zero at
 *  both ends, so a dot's size/alpha/push blends into its neighbours
 *  gradually at the influence radius's edge instead of the visible knee
 *  a plain (1 - d/r) or even (1 - d/r)^2 falloff leaves there. */
function smoothstep(t) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

/**
 * Custom canvas dot grid, referenced loosely against react-bits' Dot Grid
 * background (github.com/DavidHDev/react-bits) for the general
 * grid+cursor-influence shape, but implemented from scratch to hit this
 * project's exact spec -- no GSAP or other animation dependency, single
 * <canvas>, no React re-renders during animation (everything after mount
 * lives in refs and the rAF loop).
 */
export function HeroBackgroundTraining({ reducedMotion, isVisible }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [navyDeep, blueMid, dotBlue, gold] = useCssColors(COLOR_VARS);

  // Mutable animation state, kept out of React state so the rAF loop never
  // triggers a re-render. performance.now() is read in the setup effect
  // below (state.startTime = ...), not here -- calling an impure
  // time-reading function directly in a useRef initializer runs during
  // render itself, which React's purity rules (and eslint-plugin-react-hooks)
  // flag even though a ref initializer only actually runs once.
  const stateRef = useRef({
    width: 0,
    height: 0,
    dpr: 1,
    isMobile: false,
    cols: 0,
    rows: 0,
    grid: GRID,
    pointer: { x: 0, y: 0, active: false },
    virtual: { x: 0, y: 0, t: 0 },
    // The cursor position actually used for dot influence, eased toward
    // pointer/virtual.{x,y} each frame (see draw()) rather than snapping
    // straight to them -- this is what makes the highlight trail softly
    // behind the real pointer instead of jumping frame to frame.
    easedCursor: { x: 0, y: 0, initialized: false },
    startTime: 0,
    raf: null,
    // Placeholder until the token values resolve (next effect); kept in step with tokens.css.
    colors: { navyDeep: "#0E1442", blueMid: "#2B1E86", dotBlue: "rgba(196,178,255,1)", gold: "#8B5CF3" },
  });

  // Keep resolved token colors current without re-triggering the draw loop setup.
  useEffect(() => {
    stateRef.current.colors = { navyDeep, blueMid, dotBlue, gold };
  }, [navyDeep, blueMid, dotBlue, gold]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");
    const state = stateRef.current;
    state.startTime = performance.now();

    function resize() {
      const rect = container.getBoundingClientRect();
      state.width = rect.width;
      state.height = rect.height;
      state.isMobile = rect.width < MOBILE_BREAKPOINT;
      state.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(rect.width * state.dpr));
      canvas.height = Math.max(1, Math.round(rect.height * state.dpr));
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      const grid = state.isMobile ? MOBILE_GRID : GRID;
      state.cols = Math.ceil(rect.width / grid) + 1;
      state.rows = Math.ceil(rect.height / grid) + 1;
      state.grid = grid;
    }

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    function onPointerMove(e) {
      if (state.isMobile) return; // cursor interaction disabled under 768px, per spec
      const rect = container.getBoundingClientRect();
      state.pointer.x = e.clientX - rect.left;
      state.pointer.y = e.clientY - rect.top;
      state.pointer.active = true;
    }
    function onPointerLeave() {
      state.pointer.active = false;
    }

    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerleave", onPointerLeave);

    // Displacement/scale state per dot, eased frame to frame so the cursor
    // response feels soft rather than snapping to the target instantly.
    let dotAnim = new Map();

    function draw(now) {
      const { width, height, cols, rows, grid, dpr } = state;
      if (!width || !height) {
        state.raf = requestAnimationFrame(draw);
        return;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const elapsed = (now - state.startTime) / 1000;

      // No real pointer (mouse left / touch device): drift a virtual
      // cursor slowly around the right half so the interaction is still
      // visible to someone just watching the page.
      let rawX, rawY, cursorActive;
      if (!state.isMobile && state.pointer.active) {
        rawX = state.pointer.x;
        rawY = state.pointer.y;
        cursorActive = true;
      } else if (!state.isMobile && !reducedMotion) {
        state.virtual.t += 0.0016;
        const t = state.virtual.t;
        rawX = width * (0.62 + 0.22 * Math.sin(t * 1.3));
        rawY = height * (0.45 + 0.28 * Math.cos(t * 0.9));
        cursorActive = true;
      } else {
        cursorActive = false;
      }

      // Ease the effective cursor position toward the raw pointer/virtual
      // target rather than using it directly, so the highlight trails
      // softly behind the real pointer instead of jumping to it every
      // frame. Snaps to the first real position on activation so the
      // highlight doesn't visibly slide in from wherever it happened to
      // be (e.g. (0,0)) the first time the pointer enters.
      const ec = state.easedCursor;
      let cursorX, cursorY;
      if (cursorActive) {
        if (!ec.initialized) {
          ec.x = rawX;
          ec.y = rawY;
          ec.initialized = true;
        } else {
          ec.x += (rawX - ec.x) * CURSOR_POINTER_EASE;
          ec.y += (rawY - ec.y) * CURSOR_POINTER_EASE;
        }
        cursorX = ec.x;
        cursorY = ec.y;
      } else {
        ec.initialized = false;
      }

      const diagWave = reducedMotion ? 0.5 : (Math.sin(elapsed * 0.18) + 1) / 2; // 0..1, very slow

      // Which dots count as "nearest the cursor" (only these turn gold) is
      // found analytically from the cursor position instead of scanning
      // every dot on the canvas: on a regular grid, the closest dots to
      // any point are always among the 3x3 grid cells surrounding it, so
      // only those candidates need checking. Avoids a second full canvas
      // pass (and any per-frame array allocation) just to find a handful
      // of nearby keys.
      let nearestKeys = null;
      if (cursorActive) {
        nearestKeys = new Set();
        const candidates = [];
        const centerCx = Math.round(cursorX / grid);
        const centerCy = Math.round(cursorY / grid);
        for (let dcy = -1; dcy <= 1; dcy++) {
          for (let dcx = -1; dcx <= 1; dcx++) {
            const cx = centerCx + dcx;
            const cy = centerCy + dcy;
            if (cx < 0 || cy < 0 || cx >= cols || cy >= rows) continue;
            const x = cx * grid;
            const y = cy * grid;
            const dist = Math.hypot(x - cursorX, y - cursorY);
            candidates.push({ key: cx * 100000 + cy, dist });
          }
        }
        candidates.sort((a, b) => a.dist - b.dist);
        for (let i = 0; i < Math.min(GOLD_NEAREST_COUNT, candidates.length); i++) {
          nearestKeys.add(candidates[i].key);
        }
      }

      for (let cy = 0; cy < rows; cy++) {
        for (let cx = 0; cx < cols; cx++) {
          const x = cx * grid;
          const y = cy * grid;
          const key = cx * 100000 + cy;

          // Diagonal idle brightness wave: phase offset by position along
          // the diagonal so it visibly travels across the grid.
          const diagPhase = (cx + cy) / (cols + rows);
          const idleWave = reducedMotion
            ? (IDLE_ALPHA_MIN + IDLE_ALPHA_MAX) / 2
            : IDLE_ALPHA_MIN +
              (IDLE_ALPHA_MAX - IDLE_ALPHA_MIN) * ((Math.sin((diagWave + diagPhase) * Math.PI * 2) + 1) / 2);

          let targetRadius = DOT_RADIUS;
          let targetAlpha = idleWave;
          let targetDx = 0;
          let targetDy = 0;
          let targetGold = 0;

          if (cursorActive) {
            const dx = x - cursorX;
            const dy = y - cursorY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < CURSOR_RADIUS) {
              // Smoothstep falloff: zero slope at both ends of the
              // influence radius, so size/alpha/push blend gradually into
              // the surrounding idle grid instead of leaving a visible
              // edge where a linear or squared falloff would.
              const eased = smoothstep(1 - dist / CURSOR_RADIUS);
              targetRadius = DOT_RADIUS + (CURSOR_MAX_DOT_RADIUS - DOT_RADIUS) * eased;
              targetAlpha = Math.max(targetAlpha, idleWave + (1 - idleWave) * eased * 0.85);
              const push = CURSOR_MAX_PUSH * eased;
              if (dist > 0.001) {
                targetDx = (dx / dist) * push;
                targetDy = (dy / dist) * push;
              }
              // Only the handful of dots nearest the cursor (found above,
              // not a radius-percentage band) shift toward gold, and only
              // once solidly inside the influence radius.
              if (nearestKeys.has(key) && eased > 0.5) {
                targetGold = (eased - 0.5) / 0.5;
              }
            }
          }

          let anim = dotAnim.get(key);
          if (!anim) {
            anim = { radius: targetRadius, alpha: targetAlpha, dx: 0, dy: 0, gold: 0 };
            dotAnim.set(key, anim);
          }
          anim.radius += (targetRadius - anim.radius) * EASE;
          anim.alpha += (targetAlpha - anim.alpha) * EASE;
          anim.dx += (targetDx - anim.dx) * EASE;
          anim.dy += (targetDy - anim.dy) * EASE;
          anim.gold += (targetGold - anim.gold) * EASE;

          const maskAlpha = fadeMaskAlpha(x / width);
          if (maskAlpha <= 0) continue;

          const finalAlpha = anim.alpha * maskAlpha;
          if (finalAlpha <= 0.004) continue;

          ctx.beginPath();
          ctx.fillStyle = mixColors(state.colors.dotBlue, state.colors.gold, anim.gold, finalAlpha);
          ctx.arc(x + anim.dx, y + anim.dy, anim.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      state.raf = requestAnimationFrame(draw);
    }

    if (isVisible) {
      state.raf = requestAnimationFrame(draw);
    }

    return () => {
      ro.disconnect();
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      if (state.raf) cancelAnimationFrame(state.raf);
      dotAnim = new Map();
    };
  }, [isVisible, reducedMotion]);

  return (
    <div ref={containerRef} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background: `var(--hero-navy-deep)`,
        }}
      />
      {/* Radial mid-blue glow, upper right, per spec */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at 80% 30%, var(--hero-blue-mid) 0%, transparent 55%)`,
          opacity: 0.38,
        }}
      />
      <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, display: "block" }} />
      <GrainOverlay opacity={0.05} />
    </div>
  );
}

function toRgb(color) {
  if (color.startsWith("rgba") || color.startsWith("rgb")) {
    const nums = color.match(/[\d.]+/g) || ["255", "255", "255"];
    return [Number(nums[0]), Number(nums[1]), Number(nums[2])];
  }
  if (color.startsWith("#")) {
    const hex = color.replace("#", "");
    const full = hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;
    return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
  }
  return [255, 255, 255];
}

/** Smoothly blends dot-blue toward gold as the dot gets closer to the
 *  cursor (mix: 0 = pure blue, 1 = pure gold), rather than switching
 *  between the two colors outright -- a hard swap reads as a pop/flicker
 *  at the boundary, which fights the "ease this so it feels soft, not
 *  snappy" requirement. Interpolating per-channel keeps the transition
 *  visually continuous alongside the size/alpha/push easing already
 *  applied to `mix` (anim.gold) before this is called. */
function mixColors(colorA, colorB, mix, alpha) {
  const [ar, ag, ab] = toRgb(colorA);
  const [br, bg, bb] = toRgb(colorB);
  const m = Math.max(0, Math.min(1, mix));
  const r = Math.round(ar + (br - ar) * m);
  const g = Math.round(ag + (bg - ag) * m);
  const b = Math.round(ab + (bb - ab) * m);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
}

export default HeroBackgroundTraining;
