export type Lang = 'zh' | 'en';
export type L10n = Record<Lang, string>;

export const CORE = ['ontology', 'epistemology', 'ethics', 'agency', 'meaning', 'society'] as const;
export const FACETS = ['transcendence', 'stance', 'certainty'] as const;
export const AXES = [...CORE, ...FACETS] as const;
export type AxisId = (typeof AXES)[number];

/** Signed position on an axis: -1 is the full left pole, +1 the full right pole. */
export type Profile = Record<AxisId, number>;

export type FreeWill = 'determinist' | 'libertarian' | 'compatibilist';
export type Ethic = 'consequentialist' | 'deontologist' | 'virtue';
export interface Stances {
  freeWill?: FreeWill;
  ethic?: Ethic;
}
