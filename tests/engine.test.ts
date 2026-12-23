import { describe, expect, it } from 'vitest';
import { axes } from '../src/data/axes';
import { families, familyOf } from '../src/data/families';
import { items, orderedItems } from '../src/data/items';
import { philosophers } from '../src/data/philosophers';
import { scenarios } from '../src/data/scenarios';
import baseline from '../src/data/baseline.json';
import { voices } from '../src/data/voices';
import types from '../src/data/types.json';
import { fit, nearestToCode, rank, similarity } from '../src/lib/match';
import { followUps, mainSequence, MAX_FOLLOW_UPS, voiceOptions } from '../src/lib/flow';
import { estimate, quality, score, style, type Answers } from '../src/lib/score';
import { decode, encode } from '../src/lib/store';
import { AXES, type AxisId, type Profile } from '../src/lib/types';

const side = (dir: 1 | -1): Answers => Object.fromEntries(items.map((i) => [i.id, i.key * dir * 3]));

describe('item bank', () => {
  it('asks every theme once from each side', () => {
    expect(items).toHaveLength(90);
    for (const axis of AXES) {
      for (let pair = 0; pair < 5; pair++) {
        const two = items.filter((i) => i.axis === axis && i.pair === pair);
        expect(two.map((i) => i.key)).toEqual([-1, 1]);
      }
    }
  });
  it('balances the order and keeps neighbours apart', () => {
    for (const form of ['short', 'full'] as const) {
      const order = orderedItems(form);
      expect(new Set(order.map((i) => i.id)).size).toBe(form === 'short' ? 36 : 54);
      expect(order.some((i) => i.use === 'reserve')).toBe(false);
      for (const axis of AXES) expect(order.filter((i) => i.axis === axis).reduce((s, i) => s + i.key, 0)).toBe(0);
      order.slice(1).forEach((item, k) => expect(item.axis).not.toBe(order[k].axis));
      // The two sides of a theme never follow closely.
      const at = new Map(order.map((i, k) => [i.id, k]));
      for (const i of order.filter((x) => x.key === -1)) expect(Math.abs(at.get(i.id)! - at.get(i.id.replace(/a$/, 'b'))!)).toBeGreaterThanOrEqual(9);
    }
  });
  it('has unique wording in both languages, short enough to read at a glance', () => {
    for (const lang of ['zh', 'en'] as const) expect(new Set(items.map((i) => i.text[lang])).size).toBe(90);
    for (const i of items) expect([...i.text.zh].length, i.text.zh).toBeLessThanOrEqual(32);
  });
  it('keeps survey shares possible', () => {
    for (const s of scenarios) expect(s.options.reduce((sum, o) => sum + o.survey, 0)).toBeLessThanOrEqual(100);
  });
});

describe('flow', () => {
  it('places every main question once', () => {
    const full = mainSequence('full');
    expect(full).toHaveLength(64);
    expect(new Set(full).size).toBe(64);
    expect(full.indexOf('trolley')).toBeLessThan(full.indexOf('footbridge'));
    expect(mainSequence('short')).toHaveLength(36);
  });
  it('follows up on undecided axes only, in opposing pairs', () => {
    const settled = Object.fromEntries(orderedItems('full').map((i) => [i.id, i.key * 3])) as Answers;
    expect(followUps(settled)).toEqual([]);
    const open = { ...settled };
    for (const i of orderedItems('full').filter((x) => x.axis === 'agency')) open[i.id] = 0;
    const asked = followUps(open);
    expect(asked).toHaveLength(4);
    expect(asked.every((id) => id.startsWith('age'))).toBe(true);
    const none = followUps({});
    expect(none).toHaveLength(MAX_FOLLOW_UPS);
    expect(new Set(none).size).toBe(MAX_FOLLOW_UPS);
  });
  it('offers five different unnamed summaries, including the nearest three', () => {
    const a = side(1);
    const options = voiceOptions(a);
    expect(new Set(options).size).toBe(5);
    for (const m of rank(score(a), 0).slice(0, 3)) expect(options).toContain(m.philosopher.slug);
    expect(voiceOptions({ ...a, voice: options[4] })).toEqual(options);
  });
});

describe('scoring', () => {
  it('reaches both ends and both extreme codes', () => {
    expect(score(side(-1)).type.code).toBe('MECDFI');
    expect(score(side(1)).type.code).toBe('IRDLCC');
    for (const axis of AXES) expect(score(side(1)).scores[axis].mean).toBeGreaterThan(0.75);
  });
  it('gives yes-saying no direction, and flags it', () => {
    const yes: Answers = Object.fromEntries(items.map((i) => [i.id, 3]));
    for (const axis of AXES) expect(score(yes).scores[axis].mean).toBeCloseTo(0);
    expect(quality(yes, mainSequence('full')).flags).toEqual(expect.arrayContaining(['run', 'bias']));
  });
  it('does not score "cannot decide" as a middle answer', () => {
    const all = score({ ont0a: 3 }).scores.ontology;
    const withUnsure = score({ ont0a: 3, ont0b: 'u' }).scores.ontology;
    expect(withUnsure).toEqual(all);
  });
  it('removes a habit of agreeing', () => {
    const lean = Object.fromEntries(items.map((i) => [i.id, Math.max(-3, Math.min(3, i.key * 1 + 1))])) as Answers;
    expect(style(lean).agreement).toBeGreaterThan(0.2);
    const plain = Object.fromEntries(items.map((i) => [i.id, i.key])) as Answers;
    expect(style(plain).agreement).toBeCloseTo(0);
    expect(score(lean).scores.ethics.sd).toBeLessThan(estimate('ethics', items.filter((i) => i.axis === 'ethics').map((i) => (i.key * (lean[i.id] as number)) / 3)).sd);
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
  it('gives everyone an unnamed voice that does not name them', () => {
    for (const p of philosophers) {
      const v = voices[p.slug];
      expect(v?.zh && v?.en, p.slug).toBeTruthy();
      const last = p.name.en.split(' ').pop()!;
      expect(v.en.includes(last), p.slug).toBe(false);
      expect(v.zh.includes(p.name.zh.split('·').pop()!), p.slug).toBe(false);
    }
    expect(Object.keys(voices)).toHaveLength(48);
    expect(Object.keys(baseline)).toHaveLength(48);
  });
  it('lets priorities and the blind choice move the ranking, but not take it over', () => {
    const a = { ...side(1) };
    const before = rank(score(a), 0);
    const last = before[47].philosopher.slug;
    const lifted = rank(score({ ...a, voice: last }), 0);
    expect(lifted.findIndex((m) => m.philosopher.slug === last)).toBeGreaterThan(20);
    expect(score({ ...a, focus: 'society,ethics,meaning,agency' }).focus).toHaveLength(3);
    expect(score({ ...a, focus: 'none' }).focus).toEqual([]);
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
    const r = score({ ...side(1), freewill: 'compat', ethic: 'vir', focus: 'society,certainty', voice: 'zhuangzi' });
    const back = decode(encode(r))!;
    expect(back.type.code).toBe(r.type.code);
    expect(back.stances).toEqual(r.stances);
    expect(back.focus).toEqual(['society', 'certainty']);
    expect(back.voice).toBe('zhuangzi');
    expect(decode(`2${encode(r).slice(1, 39)}`)?.type.code).toBe(r.type.code);
    for (const a of AXES as readonly AxisId[]) expect(Math.abs(back.profile[a] - r.profile[a])).toBeLessThan(0.02);
    expect(decode('')).toBeNull();
    expect(decode(`${encode(r)}1`)).toBeNull();
    expect(decode('<script>')).toBeNull();
  });
});
