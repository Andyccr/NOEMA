import { axisById } from '../data/axes';
import { familyOf } from '../data/families';
import { itemById, items } from '../data/items';
import { philosopherBySlug } from '../data/philosophers';
import { scenarios, type Scenario } from '../data/scenarios';
import { tensions, type Tension } from '../data/tensions';
import types from '../data/types.json';
import { voices } from '../data/voices';
import { contrasts, fit, rank, type Match } from './match';
import type { Answers, AxisScore, Result } from './score';
import type { AxisId, Lang } from './types';

/** Everything the report says, worked out once and shared by the page, the images and the PDF. */

export const typeText = (code: string, lang: Lang): { name: string; thesis: string } => {
  const [name, thesis] = (types as Record<string, Record<Lang, string[]>>)[code][lang];
  return { name, thesis };
};

export function level(s: AxisScore): 0 | 1 | 2 {
  if (Math.abs(s.mean) < 0.15) return 1;
  return s.mean < 0 ? 0 : 2;
}

export function strength(s: AxisScore, lang: Lang): string {
  const m = Math.abs(s.mean);
  if (m < 0.15) return lang === 'zh' ? '在两者之间' : 'Between the two';
  const pole = axisById[s.axis].poles[s.mean < 0 ? 0 : 1][lang];
  const word = m < 0.35 ? ['略微倾向', 'Leaning toward'] : m < 0.6 ? ['明显倾向', 'Clearly toward'] : ['强烈倾向', 'Strongly toward'];
  return lang === 'zh' ? `${word[0]}${pole}` : `${word[1]} ${pole.toLowerCase()}`;
}

export interface Evidence { agree: boolean; strong: boolean; text: string }

/** The answers that pushed an axis hardest, and one that pulled the other way. */
export function evidence(answers: Answers, s: AxisScore, lang: Lang): { pushed: Evidence[]; pulled: Evidence[] } {
  const rows = items
    .filter((i) => i.axis === s.axis && typeof answers[i.id] === 'number' && answers[i.id] !== 0)
    .map((i) => ({ i, v: answers[i.id] as number }))
    .sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
  const show = ({ i, v }: (typeof rows)[number]): Evidence => ({ agree: v > 0, strong: Math.abs(v) === 3, text: i.text[lang] });
  const side = Math.sign(s.mean) || 1;
  return {
    pushed: rows.filter((r) => Math.sign(r.v * r.i.key) === side).slice(0, 2).map(show),
    pulled: rows.filter((r) => Math.sign(r.v * r.i.key) === -side && Math.abs(r.v) >= 2).slice(0, 1).map(show),
  };
}

export function evidenceText(e: Evidence, lang: Lang): string {
  const inner = e.text.replace(/“/g, '‘').replace(/”/g, '’');
  if (lang === 'zh') return `你${e.strong ? '非常' : ''}${e.agree ? '同意' : '不同意'}“${inner.replace(/。$/, '')}”`;
  return `You ${e.strong ? 'strongly ' : ''}${e.agree ? 'agreed' : 'disagreed'}: “${inner.replace(/\.$/, '')}”`;
}

export interface Story {
  lang: Lang;
  result: Result;
  name: string;
  thesis: string;
  family: { name: string; essay: string; key: string };
  matches: Match[];
  opposite: Match;
  tensions: Tension[];
  answers: Answers | null;
  survey: Scenario[];
  voice: { slug: string; name: string; text: string; place: number } | null;
}

export function tell(result: Result, answers: Answers | null, lang: Lang): Story {
  const matches = rank(result);
  const family = familyOf(result.type.code);
  // Place the blind choice on answers alone, so its own lift cannot confirm it.
  const plain = result.voice ? rank({ ...result, voice: undefined }, 0) : [];
  const chosen = result.voice ? philosopherBySlug.get(result.voice) : undefined;
  return {
    lang,
    result,
    ...typeText(result.type.code, lang),
    family: { name: family.name[lang], essay: family.essay[lang], key: family.key },
    matches,
    opposite: matches[matches.length - 1],
    tensions: tensions.filter((x) => x.when(result.profile, result.stances, answers ?? {})).slice(0, 4),
    answers,
    survey: answers ? scenarios.filter((s) => s.options.some((o) => o.id === answers[s.id])) : [],
    voice: chosen
      ? { slug: chosen.slug, name: chosen.name[lang], text: voices[chosen.slug][lang], place: plain.findIndex((m) => m.philosopher.slug === chosen.slug) + 1 }
      : null,
  };
}

export { contrasts, fit, itemById };
export type { AxisId };
