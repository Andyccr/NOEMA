import type { Story } from '../story';
import type { Lang } from '../types';

/** What the blind choice says. Kept apart from the layout code so the page does not load the exporter. */
export function voiceNote(v: NonNullable<Story['voice']>, lang: Lang): string {
  if (v.place <= 3) {
    return lang === 'zh'
      ? `这段话概括的是${v.name}的立场。你不知道名字，却选中了自己的前三位之一，两种方法指向了同一个人。`
      : `This sums up ${v.name}. You picked one of your own top three without seeing the name, so both routes point to the same person.`;
  }
  return lang === 'zh'
    ? `这段话概括的是${v.name}的立场，按你的回答排在第 ${v.place} 位。它打动了你，但你在具体问题上的选择更接近别人，这个落差值得想一想。`
    : `This sums up ${v.name}, who ranks number ${v.place} on your answers. The words moved you, yet your choices on specific questions lie closer to others. That gap is worth a thought.`;
}
