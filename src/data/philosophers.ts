import type { AxisId, Ethic, FreeWill, L10n } from '../lib/types';
import { AXES } from '../lib/types';
import { east } from './philosophers-east';
import { west } from './philosophers-west';

type Pair = [zh: string, en: string];

export interface PhilosopherSeed {
  slug: string;
  /** Entry slug in the Stanford Encyclopedia of Philosophy. */
  sep: string;
  name: Pair;
  years: Pair;
  school: Pair;
  line: Pair;
  freeWill?: FreeWill;
  ethic?: Ethic;
  axes: Partial<Record<AxisId, [code: string, zh: string, en: string]>>;
  works: Pair[];
}

export interface Position {
  /** -1 .. 1 */
  value: number;
  /** 1 for a clear textual position, 0.5 for a contested or indirect one. */
  confidence: number;
  evidence: L10n;
}

export interface Philosopher {
  slug: string;
  sepUrl: string;
  name: L10n;
  years: L10n;
  school: L10n;
  line: L10n;
  freeWill?: FreeWill;
  ethic?: Ethic;
  positions: Partial<Record<AxisId, Position>>;
  works: L10n[];
}

const loc = ([zh, en]: Pair): L10n => ({ zh, en });

function build(seed: PhilosopherSeed): Philosopher {
  const positions: Partial<Record<AxisId, Position>> = {};
  for (const axis of AXES) {
    const row = seed.axes[axis];
    if (!row) continue;
    positions[axis] = {
      value: Number(row[0].replace('~', '')) / 2,
      confidence: row[0].endsWith('~') ? 0.5 : 1,
      evidence: { zh: row[1], en: row[2] },
    };
  }
  return {
    slug: seed.slug,
    sepUrl: `https://plato.stanford.edu/entries/${seed.sep}/`,
    name: loc(seed.name),
    years: loc(seed.years),
    school: loc(seed.school),
    line: loc(seed.line),
    freeWill: seed.freeWill,
    ethic: seed.ethic,
    positions,
    works: seed.works.map(loc),
  };
}

export const philosophers: Philosopher[] = [...west, ...east].map(build);
export const philosopherBySlug = new Map(philosophers.map((p) => [p.slug, p]));
