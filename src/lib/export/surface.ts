/** A drawing surface. The images and the PDF share one layout and one set of fonts through it. */
export const A4 = { width: 595.28, height: 841.89 };
export type Face = 'display' | 'text';

export interface Surface {
  text(s: string, x: number, baseline: number, size: number, face: Face, color: string): void;
  measure(s: string, size: number, face: Face): number;
  line(x1: number, y1: number, x2: number, y2: number, width: number, color: string): void;
  rect(x: number, y: number, w: number, h: number, color: string): void;
  dot(x: number, y: number, r: number, color: string): void;
  path(points: [number, number][], width: number, color: string): void;
}

export interface Palette { paper: string; ink: string; muted: string; line: string; main: string; wash: string; mark: string }
export const LIGHT: Palette = { paper: '#f2f5fa', ink: '#0b1433', muted: '#525d7e', line: '#ccd6e8', main: '#1a3da3', wash: '#c3d0ee', mark: '#c2341f' };
export const WHITE: Palette = { ...LIGHT, paper: '#ffffff' };
export const COBALT: Palette = { paper: '#17358f', ink: '#ffffff', muted: '#c0cdf2', line: '#4a66b8', main: '#e4ecff', wash: '#4a66b8', mark: '#ff9a82' };

/** Blend a colour toward the paper, so no surface needs real transparency. */
export function mix(color: string, paper: string, amount: number): string {
  const n = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map((i) => Math.round(n(color, i) * amount + n(paper, i) * (1 - amount)).toString(16).padStart(2, '0')).join('')}`;
}

const NOT_FIRST = '，。、；：？！）》”’…,.;:?!)]';
const NOT_LAST = '（《“‘([';
const isWide = (ch: string) => /[\u2e80-\u9fff\u3000-\u30ff\uff00-\uffef]/.test(ch);

/** Line breaking for mixed Chinese and Latin text, keeping punctuation off the wrong edge. */
export function wrap(s: Surface, text: string, size: number, face: Face, width: number): string[] {
  const units: string[] = [];
  for (const ch of text) {
    const last = units[units.length - 1];
    const tail = last?.[last.length - 1];
    const glue = last !== undefined && (
      NOT_FIRST.includes(ch) || (tail !== undefined && NOT_LAST.includes(tail)) ||
      (!isWide(ch) && ch !== ' ' && tail !== undefined && !isWide(tail) && tail !== ' ')
    );
    if (glue) units[units.length - 1] += ch;
    else units.push(ch);
  }
  const lines: string[] = [];
  let line = '';
  for (const u of units) {
    if (line && s.measure((line + u).trimEnd(), size, face) > width) {
      lines.push(line.trimEnd());
      line = u === ' ' ? '' : u;
    } else line += u;
  }
  if (line.trim()) lines.push(line.trimEnd());
  // Avoid leaving a single character on the last line.
  if (lines.length > 1 && [...lines[lines.length - 1]].length <= 2 && isWide(lines[lines.length - 1][0])) {
    const narrower = lines.length > 1 && width > size * 8 ? wrapPlain(s, units, size, face, width - size * 1.5) : lines;
    if (narrower.length === lines.length) return narrower;
  }
  return lines;
}

function wrapPlain(s: Surface, units: string[], size: number, face: Face, width: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const u of units) {
    if (line && s.measure((line + u).trimEnd(), size, face) > width) { lines.push(line.trimEnd()); line = u === ' ' ? '' : u; } else line += u;
  }
  if (line.trim()) lines.push(line.trimEnd());
  return lines;
}
