import type { Face, Surface } from './surface';

export const FAMILY: Record<Face, string> = {
  display: '"NOEMA Display","Songti SC",serif',
  text: '"NOEMA Text","PingFang SC","Microsoft YaHei",sans-serif',
};

export class CanvasSurface implements Surface {
  constructor(private c: CanvasRenderingContext2D) {
    c.textBaseline = 'alphabetic';
    c.lineJoin = 'round';
  }
  private font(size: number, face: Face) { this.c.font = `${size}px ${FAMILY[face]}`; }
  text(s: string, x: number, y: number, size: number, face: Face, color: string) { this.font(size, face); this.c.fillStyle = color; this.c.fillText(s, x, y); }
  measure(s: string, size: number, face: Face) { this.font(size, face); return this.c.measureText(s).width; }
  line(x1: number, y1: number, x2: number, y2: number, width: number, color: string) {
    this.c.strokeStyle = color; this.c.lineWidth = width; this.c.beginPath(); this.c.moveTo(x1, y1); this.c.lineTo(x2, y2); this.c.stroke();
  }
  rect(x: number, y: number, w: number, h: number, color: string) { this.c.fillStyle = color; this.c.fillRect(x, y, w, h); }
  dot(x: number, y: number, r: number, color: string) { this.c.fillStyle = color; this.c.beginPath(); this.c.arc(x, y, r, 0, Math.PI * 2); this.c.fill(); }
  path(points: [number, number][], width: number, color: string) {
    this.c.strokeStyle = color; this.c.lineWidth = width; this.c.beginPath();
    for (const [x, y] of points) this.c.lineTo(x, y);
    this.c.closePath(); this.c.stroke();
  }
}

/** Measures like the canvas and draws nothing. Used to find the height of the long image. */
export class DryRun extends CanvasSurface {
  text() {}
  line() {}
  rect() {}
  dot() {}
  path() {}
}
