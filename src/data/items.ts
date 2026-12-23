import type { AxisId, L10n } from '../lib/types';

/**
 * Item bank. Each axis has three themes, and each theme is asked once from
 * either side. The two reserve pairs are only asked as follow-ups, when an
 * axis is still undecided after the main questions.
 *
 * Writing rules: one idea per item, everyday words, no double negatives, and
 * an opposing item states a rival view, never the bare negation of the other.
 */
export interface Item {
  id: string;
  axis: AxisId;
  /** +1: agreement points to the right pole. -1: agreement points to the left pole. */
  key: 1 | -1;
  /** Items that share a pair number ask about the same theme from opposite sides. */
  pair: number;
  use: 'short' | 'full' | 'reserve';
  theme: L10n;
  text: L10n;
}

type Pair = [theme: [string, string], left: [string, string], right: [string, string]];

const bank: Record<AxisId, Pair[]> = {
  ontology: [
    [['感受', 'Feeling'],
      ['爱、疼痛和回忆，说到底都是大脑里的物理活动。', 'Love, pain and memory are, in the end, physical activity in the brain.'],
      ['就算测出大脑里发生的一切，也仍然说不清疼是什么感觉。', 'You could measure everything in a brain and still not say what pain feels like.']],
    [['世界的样子', 'How the world is'],
      ['粒子和力构成的那个世界，就是世界本来的样子。', 'The world of particles and forces is the world as it really is.'],
      ['世界呈现为什么样子，离不开正在经验它的心灵。', 'How the world appears cannot be separated from the minds experiencing it.']],
    [['意识的地位', 'The place of mind'],
      ['没有身体，就不可能有任何意识。', 'Without a body there could be no consciousness at all.'],
      ['意识和物质一样基本，不是物质碰巧产生的。', 'Consciousness is as basic as matter, not something matter happened to produce.']],
    [['机器', 'Machines'],
      ['一台机器如果和人脑运作得完全一样，就会真的感到高兴和难过。', 'A machine that worked exactly like a human brain would really feel joy and sorrow.'],
      ['机器表现得再像人，也不会因此有内心感受。', 'However human a machine seems, that would not give it an inner life.']],
    [['看不见的东西', 'Things unseen'],
      ['只有占据空间、能起作用的东西，才算真正存在。', 'Only what takes up space and has effects truly exists.'],
      ['数字和真理是真实存在的，尽管它们不是物质。', 'Numbers and truths really exist, though they are not material.']],
  ],
  epistemology: [
    [['知识的来源', 'Source of knowledge'],
      ['关于世界的知识，最终都要靠观察和尝试得到。', 'Knowledge of the world comes, in the end, from observing and trying things out.'],
      ['有些关于世界的道理，不用观察，想清楚就能知道。', 'Some truths about the world can be known without observation, just by thinking them through.']],
    [['出现冲突时', 'When they clash'],
      ['推理再严密，只要和反复的观察对不上，我就会放弃它。', 'However tight the reasoning, I would drop it if repeated observation went against it.'],
      ['观察结果如果违背清楚的道理，我会先怀疑观察出了错。', 'If an observation goes against clear reasoning, I first suspect the observation.']],
    [['天生的观念', 'Inborn ideas'],
      ['人刚出生时，头脑里没有任何现成的知识。', 'At birth the mind holds no ready-made knowledge.'],
      ['人天生就带着一些理解世界的观念，比如因果和数量。', 'We are born with some ideas for understanding the world, such as cause and number.']],
    [['理解一件事', 'Understanding'],
      ['想了解一件事，亲身经历比读透理论更有用。', 'To understand something, living through it helps more than mastering the theory.'],
      ['见得再多，没有理论也谈不上真正理解。', 'However much you have seen, without theory you do not truly understand.']],
    [['可靠的标准', 'The standard'],
      ['没有办法用事实检验的说法，算不上知识。', 'A claim that facts could never test is not knowledge.'],
      ['像数学那样推出来的知识，比从经验得来的更可靠。', 'Knowledge worked out as in mathematics is more reliable than knowledge from experience.']],
  ],
  ethics: [
    [['对错的标准', 'What makes it right'],
      ['一件事做得对不对，关键看它给大家带来什么结果。', 'Whether an act is right depends mainly on what it brings about for everyone.'],
      ['有些事就是不能做，哪怕做了结果会更好。', 'Some things must not be done, even when doing them would turn out better.']],
    [['少数与多数', 'The few and the many'],
      ['如果只有牺牲一个人才能救下很多人，这样的牺牲可以接受。', 'If sacrificing one person is the only way to save many, the sacrifice is acceptable.'],
      ['不能为了多数人的好处，去侵犯一个无辜者的权利。', 'An innocent person’s rights may not be violated for the benefit of the majority.']],
    [['诚实与承诺', 'Honesty and promises'],
      ['为了不让别人受到严重伤害，说谎是对的。', 'Lying is right when it keeps someone from serious harm.'],
      ['答应了就该做到，即使反悔对大家都更好。', 'A promise should be kept, even if breaking it would be better for everyone.']],
    [['动手与旁观', 'Doing and allowing'],
      ['能轻松救一个人却不救，和害了他差不多一样错。', 'Failing to save someone when it would be easy is about as wrong as harming them.'],
      ['亲手伤害一个人，比没有去救一个人要错得多。', 'Harming a person yourself is far worse than failing to save one.']],
    [['动机', 'Motive'],
      ['出于私心做了好事，好事的价值并不会减少。', 'A good deed done for selfish reasons is worth no less.'],
      ['做一件事的理由，比它最后的效果更能说明它是否道德。', 'The reason behind an act says more about its morality than its effects do.']],
  ],
  agency: [
    [['另一种可能', 'Alternatives'],
      ['如果时间倒流，一切条件都不变，我一定会做出同样的选择。', 'If time ran back with everything the same, I would certainly make the same choice.'],
      ['在我做决定之前，不同的未来对我真正敞开着。', 'Before I decide, different futures are genuinely open to me.']],
    [['决定的来由', 'Where choices come from'],
      ['人的每个决定，都早已被此前发生的事情决定好了。', 'Every human decision was already settled by what came before.'],
      ['人可以凭自己开一个头，而不只是被过去推着走。', 'People can start something new themselves, not merely be pushed along by the past.']],
    [['出身与处境', 'Background'],
      ['看清一个人的基因和经历，就会发现他其实没有别的选择。', 'Know a person’s genes and history fully, and you see they had no other choice.'],
      ['大脑和环境会影响我的决定，但不会替我决定。', 'My brain and surroundings influence my decisions but do not make them for me.']],
    [['自由的感觉', 'The feeling of freedom'],
      ['我们觉得自己在自由选择，只是因为不知道真正的原因。', 'We feel free only because we do not know the real causes.'],
      ['我能感到选择由我做出，这种感觉没有骗我。', 'I can feel that the choice is mine, and that feeling does not deceive me.']],
    [['预测', 'Prediction'],
      ['只要掌握足够的信息，就能准确算出我明天的每个选择。', 'With enough information, every choice I make tomorrow could be worked out exactly.'],
      ['就算掌握今天的全部信息，也不可能算准我明天的选择。', 'Even with all of today’s information, no one could work out my choices tomorrow.']],
  ],
  meaning: [
    [['价值的来源', 'Source of value'],
      ['有些东西就是值得珍惜，哪怕没有一个人在乎它。', 'Some things are worth cherishing even if not one person cares about them.'],
      ['事物本身没有价值，是人的在乎让它们有了价值。', 'Things have no value in themselves; people’s caring gives it to them.']],
    [['好的生活', 'A good life'],
      ['一个人可能很满意自己的生活，却错过了真正重要的东西。', 'A person can be quite content with life and still have missed what really matters.'],
      ['只要一个人真心觉得自己的生活有意义，它就是有意义的。', 'If a person sincerely finds their life meaningful, then it is.']],
    [['人的本性', 'Human nature'],
      ['人有共同的本性，活得好就是把它充分实现出来。', 'Humans share a nature, and living well means bringing it to fulfilment.'],
      ['没有哪种活法天生就是对的，只有自己选定并承担的活法。', 'No way of living is right by nature, only ways we choose and answer for.']],
    [['寻找答案', 'Looking for answers'],
      ['人生的意义要去寻找，不是自己说了算。', 'The meaning of life has to be sought; it is not ours to declare.'],
      ['宇宙没有替人生准备答案，答案要自己写。', 'The universe has prepared no answer for our lives; we write it ourselves.']],
    [['善与恶', 'Good and evil'],
      ['残忍是错的，这不取决于任何人怎么想。', 'Cruelty is wrong, and that does not depend on what anyone thinks.'],
      ['善与恶的标准，是人类自己定下来的。', 'The standards of good and evil are ones humans set themselves.']],
  ],
  society: [
    [['个人的边界', 'Personal limits'],
      ['只要没有伤害别人，一个人怎么生活，社会都无权干涉。', 'As long as nobody else is hurt, society has no right to interfere in how a person lives.'],
      ['为了共同的利益，社会可以限制个人的一些选择。', 'For the common good, society may restrict some personal choices.']],
    [['没有选过的义务', 'Unchosen duties'],
      ['没有经过我同意的义务，对我没有约束力。', 'A duty I never agreed to does not bind me.'],
      ['人对家庭和家乡负有义务，哪怕这些从来不是自己选的。', 'We have duties to family and home, though we never chose them.']],
    [['我是谁', 'Who I am'],
      ['去掉所有的身份和关系，我仍然是完整的我。', 'Take away every role and relationship, and I would still be wholly me.'],
      ['离开了我的关系和传统，就谈不上“真正的我”。', 'Apart from my relationships and traditions there is no “real me”.']],
    [['让步', 'Giving way'],
      ['集体再重要，也不能要求一个人放弃自己的人生计划。', 'No group is important enough to demand that someone give up their plans for life.'],
      ['大家都需要的时候，个人应当让出自己的一部分计划。', 'When everyone needs it, a person should give up part of their own plans.']],
    [['好的社会', 'A good society'],
      ['社会应当让每个人各过各的，不必提倡某种共同的价值。', 'Society should let people live their own ways without promoting shared values.'],
      ['好的社会需要共同认可的价值，互不打扰是不够的。', 'A good society needs shared values; leaving each other alone is not enough.']],
  ],
  transcendence: [
    [['解释世界', 'Explaining the world'],
      ['世界上的一切都能用自然原因解释，不需要神或别的力量。', 'Everything in the world has a natural explanation, with no need of gods or other powers.'],
      ['世界如此有秩序，我觉得它背后有某种目的或智慧。', 'The world is so ordered that I sense some purpose or intelligence behind it.']],
    [['死亡', 'Death'],
      ['人死了，就什么都不剩了。', 'When a person dies, nothing of them remains.'],
      ['人身上有某种东西，不会随着死亡消失。', 'There is something in a person that does not vanish at death.']],
    [['寄托', 'Longing'],
      ['过好这一生就够了，不需要寄托于更高的存在。', 'Living this life well is enough, with no need to rest it on anything higher.'],
      ['人最深的渴望，只有连接到超越人间的存在才能安放。', 'Our deepest longing finds rest only in something beyond the human world.']],
    [['道德的根据', 'Ground of morals'],
      ['人与人之间的理由，已经足够支撑道德。', 'The reasons we can give one another are enough to support morality.'],
      ['如果没有神或天这样的根据，道德就站不稳。', 'Without a ground such as God or Heaven, morality would not stand firm.']],
    [['震撼的时刻', 'Moments of awe'],
      ['所谓神圣的体验，只是大脑产生的感受。', 'So-called sacred experiences are only feelings produced by the brain.'],
      ['在某些时刻，人能触到超出这个世界的东西。', 'At certain moments people touch something beyond this world.']],
  ],
  stance: [
    [['事情不如意时', 'When things go wrong'],
      ['事情不如意时，我更愿意先调整自己的想法。', 'When things go badly, I would rather adjust my own thinking first.'],
      ['面对不公平的制度，只求内心平静是一种逃避。', 'Seeking only inner calm in the face of an unfair system is a way of running from it.']],
    [['欲望', 'Desire'],
      ['想要的越少，人就越自由。', 'The less you want, the freer you are.'],
      ['人应当不断追求更多，知足会让人停下来。', 'People should keep reaching for more; contentment brings them to a halt.']],
    [['行动', 'Action'],
      ['顺着事情自然的走向，往往比强行干预更好。', 'Following the natural course of things is often better than forcing them.'],
      ['思想的价值，要看它最后改变了什么。', 'The value of an idea lies in what it finally changes.']],
    [['控制', 'Control'],
      ['很多痛苦，来自想控制本来就控制不了的事。', 'Much suffering comes from trying to control what cannot be controlled.'],
      ['“这就是现实”，往往只是不想改变它的借口。', '“That’s just how it is” is usually an excuse for not changing it.']],
    [['修养与改造', 'Self and world'],
      ['先把自己修养好，比急着改造社会更重要。', 'Working on yourself matters more than hurrying to reform society.'],
      ['一个人修养再好，不去改变周围的不公也是不够的。', 'However fine your character, it is not enough if you leave injustice around you alone.']],
  ],
  certainty: [
    [['根本问题', 'Ultimate questions'],
      ['关于人生的根本问题，最诚实的回答往往是“我不知道”。', 'On life’s deepest questions, the most honest answer is often “I don’t know”.'],
      ['只要方法够严格，哲学问题也能得到确定的答案。', 'With a strict enough method, even philosophical questions can get definite answers.']],
    [['争论', 'Argument'],
      ['几乎每个有力的观点，都能找到同样有力的反对意见。', 'For almost every strong view there is an equally strong objection.'],
      ['有些哲学道理，任何人认真想清楚后都会同意。', 'Some philosophical truths would win over anyone who thought them through.']],
    [['统一的解释', 'One explanation'],
      ['想用一套理论解释一切，多半会忽略重要的东西。', 'Trying to explain everything with one theory usually leaves out something important.'],
      ['世界、知识和道德，最终可以用同一套道理来说明。', 'The world, knowledge and morality can finally be explained by one set of principles.']],
    [['带着疑问', 'Living with doubt'],
      ['我宁可带着疑问生活，也不急着接受一个完整的答案。', 'I would rather live with open questions than hurry into a complete answer.'],
      ['没有一套完整的世界观，人的思考就缺少根基。', 'Without a complete worldview, a person’s thinking lacks a foundation.']],
    [['哲学的任务', 'What philosophy is for'],
      ['在哲学里，提出好问题比得出结论更有价值。', 'In philosophy, asking a good question is worth more than reaching a conclusion.'],
      ['哲学如果得不出结论，就没有完成它的任务。', 'If philosophy reaches no conclusions, it has not done its job.']],
  ],
};

const loc = ([zh, en]: [string, string]): L10n => ({ zh, en });

export const items: Item[] = (Object.entries(bank) as [AxisId, Pair[]][]).flatMap(([axis, pairs]) =>
  pairs.flatMap(([theme, left, right], pair) => {
    const use = pair < 2 ? 'short' : pair < 3 ? 'full' : 'reserve';
    const base = { axis, pair, use, theme: loc(theme) } as const;
    return [
      { ...base, id: `${axis.slice(0, 3)}${pair}a`, key: -1 as const, text: loc(left) },
      { ...base, id: `${axis.slice(0, 3)}${pair}b`, key: 1 as const, text: loc(right) },
    ];
  }),
);

export const itemById = new Map(items.map((i) => [i.id, i]));
export const AXIS_ORDER = Object.keys(bank) as AxisId[];

/**
 * Main questions in a fixed order: every block of nine holds one item per axis,
 * and the two sides of a pair are always at least two blocks apart.
 */
export function orderedItems(form: 'short' | 'full'): Item[] {
  const pairs = form === 'short' ? 2 : 3;
  const n = AXIS_ORDER.length;
  const out: Item[] = [];
  for (let block = 0; block < pairs * 2; block++) {
    for (let slot = 0; slot < n; slot++) {
      const index = (slot * 2 + block) % n;
      const pair = (block + index) % pairs;
      const second = block >= pairs;
      const side = (index % 2 === 0) === second ? 'b' : 'a';
      out.push(itemById.get(`${AXIS_ORDER[index].slice(0, 3)}${pair}${side}`)!);
    }
  }
  return out;
}

export const reserveFor = (axis: AxisId): Item[] => items.filter((i) => i.axis === axis && i.use === 'reserve');
