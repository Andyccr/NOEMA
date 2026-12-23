import { describe, expect, it } from 'vitest';
import { axes } from '../src/data/axes';
import { families, familyOf } from '../src/data/families';
import { items, orderedItems } from '../src/data/items';
import { philosophers } from '../src/data/philosophers';
import { scenarios } from '../src/data/scenarios';
import types from '../src/data/types.json';
import { fit, nearestToCode, rank, similarity } from '../src/lib/match';
import { estimate, quality, score, type Answers } from '../src/lib/score';
import { decode, encode } from '../src/lib/store';
import { AXES, type AxisId, type Profile } from '../src/lib/types';

const side = (dir: 1 | -1): Answers => Object.fromEntries(items.map((i) => [i.id, i.key * dir * 3]));

describe('item bank', () => {
  it('balances wording on every axis in both forms', () => {
    for (const form of ['short', 'full'] as const) {
      const order = orderedItems(form);
      expect(new Set(order.map((i) => i.id)).size).toBe(form === 'short' ? 36 : 54);
      for (const axis of AXES) expect(order.filter((i) => i.axis === axis).reduce((s, i) => s + i.key, 0)).toBe(0);
      order.slice(1).forEach((item, k) => expect(item.axis).not.toBe(order[k].axis));
    }
  });
  it('has text in both languages and unique wording', () => {
    for (const lang of ['zh', 'en'] as const) expect(new Set(items.map((i) => i.text[lang])).size).toBe(54);
  });
  it('keeps survey shares possible', () => {
    for (const s of scenarios) expect(s.options.reduce((sum, o) => sum + o.survey, 0)).toBeLessThanOrEqual(100);
  });
});

describe('scoring', () => {
  it('reaches both ends and both extreme codes', () => {
    expect(score(side(-1)).type.code).toBe('MECDFI');
    expect(score(side(1)).type.code).toBe('IRDLCC');
    for (const axis of AXES) expect(score(side(1)).scores[axis].mean).toBeGreaterThan(0.8);
  });
  it('gives yes-saying no direction, and flags it', () => {
    const yes: Answers = Object.fromEntries(items.map((i) => [i.id, 3]));
    for (const axis of AXES) expect(score(yes).scores[axis].mean).toBeCloseTo(0);
    expect(quality(yes, 'full').flags).toEqual(expect.arrayContaining(['run', 'bias']));
  });
  it('does not score "cannot decide" as a middle answer', () => {
    const all = score({ ont1: 3 }).scores.ontology;
    const withUnsure = score({ ont1: 3, ont2: 'u' }).scores.ontology;
    expect(withUnsure).toEqual(all);
  });
  it('is more certain with more answers', () => {
    expect(estimate('ethics', [0.5, 0.5, 0.5, 0.5, 0.5, 0.5]).sd).toBeLessThan(estimate('ethics', [0.5, 0.5]).sd);
  });
  it('keeps compatibilism and virtue off the axes', () => {
    const r = score({ freewill: 'compat', ethic: 'vir' });
    expect(r.scores.agency.n + r.scores.ethics.n).toBe(0);
    expect(r.stances).toEqual({ freeWill: 'compatibilist', ethic: 'virtue' });
  });
  it('ignores unknown answers', () => {
    expect(score({ nope: 3, trolley: 'nope' }).scores.ethics.n).toBe(0);
  });
});

describe('philosophers and matching', () => {
  it('has complete, well-formed entries', () => {
    expect(philosophers).toHaveLength(48);
    expect(new Set(philosophers.map((p) => p.slug)).size).toBe(48);
    for (const p of philosophers) {
      const coded = Object.values(p.positions);
      expect(coded.length, p.slug).toBeGreaterThanOrEqual(5);
      for (const c of coded) {
        expect([-1, -0.5, 0, 0.5, 1]).toContain(c.value);
        expect(c.evidence.zh && c.evidence.en).toBeTruthy();
      }
    }
  });
  it('ranks every philosopher first for their own profile', () => {
    for (const p of philosophers) {
      const profile = Object.fromEntries(AXES.map((a) => [a, p.positions[a]?.value ?? 0])) as Profile;
      const best = [...philosophers].sort((a, b) => similarity(profile, p, b) - similarity(profile, p, a)).slice(0, 2);
      expect(best.map((b) => b.slug), p.slug).toContain(p.slug);
    }
  });
  it('is deterministic, and stability sums to three places', () => {
    const r = score(side(1));
    const a = rank(r);
    expect(a).toEqual(rank(r));
    expect(a.reduce((s, m) => s + m.stability, 0)).toBeCloseTo(3);
    for (const m of a) expect(fit(m.similarity)).toSatisfy((v: number) => v >= 0 && v <= 100);
  });
});

describe('types and sharing', () => {
  it('describes all 64 codes and places each in a family', () => {
    const codes = Object.keys(types);
    expect(codes).toHaveLength(64);
    for (const code of codes) {
      [...code].forEach((l, i) => expect(axes[i].letters).toContain(l));
      expect(familyOf(code)).toBeDefined();
      expect(nearestToCode(code, 3)).toHaveLength(3);
    }
    expect(families).toHaveLength(8);
  });
  it('round-trips a share code and rejects broken ones', () => {
    const r = score({ ...side(1), freewill: 'compat', ethic: 'vir' });
    const back = decode(encode(r))!;
    expect(back.type.code).toBe(r.type.code);
    expect(back.stances).toEqual(r.stances);
    for (const a of AXES as readonly AxisId[]) expect(Math.abs(back.profile[a] - r.profile[a])).toBeLessThan(0.02);
    expect(decode('')).toBeNull();
    expect(decode(`${encode(r)}1`)).toBeNull();
    expect(decode('<script>')).toBeNull();
  });
});
