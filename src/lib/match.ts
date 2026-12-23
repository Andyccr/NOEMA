import { philosophers, type Philosopher } from '../data/philosophers';
import baseline from '../data/baseline.json';
import { axisById } from '../data/axes';
import { AXES, CORE, type AxisId, type Profile, type Stances } from './types';
import type { Result } from './score';

/** Extra weight for the questions a person says matter most to them. */
export const FOCUS_WEIGHT = 1.6;
/** Lift for the thinker whose unnamed summary was picked. */
export const VOICE_LIFT = 0.06;
/** How far to correct for some profiles being close to almost everyone. */
export const BASELINE_SHARE = 0.4;
/** Weight of a stated free-will or ethics stance, relative to one clearly coded axis. */
export const STANCE_WEIGHT = 0.6;
/** Evidence at which a comparison counts for half. Keeps sparsely coded thinkers from winning by luck. */
export const EVIDENCE_HALF = 2;

export interface Match {
  philosopher: Philosopher;
  /** -1..1 */
  similarity: number;
  /** Share of resampled profiles in which this thinker is among the top three. */
  stability: number;
}

/**
 * Half profile shape (weighted cosine), half distance (weighted root mean square),
 * shrunk by how much there is to compare.
 */
export function similarity(profile: Profile, stances: Stances, p: Philosopher, axes: readonly AxisId[] = AXES, focus: readonly AxisId[] = []): number {
  let weight = 0;
  let uu = 0;
  let pp = 0;
  let up = 0;
  let dd = 0;
  const add = (u: number, v: number, w: number) => {
    weight += w;
    uu += w * u * u;
    pp += w * v * v;
    up += w * u * v;
    dd += w * (u - v) ** 2;
  };
  for (const axis of axes) {
    const position = p.positions[axis];
    if (position) add(profile[axis], position.value, position.confidence * (focus.includes(axis) ? FOCUS_WEIGHT : 1));
  }
  if (stances.freeWill && p.freeWill) add(0.8, stances.freeWill === p.freeWill ? 0.8 : -0.4, STANCE_WEIGHT);
  if (stances.ethic && p.ethic) add(0.8, stances.ethic === p.ethic ? 0.8 : -0.4, STANCE_WEIGHT);
  if (weight === 0) return 0;
  const shape = uu > 0 && pp > 0 ? up / Math.sqrt(uu * pp) : 0;
  const near = 1 - Math.sqrt(dd / weight);
  return ((shape + near) / 2) * (weight / (weight + EVIDENCE_HALF));
}

const norms = baseline as unknown as Record<string, [mean: number, sd: number]>;
const typical = (() => {
  const all = Object.values(norms);
  const avg = (k: 0 | 1) => all.reduce((s, n) => s + n[k], 0) / Math.max(1, all.length);
  return { mean: avg(0), sd: avg(1) };
})();

/** Similarity after allowing for how close this thinker is to a typical respondent, plus the blind choice. */
export function affinity(profile: Profile, result: Pick<Result, 'stances' | 'focus' | 'voice'>, p: Philosopher): number {
  const raw = similarity(profile, result.stances, p, AXES, result.focus);
  const norm = norms[p.slug];
  const adjusted = norm ? typical.mean + (typical.sd * (raw - norm[0])) / norm[1] : raw;
  const value = (1 - BASELINE_SHARE) * raw + BASELINE_SHARE * adjusted + (result.voice === p.slug ? VOICE_LIFT : 0);
  return Math.max(-1, Math.min(1, value));
}

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gaussian(random: () => number): number {
  return Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
}

const clamp = (v: number) => Math.max(-1, Math.min(1, v));

/** All thinkers, best first. Stability resamples the profile within its own uncertainty. */
export function rank(result: Result, draws = 400): Match[] {
  const base = philosophers.map((philosopher) => ({
    philosopher,
    similarity: affinity(result.profile, result, philosopher),
    stability: 0,
  }));
  if (draws > 0) {
    const random = seeded(20260101);
    for (let d = 0; d < draws; d++) {
      const drawn = Object.fromEntries(
        AXES.map((a) => [a, clamp(result.scores[a].mean + result.scores[a].sd * gaussian(random))]),
      ) as Profile;
      base
        .map((m) => ({ m, s: affinity(drawn, result, m.philosopher) }))
        .sort((a, b) => b.s - a.s)
        .slice(0, 3)
        .forEach(({ m }) => { m.stability += 1 / draws; });
    }
  }
  return base.sort((a, b) => b.similarity - a.similarity);
}

/** Display value: 0..100, where 50 means no overall agreement or disagreement. An index, not a probability. */
export const fit = (s: number): number => Math.round(50 + 50 * s);

export interface Contrast {
  axis: AxisId;
  gap: number;
}

/** Axes where both take a clear side, split into shared ground and disagreements. */
export function contrasts(profile: Profile, p: Philosopher): { shared: Contrast[]; apart: Contrast[] } {
  const shared: Contrast[] = [];
  const apart: Contrast[] = [];
  for (const axis of AXES) {
    const position = p.positions[axis];
    if (!position || position.value === 0) continue;
    const u = profile[axis];
    const gap = Math.abs(u - position.value);
    if (Math.sign(u) === Math.sign(position.value) && Math.abs(u) >= 0.15) shared.push({ axis, gap });
    else if (Math.sign(u) !== Math.sign(position.value) && gap >= 0.5) apart.push({ axis, gap });
  }
  const strength = (c: Contrast) => Math.abs(profile[c.axis]) * Math.abs(p.positions[c.axis]!.value) * p.positions[c.axis]!.confidence;
  shared.sort((a, b) => strength(b) - strength(a));
  apart.sort((a, b) => b.gap - a.gap);
  return { shared, apart };
}

/** Thinkers nearest to a bare type code, judged on the six core axes only. */
export function nearestToCode(code: string, count: number): Philosopher[] {
  const profile = Object.fromEntries(AXES.map((a) => [a, 0])) as Profile;
  CORE.forEach((axis, i) => { profile[axis] = axisById[axis].letters![0] === code[i] ? -0.6 : 0.6; });
  return philosophers
    .map((p) => ({ p, s: similarity(profile, {}, p, CORE) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, count)
    .map(({ p }) => p);
}
