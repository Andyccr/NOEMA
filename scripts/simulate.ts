/**
 * Simulation check of the scoring and matching pipeline.
 * Synthetic respondents only: this tests the arithmetic, not real people.
 */
import { writeFileSync } from 'node:fs';
import { orderedItems } from '../src/data/items';
import { philosophers } from '../src/data/philosophers';
import { scenarios } from '../src/data/scenarios';
import { gaussian, rank } from '../src/lib/match';
import { score, type Answers, type Form } from '../src/lib/score';
import { AXES, CORE, type Profile, type Stances } from '../src/lib/types';

let state = 7;
const random = () => {
  state = (state * 48271) % 2147483647;
  return state / 2147483647;
};
const NOISE = 0.5;
const clamp = (v: number, m = 1) => Math.max(-m, Math.min(m, v));

function respond(truth: Profile, form: Form, stance: Stances = {}): Answers {
  const answers: Answers = {};
  for (const item of orderedItems(form)) {
    answers[item.id] = clamp(Math.round((truth[item.axis] + NOISE * gaussian(random)) * item.key * 3), 3);
  }
  if (form === 'full') {
    for (const s of scenarios) {
      if (s.id === 'freewill' && stance.freeWill) { answers[s.id] = s.options.find((o) => o.freeWill === stance.freeWill)!.id; continue; }
      if (s.id === 'ethic' && stance.ethic) { answers[s.id] = s.options.find((o) => o.ethic === stance.ethic)!.id; continue; }
      if (!s.axis) continue;
      const x = truth[s.axis] + NOISE * gaussian(random);
      answers[s.id] = s.options.find((o) => o.value !== undefined && Math.sign(o.value) === (x < 0 ? -1 : 1))!.id;
    }
  }
  return answers;
}

const pct = (v: number) => Math.round(v * 1000) / 10;
const report: Record<string, unknown> = {};

for (const form of ['short', 'full'] as Form[]) {
  // 1. Can a respondent who thinks like a given philosopher be traced back to them?
  const PER = 60;
  let top1 = 0;
  let top3 = 0;
  const worst: [string, number][] = [];
  for (const p of philosophers) {
    let hits = 0;
    for (let i = 0; i < PER; i++) {
      const truth = Object.fromEntries(
        AXES.map((a) => [a, p.positions[a] ? p.positions[a]!.value * 0.8 : clamp(0.4 * gaussian(random))]),
      ) as Profile;
      const order = rank(score(respond(truth, form, p)), 0).slice(0, 3).map((m) => m.philosopher.slug);
      if (order[0] === p.slug) top1 += 1;
      if (order.includes(p.slug)) { top3 += 1; hits += 1; }
    }
    worst.push([p.slug, hits / PER]);
  }
  worst.sort((a, b) => a[1] - b[1]);

  // 2. In a varied population: retest agreement, interval coverage, and whether a few names crowd out the rest.
  const N = 3000;
  let sameCode = 0;
  let letters = 0;
  let covered = 0;
  let clearRight = 0;
  let clearAll = 0;
  let overlap = 0;
  const pairs: [number, number][] = [];
  const first = new Map<string, number>();
  for (let i = 0; i < N; i++) {
    const truth = Object.fromEntries(AXES.map((a) => [a, clamp(0.5 * gaussian(random))])) as Profile;
    const a = score(respond(truth, form));
    const b = score(respond(truth, form));
    if (a.type.code === b.type.code) sameCode += 1;
    CORE.forEach((axis, k) => {
      if (a.type.code[k] === b.type.code[k]) letters += 1;
      if (!a.type.unclear.includes(axis)) {
        clearAll += 1;
        if (a.scores[axis].mean > 0 === truth[axis] > 0) clearRight += 1;
      }
    });
    for (const axis of AXES) {
      pairs.push([a.scores[axis].mean, b.scores[axis].mean]);
      if (Math.abs(a.scores[axis].mean - truth[axis]) <= 1.2816 * a.scores[axis].sd) covered += 1;
    }
    const ra = rank(a, 0).slice(0, 3).map((m) => m.philosopher.slug);
    const rb = rank(b, 0).slice(0, 3).map((m) => m.philosopher.slug);
    if (ra.some((s) => rb.includes(s))) overlap += 1;
    first.set(ra[0], (first.get(ra[0]) ?? 0) + 1);
  }
  const mean = (k: 0 | 1) => pairs.reduce((s, p) => s + p[k], 0) / pairs.length;
  const [m0, m1] = [mean(0), mean(1)];
  const cov = pairs.reduce((s, p) => s + (p[0] - m0) * (p[1] - m1), 0);
  const v0 = pairs.reduce((s, p) => s + (p[0] - m0) ** 2, 0);
  const v1 = pairs.reduce((s, p) => s + (p[1] - m1) ** 2, 0);
  const shares = [...first.entries()].sort((a, b) => b[1] - a[1]);

  report[form] = {
    recoveryTop1: pct(top1 / (PER * philosophers.length)),
    recoveryTop3: pct(top3 / (PER * philosophers.length)),
    hardest: worst.slice(0, 5).map(([s, r]) => [s, pct(r)]),
    retestCorrelation: Math.round((cov / Math.sqrt(v0 * v1)) * 100) / 100,
    letterAgreement: pct(letters / (N * CORE.length)),
    sameCode: pct(sameCode / N),
    clearLetterCorrect: pct(clearRight / clearAll),
    interval80Coverage: pct(covered / (N * AXES.length)),
    top3Overlap: pct(overlap / N),
    distinctFirst: first.size,
    mostFrequentFirst: [shares[0][0], pct(shares[0][1] / N)],
    top5: shares.slice(0, 5).map(([s, c]) => [s, pct(c / N)]),
  };
}
writeFileSync('src/data/simulation.json', `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
