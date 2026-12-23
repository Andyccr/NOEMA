import type { L10n } from '../lib/types';

/** Families follow three letters of the code: reality, meaning, society. */
export interface Family {
  key: string;
  name: L10n;
  essay: L10n;
}

export const families: Family[] = [
  { key: 'MFI', name: { zh: '探问者', en: 'Explorers' }, essay: { zh: '世界是可以探究的物理秩序，而意义仍然有待发现。探问者相信，这种发现要由每个人亲自完成，没有人能代劳。', en: 'The world is a physical order open to inquiry, and meaning is still something to be found. Explorers think each person has to do the finding for themselves.' } },
  { key: 'MFC', name: { zh: '协和者', en: 'Harmonists' }, essay: { zh: '在物理的世界里，有些善并不由投票产生，它们保存在共同的生活中。协和者关心的是怎样把这些善认出来、传下去。', en: 'In a physical world, some goods are not made by vote, and shared life is where they are kept. Harmonists care about recognising them and passing them on.' } },
  { key: 'MCI', name: { zh: '创作者', en: 'Creators' }, essay: { zh: '宇宙没有替谁写好剧本。创作者接受这一点，然后把生活当作自己要负责的作品，分量来自投入本身。', en: 'The universe wrote no script for anyone. Creators accept that and treat life as a work they answer for, with commitment supplying its weight.' } },
  { key: 'MCC', name: { zh: '实践者', en: 'Pragmatists' }, essay: { zh: '意义是人们在物质世界中一起造出来的。实践者看重共同的事业、可检验的进展，以及能让更多人参与的制度。', en: 'Meaning is something people build together in a material world. Pragmatists value common projects, testable progress and institutions more people can join.' } },
  { key: 'IFI', name: { zh: '寻求者', en: 'Seekers' }, essay: { zh: '物理清单没有穷尽真实。寻求者相信有更深的秩序值得寻找，而这条路往往要独自走一段。', en: 'A physical inventory does not exhaust what is real. Seekers think a deeper order is worth looking for, and that part of the way is walked alone.' } },
  { key: 'IFC', name: { zh: '守护者', en: 'Guardians' }, essay: { zh: '有些秩序先于我们而存在，由共同体代代持守。守护者不拒绝改变，但要求改变向那个秩序作出交代。', en: 'Some orders precede us and are kept by communities across generations. Guardians do not refuse change, but they ask change to answer to that order.' } },
  { key: 'ICI', name: { zh: '超越者', en: 'Transcendents' }, essay: { zh: '心灵比物质的脚本更基本，而赋予生活意义的权力在个人手中。超越者在自己的意识里寻找自由的起点。', en: 'Mind is more basic than the material script, and the authority to give life meaning rests with the person. Transcendents look for freedom’s starting point in their own awareness.' } },
  { key: 'ICC', name: { zh: '建筑师', en: 'Architects' }, essay: { zh: '共享的意义世界是人建造的，而建成之物不能还原为运动的物质。建筑师关心的是制度、语言和理想怎样把人连在一起。', en: 'Shared worlds of meaning are built, and what is built cannot be reduced to matter in motion. Architects care how institutions, language and ideals join people.' } },
];

export const familyKey = (code: string): string => code[0] + code[4] + code[5];
export const familyOf = (code: string): Family => families.find((f) => f.key === familyKey(code))!;
