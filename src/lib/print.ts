/**
 * The "thought print": a line engraving drawn directly from nine axis values.
 * Each axis has its own direction. Right-pole positions push the rings outward,
 * left-pole positions pull them in, and firmer positions ripple more.
 */
const TAU = Math.PI * 2;
const RIPPLES = 7;

const smooth = (t: number) => t * t * (3 - 2 * t);

function sample(values: number[], turn: number): number {
  const x = (((turn % 1) + 1) % 1) * values.length;
  const i = Math.floor(x);
  const t = smooth(x - i);
  return values[i % values.length] * (1 - t) + values[(i + 1) % values.length] * t;
}

/** Radius (0..1 scale) of ring `t` at `turn` (0..1, clockwise from the top). */
export function radius(values: number[], t: number, turn: number, phase = 0): number {
  const v = sample(values, turn);
  const firm = Math.abs(v);
  const bulge = 1 + 0.36 * v * t ** 0.8;
  const ripple = 0.03 * firm * Math.sin(t * RIPPLES * TAU + turn * TAU * 27 + phase) * t;
  return t * 0.7 * bulge + ripple;
}

export interface PrintOptions {
  color: string;
  rings?: number;
  phase?: number;
  width?: number;
  /** Outline-only second profile laid over the engraving. */
  overlay?: { values: number[]; color: string };
}

/** Points of ring `t`, as offsets from the centre in units of the outer radius. */
export function ring(values: number[], t: number, phase: number, steps: number): [number, number][] {
  return Array.from({ length: steps }, (_, i) => {
    const turn = i / steps;
    const a = turn * TAU - Math.PI / 2;
    const d = radius(values, t, turn, phase);
    return [Math.cos(a) * d, Math.sin(a) * d];
  });
}

function trace(ctx: CanvasRenderingContext2D, c: number, r: number, values: number[], t: number, phase: number, steps: number) {
  ctx.beginPath();
  for (const [x, y] of ring(values, t, phase, steps)) ctx.lineTo(c + x * r, c + y * r);
  ctx.closePath();
  ctx.stroke();
}

export function drawPrint(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, values: number[], o: PrintOptions) {
  const rings = o.rings ?? Math.max(9, Math.min(44, Math.round(size / 11)));
  const steps = Math.max(108, Math.min(540, Math.round(size * 0.9)));
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = o.color;
  ctx.lineJoin = 'round';
  for (let i = 1; i <= rings; i++) {
    const t = i / rings;
    ctx.globalAlpha = 0.35 + 0.65 * t;
    ctx.lineWidth = (o.width ?? Math.max(0.7, size / 620)) * (i === rings ? 1.8 : 1);
    trace(ctx, size / 2, size / 2, values, t, o.phase ?? 0, steps);
  }
  if (o.overlay) {
    ctx.globalAlpha = 1;
    ctx.strokeStyle = o.overlay.color;
    ctx.lineWidth = Math.max(1.6, size / 190);
    trace(ctx, size / 2, size / 2, o.overlay.values, 1, 0, steps);
  }
  ctx.restore();
}

export function paint(canvas: HTMLCanvasElement, values: number[], o: PrintOptions) {
  const size = canvas.clientWidth;
  if (!size) return;
  const scale = Math.min(2, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(size * scale)) {
    canvas.width = Math.round(size * scale);
    canvas.height = Math.round(size * scale);
  }
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, size, size);
  drawPrint(ctx, 0, 0, size, values, o);
}

export const cssColor = (name: string): string => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
