import { itemById, orderedItems, reserveFor, type Item } from '../data/items';
import { rank } from './match';
import { score, type Answers, type Form } from './score';
import { AXES, CORE, type AxisId } from './types';

/** Philosophical questions are spread between blocks of statements. The two trolley cases keep their order. */
const BETWEEN = [['trolley'], ['knowledge', 'mind'], ['machine'], ['footbridge', 'freewill'], ['meaning', 'teleport'], ['ethic', 'god']];
export const MAX_FOLLOW_UPS = 8;

export function mainSequence(form: Form): string[] {
  const list = orderedItems(form).map((i) => i.id);
  if (form === 'short') return list;
  return BETWEEN.flatMap((group, block) => [...list.slice(block * 9, block * 9 + 9), ...group]);
}

/**
 * Follow-ups go to the axes whose side is least certain, code axes first.
 * They come in opposing pairs, so they cannot lean an axis by wording alone.
 */
export function followUps(answers: Answers): string[] {
  const { scores } = score(answers);
  const doubt = (a: AxisId) => 1 - Math.abs(scores[a].pRight - 0.5) * 2;
  const open = AXES
    .filter((a) => Math.max(scores[a].pRight, 1 - scores[a].pRight) < 0.85)
    .sort((a, b) => doubt(b) * ((CORE as readonly string[]).includes(b) ? 1 : 0.6) - doubt(a) * ((CORE as readonly string[]).includes(a) ? 1 : 0.6));
  const picked: Item[][] = [];
  for (const round of [0, 1]) {
    for (const axis of open) {
      if (picked.length * 2 >= MAX_FOLLOW_UPS) break;
      picked.push(reserveFor(axis).slice(round * 2, round * 2 + 2));
    }
  }
  // Ask one side of every pair first, then the other, so opposites are not back to back.
  return [...picked.map(([a, b], i) => (i % 2 ? b : a)), ...picked.map(([a, b], i) => (i % 2 ? a : b))].map((i) => i.id);
}

/** Five unnamed summaries: the three nearest thinkers and two further away, in a fixed but unrevealing order. */
export function voiceOptions(answers: Answers): string[] {
  const { voice: _ignored, ...rest } = answers;
  const order = rank(score(rest), 0).map((m) => m.philosopher.slug);
  const hash = (s: string) => [...s].reduce((h, c) => (h * 33 + c.charCodeAt(0)) % 9973, 17);
  return [0, 1, 2, 13, 29].map((i) => order[i]).sort((a, b) => hash(a) - hash(b));
}

export const isItem = (id: string): boolean => itemById.has(id);
