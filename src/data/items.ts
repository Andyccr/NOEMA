import type { AxisId, L10n } from '../lib/types';

export interface Item {
  id: string;
  axis: AxisId;
  /** +1: agreement points to the right pole. -1: agreement points to the left pole. */
  key: 1 | -1;
  /** Included in the short form. */
  short: boolean;
  text: L10n;
}

type Row = [key: 1 | -1, zh: string, en: string];

/** Six statements per axis, three keyed each way. The first four form the short form. */
const bank: Record<AxisId, Row[]> = {
  ontology: [
    [-1, '思想和感受归根结底都是大脑中的物理过程。', 'Thoughts and feelings are, in the end, physical processes in the brain.'],
    [1, '即使知道了大脑的全部物理细节，仍然会漏掉“体验起来是什么样”。', 'Even knowing every physical detail of a brain would leave out what the experience is like.'],
    [-1, '如果没有任何心灵存在，宇宙仍会照现在的样子存在。', 'If no minds existed at all, the universe would still be just as it is.'],
    [1, '心灵或意识是实在的基本成分，不是物质偶然的副产品。', 'Mind or consciousness is a basic ingredient of reality, not an accidental by-product of matter.'],
    [-1, '只要造出与人脑功能完全相同的机器，它就会有真正的感受。', 'A machine that worked exactly like a human brain would have real feelings.'],
    [1, '我们称为“物质世界”的东西，离开了经验它的心灵就无从谈起。', 'What we call the material world makes no sense apart from minds that experience it.'],
  ],
  epistemology: [
    [-1, '一个主张如果原则上无法用经验检验，就很难算是关于世界的知识。', 'A claim that could never be tested by experience hardly counts as knowledge about the world.'],
    [1, '有些关于实在的重要真理，单靠严密思考就能得知。', 'Some important truths about reality can be known by careful thought alone.'],
    [-1, '论证再漂亮，只要与反复的观察不符，该修改的就是论证。', 'However elegant an argument is, if it clashes with repeated observation, the argument must change.'],
    [1, '感官常常误导我们，理性才是更可靠的向导。', 'The senses often mislead us; reason is the more reliable guide.'],
    [-1, '人心中没有天生的知识，一切观念最终都来自经验。', 'Nobody is born with knowledge; every idea comes in the end from experience.'],
    [1, '人天生就具备某些理解世界的基本观念，不需要从经验中学来。', 'We are born with certain basic ideas for understanding the world and need not learn them from experience.'],
  ],
  ethics: [
    [-1, '判断一个行为对不对，最重要的是看它给所有受影响者带来的结果。', 'What matters most in judging an act is its results for everyone affected.'],
    [1, '有些事情就是不能做，哪怕做了会让总体结果更好。', 'Some things must not be done, even if doing them would make things better overall.'],
    [-1, '如果说谎能避免严重的伤害，那么说谎就是正确的。', 'If a lie prevents serious harm, then lying is the right thing to do.'],
    [1, '侵犯一个无辜者的权利，不能用多数人得到的好处来辩护。', 'Violating one innocent person’s rights cannot be justified by benefits to the many.'],
    [-1, '一条道德规则如果总是带来更坏的结果，就应该放弃它。', 'A moral rule that keeps producing worse results should be given up.'],
    [1, '出于正确的动机去做，比事情最后的结果更能决定行为的道德价值。', 'Acting from the right motive matters more to an act’s moral worth than how things turn out.'],
  ],
  agency: [
    [-1, '如果时光倒流到完全相同的情形，我一定会做出同样的选择。', 'If time were rewound to exactly the same situation, I would certainly make the same choice.'],
    [1, '在做出决定之前，几种未来对我来说是真正敞开的。', 'Before I decide, several futures are genuinely open to me.'],
    [-1, '人的每个决定，都由此前的原因完全决定。', 'Every human decision is completely determined by earlier causes.'],
    [1, '人能够开启一条新的因果链，而不只是延续已有的原因。', 'People can start a new chain of causes, not merely continue an existing one.'],
    [-1, '“我本来可以不这样做”只是一种感觉，并不是事实。', '“I could have done otherwise” is only a feeling, not a fact.'],
    [1, '无论出身和处境怎样，人最终仍能自由决定自己成为什么样的人。', 'Whatever their origins and circumstances, people are finally free to decide who they become.'],
  ],
  meaning: [
    [-1, '有些东西本身就值得追求，不管有没有人在乎它们。', 'Some things are worth pursuing in themselves, whether or not anyone cares about them.'],
    [1, '宇宙没有替我们准备好意义，意义要由人自己赋予。', 'The universe has no meaning prepared for us; people must give it.'],
    [-1, '人有某种本性，活得好就是把这种本性实现出来。', 'Human beings have a nature, and living well means fulfilling it.'],
    [1, '没有什么“正确的活法”，只有你愿意为之负责的活法。', 'There is no correct way to live, only a way you are willing to answer for.'],
    [-1, '一个人可能真心满意自己的生活，却仍然错过了真正重要的东西。', 'A person could be sincerely content with their life and still have missed what truly matters.'],
    [1, '价值是人类的创造，不是世界本来就有的特征。', 'Values are human creations, not features the world already had.'],
  ],
  society: [
    [-1, '只要不伤害别人，社会就无权干涉一个人怎样生活。', 'As long as no one else is harmed, society has no right to interfere with how a person lives.'],
    [1, '人对自己所属的共同体负有义务，哪怕从未明确同意过。', 'People owe duties to the communities they belong to, even without ever having agreed.'],
    [-1, '一个群体再重要，也不能要求某个成员为它牺牲自己的人生。', 'No group, however important, may demand that a member sacrifice their life’s course for it.'],
    [1, '脱离了家庭、传统和关系，“自我”只是一个空洞的抽象。', 'Apart from family, tradition and relationships, the “self” is an empty abstraction.'],
    [-1, '国家和集体的价值，最终只能来自它们对个人的好处。', 'The value of states and groups can come only from the good they do for individuals.'],
    [1, '好的社会应当培养共同的善，而不只是保护各人的选择。', 'A good society should cultivate a common good, not merely protect each person’s choices.'],
  ],
  transcendence: [
    [-1, '解释世界不需要诉诸任何神圣的或超自然的东西。', 'Explaining the world requires no appeal to anything divine or supernatural.'],
    [1, '在可见的世界之外，存在着某种更高的实在或根据。', 'Beyond the visible world there is some higher reality or ground.'],
    [-1, '死亡就是一个人的终结，没有什么会继续下去。', 'Death is the end of a person; nothing carries on.'],
    [1, '人最深的追求，只有在与某种超越自身的存在相连时才能得到满足。', 'Our deepest longing is satisfied only in connection with something beyond ourselves.'],
    [-1, '道德完全可以建立在人的生活上，不需要神或天作为根据。', 'Morality can rest entirely on human life, with no need of God or Heaven as its ground.'],
    [1, '世界的秩序让我觉得，它背后有某种目的或智慧。', 'The order of the world suggests to me some purpose or intelligence behind it.'],
  ],
  stance: [
    [-1, '与其改变外部世界，不如先改变自己看待它的方式。', 'Rather than change the outside world, it is better first to change how one sees it.'],
    [1, '面对不公正的制度，寻求内心平静是一种逃避。', 'In the face of unjust institutions, seeking inner peace is an evasion.'],
    [-1, '许多痛苦来自想要控制本来就无法控制的事情。', 'Much suffering comes from wanting to control what cannot be controlled.'],
    [1, '思考的价值，最终要看它能不能改变现实。', 'The value of thinking lies finally in whether it can change reality.'],
    [-1, '顺应事物自然的进程，往往比强行干预更有智慧。', 'Going along with the natural course of things is often wiser than forcing it.'],
    [1, '人应当不断突破现状，而不是学会满足。', 'People should keep pushing past the way things are, not learn to be satisfied.'],
  ],
  certainty: [
    [-1, '在最根本的问题上，承认“我不知道”常常是最诚实的答案。', 'On the most fundamental questions, “I do not know” is often the most honest answer.'],
    [1, '只要方法足够严格，哲学问题是可以得到确定答案的。', 'With a rigorous enough method, philosophical questions can receive definite answers.'],
    [-1, '对于任何有力的论证，通常都能找到同样有力的反面论证。', 'For almost any strong argument, an equally strong one can be found on the other side.'],
    [1, '存在一套能把世界、知识和道德统一起来的真理。', 'There is a body of truth that unites the world, knowledge and morality.'],
    [-1, '试图解释一切的思想体系，多半掩盖了它解释不了的东西。', 'Systems of thought that try to explain everything mostly hide what they cannot explain.'],
    [1, '有些哲学真理，我确信任何理性的人想清楚后都会同意。', 'There are philosophical truths I am sure any rational person would accept on reflection.'],
  ],
};

export const items: Item[] = (Object.entries(bank) as [AxisId, Row[]][]).flatMap(([axis, rows]) =>
  rows.map(([key, zh, en], i) => ({ id: `${axis.slice(0, 3)}${i + 1}`, axis, key, short: i < 4, text: { zh, en } })),
);

export const itemById = new Map(items.map((i) => [i.id, i]));

/**
 * Fixed presentation order: one item from each axis per block, so adjacent
 * items never share an axis. The rotation keeps blocks from repeating a pattern.
 */
export function orderedItems(form: 'short' | 'full'): Item[] {
  const axes = Object.keys(bank) as AxisId[];
  const rounds = form === 'short' ? 4 : 6;
  const out: Item[] = [];
  for (let r = 0; r < rounds; r++) {
    for (let a = 0; a < axes.length; a++) {
      const index = (a * 2 + r) % axes.length;
      const axis = axes[index];
      const rank = (r + index) % rounds;
      out.push(itemById.get(`${axis.slice(0, 3)}${rank + 1}`)!);
    }
  }
  return out;
}
