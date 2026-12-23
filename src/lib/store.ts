import { philosophers } from '../data/philosophers';
import { AXES, type AxisId, type Stances } from './types';
import { resultFrom, normalCdf, type Answers, type AxisScore, type Form, type Result } from './score';

const PROGRESS = 'noema.progress.v3';
const HISTORY = 'noema.history.v3';

export interface Progress {
  form: Form;
  index: number;
  answers: Answers;
  times: number[];
  /** Follow-up items, chosen once the main questions are done. */
  extra: string[];
  /** The five unnamed summaries offered at the end. */
  voices: string[];
}
export interface Record_ { at: string; form: Form; answers: Answers; times: number[]; order: string[] }

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
function write(key: string, value: unknown): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Private mode or full storage: the test still works, only without saving. */
  }
}

export const loadProgress = () => read<Progress>(PROGRESS);
export const saveProgress = (p: Progress | null) => write(PROGRESS, p);
export const loadHistory = () => read<Record_[]>(HISTORY) ?? [];
export const saveHistory = (h: Record_[]) => write(HISTORY, h.length ? h.slice(-10) : null);

const FREE = ['', 'determinist', 'libertarian', 'compatibilist'] as const;
const ETHIC = ['', 'consequentialist', 'deontologist', 'virtue'] as const;

/**
 * Share code: version, two characters each for position and spread per axis, two
 * stance digits, a three-digit mask of the chosen priorities, and two digits for
 * the blind choice. It never contains answers.
 */
export function encode(r: Result): string {
  const b = (n: number) => Math.max(0, Math.min(99, Math.round(n))).toString().padStart(2, '0');
  const mask = AXES.reduce((m, a, i) => m + (r.focus.includes(a) ? 1 << i : 0), 0);
  const voice = philosophers.findIndex((p) => p.slug === r.voice) + 1;
  return `3${AXES.map((a) => b((r.scores[a].mean + 1) * 49.5) + b(r.scores[a].sd * 99)).join('')}${FREE.indexOf(r.stances.freeWill ?? '')}${ETHIC.indexOf(r.stances.ethic ?? '')}${mask.toString().padStart(3, '0')}${b(voice)}`;
}

export function decode(code: string): Result | null {
  if (!/^(2\d{36}[0-3]{2}|3\d{36}[0-3]{2}\d{5})$/.test(code)) return null;
  const scores = {} as Record<AxisId, AxisScore>;
  AXES.forEach((axis, i) => {
    const at = 1 + i * 4;
    const mean = Number(code.slice(at, at + 2)) / 49.5 - 1;
    const sd = Math.max(0.01, Number(code.slice(at + 2, at + 4)) / 99);
    scores[axis] = { axis, mean, sd, n: 0, pRight: normalCdf(mean / sd) };
  });
  const s: Stances = {};
  const f = FREE[Number(code[37])];
  const e = ETHIC[Number(code[38])];
  if (f) s.freeWill = f;
  if (e) s.ethic = e;
  const mask = Number(code.slice(39, 42) || 0);
  const focus = AXES.filter((_, i) => mask & (1 << i)).slice(0, 3);
  return resultFrom(scores, s, focus, philosophers[Number(code.slice(42, 44) || 0) - 1]?.slug);
}
