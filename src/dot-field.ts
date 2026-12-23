const SPACING = 24;
const DOT_RADIUS = 1;
const INFLUENCE = 148;
const PUSH = 42;
const FOLLOW = 0.08;
const DRIFT = 0.11;
const ORIGIN = -6.4;

type Dot = {
  restX: number;
  restY: number;
  x: number;
  y: number;
  alpha: number;
};

let canvas: HTMLCanvasElement | null = null;
let page: HTMLElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let dots: Dot[] = [];
let width = 0;
let height = 0;
let dpr = 1;
let raf = 0;
let running = false;
let hovering = false;
let reduceQuery: MediaQueryList | null = null;
let touchQuery: MediaQueryList | null = null;
const mouse = { x: 0, y: 0 };
const follow = { x: 0, y: 0 };

function isTouchOnly(): boolean {
  return touchQuery?.matches ?? false;
}

function canAnimate(): boolean {
  return !(reduceQuery?.matches ?? false) && !isTouchOnly();
}

function pagePoint(event: PointerEvent): { x: number; y: number } | null {
  if (!page) return null;
  const rect = page.getBoundingClientRect();
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
  };
}

function resize(): void {
  if (!canvas || !page || !ctx) return;
  const nextWidth = page.clientWidth;
  const nextHeight = page.clientHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = nextWidth;
  height = nextHeight;
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const next: Dot[] = [];
  for (let y = ORIGIN; y < height + SPACING; y += SPACING) {
    for (let x = ORIGIN; x < width + SPACING; x += SPACING) {
      const existing = dots.find((dot) => dot.restX === x && dot.restY === y);
      next.push(
        existing ?? {
          restX: x,
          restY: y,
          x,
          y,
          alpha: 1,
        },
      );
    }
  }
  dots = next;
}

function draw(): void {
  if (!ctx) return;
  ctx.clearRect(0, 0, width, height);
  for (const dot of dots) {
    if (dot.alpha <= 0.02) continue;
    ctx.fillStyle = `rgba(52, 53, 54, ${dot.alpha})`;
    ctx.beginPath();
    ctx.arc(dot.x, dot.y, DOT_RADIUS, 0, Math.PI * 2);
    ctx.fill();
  }
}

function step(): void {
  if (!running) return;
  follow.x += (mouse.x - follow.x) * FOLLOW;
  follow.y += (mouse.y - follow.y) * FOLLOW;

  let moving = Math.hypot(mouse.x - follow.x, mouse.y - follow.y) > 0.15;
  for (const dot of dots) {
    let targetX = dot.restX;
    let targetY = dot.restY;
    let targetAlpha = 1;
    if (hovering) {
      const dx = dot.restX - follow.x;
      const dy = dot.restY - follow.y;
      const dist = Math.hypot(dx, dy);
      if (dist < INFLUENCE && dist > 0.001) {
        const force = (1 - dist / INFLUENCE) ** 1.2;
        targetX += (dx / dist) * force * PUSH;
        targetY += (dy / dist) * force * PUSH;
        targetAlpha = Math.max(0, 1 - force * 1.15);
      }
    }
    dot.x += (targetX - dot.x) * DRIFT;
    dot.y += (targetY - dot.y) * DRIFT;
    dot.alpha += (targetAlpha - dot.alpha) * DRIFT;
    if (
      Math.hypot(targetX - dot.x, targetY - dot.y) > 0.08 ||
      Math.abs(targetAlpha - dot.alpha) > 0.02
    ) {
      moving = true;
    }
  }

  draw();
  if (moving || hovering) {
    raf = window.requestAnimationFrame(step);
  } else {
    raf = 0;
  }
}

function startLoop(): void {
  if (!running || raf) return;
  raf = window.requestAnimationFrame(step);
}

function setLive(live: boolean): void {
  if (!page || !canvas) return;
  page.classList.toggle("is-live", live);
  canvas.hidden = !live;
  running = live;
  if (!live) {
    hovering = false;
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
    return;
  }
  resize();
  draw();
}

function onPointerMove(event: PointerEvent): void {
  if (!running || event.pointerType === "touch") return;
  const point = pagePoint(event);
  if (!point) return;
  mouse.x = point.x;
  mouse.y = point.y;
  if (!hovering) {
    follow.x = point.x;
    follow.y = point.y;
    hovering = true;
  }
  startLoop();
}

function onPointerLeave(): void {
  if (!running) return;
  hovering = false;
  startLoop();
}

function sync(): void {
  setLive(canAnimate());
}

export function bindDotField(reduce: MediaQueryList): void {
  page = document.querySelector<HTMLElement>("main.dot-page");
  canvas = page?.querySelector<HTMLCanvasElement>("canvas.dot-field") ?? null;
  if (!page || !canvas) return;
  ctx = canvas.getContext("2d");
  if (!ctx) return;

  reduceQuery = reduce;
  touchQuery = window.matchMedia("(hover: none) and (pointer: coarse)");

  if (!canvas.dataset.bound) {
    canvas.dataset.bound = "1";
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("resize", () => {
      if (!running) return;
      resize();
      draw();
    });
    reduce.addEventListener("change", sync);
    touchQuery?.addEventListener("change", sync);
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(() => {
        if (!running) return;
        resize();
        draw();
      });
      observer.observe(page);
    }
  }

  sync();
}
