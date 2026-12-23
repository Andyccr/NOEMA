import type { Answers } from '../lib/score';
import type { L10n, Profile, Stances } from '../lib/types';

export interface Tension {
  id: string;
  when: (p: Profile, s: Stances, a: Answers) => boolean;
  title: L10n;
  text: L10n;
}

const T = 0.2;

/** Combinations that carry a known philosophical cost. None of them is a contradiction. */
export const tensions: Tension[] = [
  {
    id: 'trolley-pair', when: (_p, _s, a) => a.trolley === 'switch' && a.footbridge === 'dont',
    title: { zh: '同样是五比一，你给出了两个答案', en: 'Five against one, and two different answers' },
    text: { zh: '你会扳动道岔，却不会把人推下天桥。这是很常见的组合。困难在于说明差别究竟在哪里：是“造成”与“利用”的不同，还是只是距离让我们不安？', en: 'You would switch the trolley but not push the man. The combination is common. The hard part is saying what the difference is: causing versus using, or merely the discomfort of being close?' },
  },
  {
    id: 'physical-libertarian', when: (p) => p.ontology < -T && p.agency > T,
    title: { zh: '物理的世界，敞开的选择', en: 'A physical world with open choices' },
    text: { zh: '你倾向于物理主义，又认为选择没有被事先决定。那么，这个“开口”在物理世界的什么地方？如果它是随机的，又怎样成为你的选择？', en: 'You lean toward physicalism and also think choice is not settled in advance. Where in the physical world is the opening? And if it is chance, how is it your choice?' },
  },
  {
    id: 'determined-duty', when: (p, s) => p.agency < -T && p.ethics > T && s.freeWill !== 'compatibilist',
    title: { zh: '“应当”是否意味着“能够”', en: 'Does “ought” imply “can”?' },
    text: { zh: '你认为选择由先前的原因决定，同时坚持严格的义务。如果一个人不可能做出别的选择，说他“本应当不这样做”是什么意思？', en: 'You think choices are fixed by prior causes and also hold to strict duties. If someone could not have done otherwise, what does it mean to say they ought to have?' },
  },
  {
    id: 'created-duty', when: (p) => p.meaning > T && p.ethics > T,
    title: { zh: '自己创造的价值，能有多大约束力', en: 'How binding is a value you made?' },
    text: { zh: '你认为价值由人创造，又认为有些事绝对不能做。如果禁令也是人造的，它凭什么约束一个不承认它的人？康德与罗尔斯都试图回答这个问题。', en: 'You think values are made by us and that some acts are absolutely off limits. If the prohibition is made too, why does it bind someone who rejects it? Kant and Rawls both tried to answer this.' },
  },
  {
    id: 'empirical-transcendent', when: (p) => p.epistemology < -T && p.transcendence > T,
    title: { zh: '经验之外的，如何认识', en: 'Knowing what lies beyond experience' },
    text: { zh: '你把经验当作知识的来源，又倾向于承认超越的根据。詹姆士认为宗教体验也是经验；休谟认为由经验推不出那么远。你更接近谁？', en: 'You treat experience as the source of knowledge and also lean toward a transcendent ground. James counted religious experience as experience; Hume thought experience cannot carry us that far. Which is closer to you?' },
  },
  {
    id: 'individual-found', when: (p) => p.society < -T && p.meaning < -T,
    title: { zh: '客观的价值，自由的个人', en: 'Objective values, free individuals' },
    text: { zh: '你认为有些活法确实更好，又反对社会干涉个人的生活。当一个人自由地选择了一种你认为糟糕的生活，别人可以做什么？', en: 'You think some ways of living really are better, and you oppose interference. When someone freely chooses a life you consider bad, what may others do?' },
  },
  {
    id: 'consequence-individual', when: (p) => p.ethics < -T && p.society < -T,
    title: { zh: '总体更好，还是个人不可侵犯', en: 'The greater good, or the inviolable person?' },
    text: { zh: '你用结果评判行为，又把个人看作集体不能越过的界线。密尔认为保护自由从长远看结果最好。如果有一次并非如此，你会放弃哪一边？', en: 'You judge acts by results and also treat the person as a limit on the group. Mill held that protecting liberty has the best results in the long run. If once it did not, which side would you give up?' },
  },
  {
    id: 'determined-transform', when: (p) => p.agency < -T && p.stance > T,
    title: { zh: '一切已定，为何还要改变', en: 'If all is settled, why act?' },
    text: { zh: '你倾向于决定论，又主张改造世界。这未必矛盾：你的行动本身也可以是原因。但它要求你把努力看作因果的一环，而不是对因果的打断。', en: 'You lean toward determinism and also want to change the world. That need not conflict, since your action can itself be a cause. But it asks you to see effort as a link in the chain, not a break in it.' },
  },
  {
    id: 'sceptic-duty', when: (p) => p.certainty < -T && p.ethics > 0.35,
    title: { zh: '怀疑一切，除了道德？', en: 'Doubting everything except morality?' },
    text: { zh: '你对哲学的终极答案存疑，却坚持明确的道德底线。这条底线靠什么站住？一种回答是：有些确信比任何支持它的论证都更牢固。', en: 'You doubt final answers in philosophy but hold firm moral lines. What holds them up? One reply is that some convictions are firmer than any argument for them.' },
  },
  {
    id: 'compat-open', when: (p, s) => s.freeWill === 'compatibilist' && p.agency > 0.35,
    title: { zh: '相容论者的开放未来', en: 'A compatibilist with an open future' },
    text: { zh: '你选择了相容论，但在具体题目中又认为未来真正敞开。相容论不需要“真正敞开”的未来，只需要行为出自你自己的理由。你要的是哪一种自由？', en: 'You chose compatibilism but elsewhere said the future is genuinely open. Compatibilism does not need an open future, only action from your own reasons. Which freedom do you want?' },
  },
];
