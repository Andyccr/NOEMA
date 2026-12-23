import { itemById, orderedItems } from '../data/items';
import { scenarioById, scenarios } from '../data/scenarios';
import { AXES, CORE, type AxisId, type Profile, type Stances } from './types';
import { axisById } from '../data/axes';

export type Form = 'short' | 'full';
/** Statements hold -3..3, scenarios hold an option id, 'u' means "cannot decide". */
export type Answers = Record<string, number | string>;

export interface AxisScore {
  axis: AxisId;
  /** Posterior mean, -1..1. */
  mean: number;
  /** Posterior standard deviation. */
  sd: number;
  /** Number of scored responses. */
  n: number;
  /** Probability that the true position is right of the midpoint. */
  pRight: number;
}

/**
 * Model constants. They are design assumptions, not estimates from a sample,
 * and are published on the method page.
 */
export const MODEL = {
  priorSd: 0.5,
  noiseSd: 0.65,
  noiseDf: 6,
  clearProbability: 0.8,
} as const;

export function normalCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804 * Math.exp((-z * z) / 2);
  const p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z > 0 ? 1 - p : p;
}

/** Normal model: a prior centred on the midpoint, and noise pooled between a prior guess and the observed spread. */
export function estimate(axis: AxisId, x: number[]): AxisScore {
  const n = x.length;
  if (n === 0) return { axis, mean: 0, sd: MODEL.priorSd, n, pRight: 0.5 };
  const avg = x.reduce((a, b) => a + b, 0) / n;
  const ss = x.reduce((a, b) => a + (b - avg) ** 2, 0);
  const noise = (MODEL.noiseDf * MODEL.noiseSd ** 2 + ss) / (MODEL.noiseDf + n - 1);
  const precision = 1 / MODEL.priorSd ** 2 + n / noise;
  const mean = (n * avg) / noise / precision;
  const sd = Math.sqrt(1 / precision);
  return { axis, mean, sd, n, pRight: normalCdf(mean / sd) };
}

export function observations(answers: Answers): Record<AxisId, number[]> {
  const obs = Object.fromEntries(AXES.map((a) => [a, [] as number[]])) as Record<AxisId, number[]>;
  for (const [id, value] of Object.entries(answers)) {
    const item = itemById.get(id);
    if (item) {
      if (typeof value === 'number') obs[item.axis].push((item.key * value) / 3);
      continue;
    }
    const scenario = scenarioById.get(id);
    const option = scenario?.options.find((o) => o.id === value);
    if (scenario?.axis && option?.value !== undefined) obs[scenario.axis].push(option.value);
  }
  return obs;
}

export function stances(answers: Answers): Stances {
  const out: Stances = {};
  for (const s of scenarios) {
    const option = s.options.find((o) => o.id === answers[s.id]);
    if (option?.freeWill) out.freeWill = option.freeWill;
    if (option?.ethic) out.ethic = option.ethic;
  }
  return out;
}

export interface Quality {
  answered: number;
  total: number;
  unsure: number;
  /** Longest run of the same raw answer. */
  longestRun: number;
  /** Mean raw agreement across balanced items, -1..1. Near 0 when there is no yes- or no-saying. */
  agreementBias: number;
  /** Median seconds per question, if timed. */
  pace: number | null;
  flags: ('run' | 'bias' | 'pace' | 'missing')[];
}

export function quality(answers: Answers, form: Form, times: number[] = []): Quality {
  const order = orderedItems(form);
  const total = order.length + (form === 'full' ? scenarios.length : 0);
  let run = 0;
  let longestRun = 0;
  let last: unknown = null;
  let sum = 0;
  let count = 0;
  for (const item of order) {
    const a = answers[item.id];
    if (typeof a !== 'number') { run = 0; last = null; continue; }
    run = a === last ? run + 1 : 1;
    last = a;
    longestRun = Math.max(longestRun, run);
    sum += a / 3;
    count += 1;
  }
  const values = Object.values(answers);
  const unsure = values.filter((v) => v === 'u').length;
  const agreementBias = count ? sum / count : 0;
  const sorted = [...times].sort((a, b) => a - b);
  const pace = sorted.length >= 10 ? sorted[Math.floor(sorted.length / 2)] : null;
  const flags: Quality['flags'] = [];
  if (longestRun >= 9) flags.push('run');
  if (Math.abs(agreementBias) > 0.4) flags.push('bias');
  if (pace !== null && pace < 2) flags.push('pace');
  if (values.length - unsure < total * 0.7) flags.push('missing');
  return { answered: values.length, total, unsure, longestRun, agreementBias, pace, flags };
}

export interface TypeCall {
  code: string;
  /** Probability of this exact code under the model. */
  probability: number;
  /** The next most likely code, reached by flipping the least certain letter. */
  runnerUp: string;
  /** Core axes whose letter is below the clarity threshold. */
  unclear: AxisId[];
}

export function callType(scores: Record<AxisId, AxisScore>): TypeCall {
  let probability = 1;
  let weakest: { index: number; p: number } = { index: 0, p: 2 };
  const unclear: AxisId[] = [];
  const letters = CORE.map((axis, index) => {
    const right = scores[axis].pRight >= 0.5;
    const p = Math.max(scores[axis].pRight, 1 - scores[axis].pRight);
    probability *= p;
    if (p < weakest.p) weakest = { index, p };
    if (p < MODEL.clearProbability) unclear.push(axis);
    return axisById[axis].letters![right ? 1 : 0];
  });
  const other = [...letters];
  const pair = axisById[CORE[weakest.index]].letters!;
  other[weakest.index] = letters[weakest.index] === pair[0] ? pair[1] : pair[0];
  return { code: letters.join(''), probability, runnerUp: other.join(''), unclear };
}

export interface Result {
  scores: Record<AxisId, AxisScore>;
  profile: Profile;
  stances: Stances;
  type: TypeCall;
}

export function resultFrom(scores: Record<AxisId, AxisScore>, picked: Stances): Result {
  const profile = Object.fromEntries(AXES.map((a) => [a, scores[a].mean])) as Profile;
  return { scores, profile, stances: picked, type: callType(scores) };
}

export function score(answers: Answers): Result {
  const obs = observations(answers);
  const scores = Object.fromEntries(AXES.map((a) => [a, estimate(a, obs[a])])) as Record<AxisId, AxisScore>;
  return resultFrom(scores, stances(answers));
}

/** 0..100 display position. */
export const toIndex = (v: number): number => Math.round((v + 1) * 50);
