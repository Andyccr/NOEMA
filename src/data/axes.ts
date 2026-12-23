import type { AxisId, L10n } from '../lib/types';

export interface Axis {
  id: AxisId;
  core: boolean;
  letters?: [string, string];
  name: L10n;
  field: L10n;
  poles: [L10n, L10n];
  question: L10n;
  /** Readings for: left, undecided, right. */
  read: [L10n, L10n, L10n];
  caveat: L10n;
}

export const axes: Axis[] = [
  {
    id: 'ontology', core: true, letters: ['M', 'I'],
    name: { zh: '实在', en: 'Reality' }, field: { zh: '本体论', en: 'Ontology' },
    poles: [{ zh: '物理主义', en: 'Physicalism' }, { zh: '观念论', en: 'Idealism' }],
    question: { zh: '世界归根结底由什么构成？', en: 'What is the world, at bottom, made of?' },
    read: [
      { zh: '你倾向于认为，一切存在之物最终都是物理的，或者依赖于物理的东西。心灵不是例外，只是还没被完全解释清楚的一部分。这个立场的压力点是意识：为什么有些物理过程会“有感觉”？', en: 'You lean toward thinking that everything is physical, or depends on what is. Mind is not an exception, only a part not yet fully explained. The pressure point is consciousness: why do some physical processes feel like anything at all?' },
      { zh: '你没有把世界完全交给物理学，也没有把心灵放到物质之前。你可能认为两者都真实，或者认为这个问题问得太粗。', en: 'You neither hand the whole world to physics nor put mind before matter. You may think both are real, or that the question is too blunt.' },
      { zh: '你倾向于认为，物理清单不是全部。心灵、经验或某种理念秩序至少同样基本。这个立场的压力点是因果：如果心灵不是物理的，它怎样与身体互相影响？', en: 'You lean toward thinking a physical inventory leaves something out: mind, experience or an ideal order is at least as basic. The pressure point is causation: if mind is not physical, how do it and the body affect each other?' },
    ],
    caveat: { zh: '这一轴不等于宗教信仰。宗教性的问题由“超越”轴单独测量。', en: 'This is not religious belief. That is measured separately by the Transcendence axis.' },
  },
  {
    id: 'epistemology', core: true, letters: ['E', 'R'],
    name: { zh: '知识', en: 'Knowledge' }, field: { zh: '知识论', en: 'Epistemology' },
    poles: [{ zh: '经验论', en: 'Empiricism' }, { zh: '理性论', en: 'Rationalism' }],
    question: { zh: '观察和推理冲突时，你先信谁？', en: 'When observation and reasoning conflict, which do you trust first?' },
    read: [
      { zh: '你把最后的裁决权交给经验。一个理论再漂亮，也要能被观察推翻才算数。这个立场的压力点是归纳：过去一直如此，凭什么保证将来也如此？', en: 'You give experience the last word. However elegant a theory is, observation must be able to overturn it. The pressure point is induction: why should the past guarantee the future?' },
      { zh: '你让观察和推理互相牵制，不预先指定赢家。康德式的回答在这里很自然：没有经验，思想是空的；没有概念，经验是盲的。', en: 'You let observation and reasoning check each other without naming a winner in advance. Kant’s answer sits naturally here: without content thoughts are empty, without concepts intuitions are blind.' },
      { zh: '你相信理性能抵达观察给不了的真理，数学是最好的例子。这个立场的压力点是：纯粹的思考凭什么恰好与世界吻合？', en: 'You think reason can reach truths observation cannot supply, with mathematics as the best case. The pressure point: why should pure thought happen to fit the world?' },
    ],
    caveat: { zh: '它不测量数学能力，也不测量科学素养。', en: 'It does not measure mathematical ability or scientific literacy.' },
  },
  {
    id: 'ethics', core: true, letters: ['C', 'D'],
    name: { zh: '道德', en: 'Morality' }, field: { zh: '规范伦理学', en: 'Normative ethics' },
    poles: [{ zh: '后果论', en: 'Consequentialism' }, { zh: '义务论', en: 'Deontology' }],
    question: { zh: '好结果能不能为一件错事辩护？', en: 'Can a good outcome justify a wrong act?' },
    read: [
      { zh: '你用结果来衡量行为：谁得到了帮助，谁受到了伤害，总体上是变好还是变坏。这个立场的压力点是权利：如果牺牲一个无辜者能救更多人，你愿意走多远？', en: 'You weigh acts by what they bring about: who is helped, who is harmed, whether things go better overall. The pressure point is rights: how far would you go if sacrificing one innocent saved many?' },
      { zh: '你承认有些界线不该越过，也承认有些结果重到不能不顾。很多人在具体处境中都是这样判断的，难处在于说清楚界线在哪里。', en: 'You accept that some lines should not be crossed and that some outcomes are too grave to ignore. Many people judge this way case by case. The hard part is saying where the line is.' },
      { zh: '你认为有些事无论结果多好都不能做，人不能只被当作手段。这个立场的压力点是灾难：当守住原则的代价极大时，原则还成立吗？', en: 'You think some things may not be done however good the result, and people may not be used merely as means. The pressure point is catastrophe: does the principle hold when the cost of keeping it is immense?' },
    ],
    caveat: { zh: '德性伦理是第三种传统，不是这条线的中点，因此单独记录。', en: 'Virtue ethics is a third tradition, not the midpoint of this line, so it is recorded separately.' },
  },
  {
    id: 'agency', core: true, letters: ['D', 'L'],
    name: { zh: '自由', en: 'Freedom' }, field: { zh: '自由意志', en: 'Free will' },
    poles: [{ zh: '决定论', en: 'Determinism' }, { zh: '自由意志论', en: 'Libertarian free will' }],
    question: { zh: '你当时真的可以做出别的选择吗？', en: 'Could you really have chosen otherwise?' },
    read: [
      { zh: '你认为选择是由过去和自然法则推出来的。这不等于宿命论：原因里也包括你的思考。这个立场的压力点是责任：如果不可能是别的样子，责备还剩下什么？', en: 'You think choices follow from the past and the laws of nature. That is not fatalism, since your deliberation is among the causes. The pressure point is responsibility: if it could not have been otherwise, what is left of blame?' },
      { zh: '你在两边之间犹豫，或者认为自由与因果并不冲突。如果你在立场题里选了相容论，它会单独参与匹配，不会被算成“中间”。', en: 'You hesitate between the two, or think freedom and causation do not conflict. If you chose compatibilism in the stance question, it enters the matching on its own and is not treated as “the middle”.' },
      { zh: '你认为真正的选择会打开新的可能，在你决定之前没有什么已经定下来。这个立场的压力点是随机：没有被任何东西决定的选择，怎样才算是“你的”选择？', en: 'You think a real choice opens new possibilities, and nothing is settled until you settle it. The pressure point is chance: how is a choice determined by nothing still yours?' },
    ],
    caveat: { zh: '这里的“自由意志论”是形而上学立场，与政治上的自由至上主义无关。', en: '“Libertarian” here is a metaphysical position and has nothing to do with political libertarianism.' },
  },
  {
    id: 'meaning', core: true, letters: ['F', 'C'],
    name: { zh: '意义', en: 'Meaning' }, field: { zh: '价值与人生意义', en: 'Value and meaning in life' },
    poles: [{ zh: '发现', en: 'Discovery' }, { zh: '创造', en: 'Creation' }],
    question: { zh: '人生的意义是找到的，还是造出来的？', en: 'Is the meaning of a life found or made?' },
    read: [
      { zh: '你认为有些东西本来就值得追求，人的任务是认出它们。这个立场的压力点是分歧：如果价值客观存在，为什么认真思考的人仍然看法不一？', en: 'You think some things are worth pursuing in themselves, and our task is to recognise them. The pressure point is disagreement: if value is objective, why do thoughtful people still differ?' },
      { zh: '你认为意义一部分来自世界，一部分来自投入。某些事本身值得，但要由你把它变成你的。', en: 'You think meaning comes partly from the world and partly from commitment. Some things are worthwhile in themselves, but it takes you to make them yours.' },
      { zh: '你认为意义来自人的投入和选择，宇宙并没有预先写好。这个立场的压力点是任意：如果意义由我赋予，它能不能也由我随手撤回？', en: 'You think meaning comes from commitment and choice, not from anything the universe wrote in advance. The pressure point is arbitrariness: if I confer meaning, can I withdraw it at will?' },
    ],
    caveat: { zh: '“创造”不等于虚无主义，这一轴也不是心理健康指标。', en: '“Creation” is not nihilism, and this axis is not a measure of mental health.' },
  },
  {
    id: 'society', core: true, letters: ['I', 'C'],
    name: { zh: '共处', en: 'Society' }, field: { zh: '社会与政治哲学', en: 'Social and political philosophy' },
    poles: [{ zh: '个人优先', en: 'Individual priority' }, { zh: '共同体优先', en: 'Communal priority' }],
    question: { zh: '个人与共同体冲突时，谁给谁设限？', en: 'When person and community conflict, which limits the other?' },
    read: [
      { zh: '你把个人看作共同体不能越过的界线。正当的集体要从个人的同意和权利中得到理由。这个立场的压力点是归属：你自己的价值观，有多少是共同体给的？', en: 'You see the person as a limit the group may not cross; a legitimate collective must be justified by consent and rights. The pressure point is belonging: how many of your own values did a community give you?' },
      { zh: '你既要保护个人不被利用，也承认共同生活会带来没有人事先签过字的义务。', en: 'You want people protected from being used, and also accept that shared life brings duties nobody signed up for in advance.' },
      { zh: '你认为人在关系中才成为自己，归属本身就产生义务。这个立场的压力点是异议者：当共同体错了，个人凭什么站出来反对？', en: 'You think people become themselves in relationships, and belonging itself creates duties. The pressure point is the dissenter: when the community is wrong, on what ground does one person object?' },
    ],
    caveat: { zh: '它不推断党派、国籍或投票倾向。', en: 'It does not infer party, nationality or voting behaviour.' },
  },
  {
    id: 'transcendence', core: false,
    name: { zh: '超越', en: 'Transcendence' }, field: { zh: '宗教哲学', en: 'Philosophy of religion' },
    poles: [{ zh: '此世', en: 'This-worldly' }, { zh: '超越', en: 'Transcendent' }],
    question: { zh: '在这个世界之外，还有没有更高的根据？', en: 'Is there a higher ground beyond this world?' },
    read: [
      { zh: '你在此世之内寻找解释和价值，不诉诸神圣或彼岸。', en: 'You look for explanation and value within this world, without appeal to the divine or a beyond.' },
      { zh: '你对超越者保持开放或保留，没有给出明确的肯定或否定。', en: 'You stay open or reserved about anything transcendent, without a clear yes or no.' },
      { zh: '你认为现实指向某种超出它自身的根据，无论称之为神、天、道、梵还是善本身。', en: 'You think reality points to a ground beyond itself, whether it is called God, Heaven, Dao, Brahman or the Good.' },
    ],
    caveat: { zh: '它记录哲学立场，不记录宗教身份。', en: 'It records a philosophical position, not a religious identity.' },
  },
  {
    id: 'stance', core: false,
    name: { zh: '处世', en: 'Stance' }, field: { zh: '人生实践', en: 'Art of living' },
    poles: [{ zh: '安顿', en: 'Acceptance' }, { zh: '改造', en: 'Transformation' }],
    question: { zh: '面对不如意的世界，先改变自己还是先改变世界？', en: 'Facing a flawed world, do you change yourself first or the world?' },
    read: [
      { zh: '你倾向于先调整自己的欲望、判断和注意力，与不能改变的事情和解。', en: 'You tend to adjust your own desires, judgements and attention first, and to make peace with what cannot be changed.' },
      { zh: '你会视情况而定：有些事值得去改，有些事应当接受，关键是分得清。', en: 'You decide by case: some things are worth changing, others should be accepted, and the skill is telling them apart.' },
      { zh: '你认为不合理的现状应当被改变，内心的平静不能代替行动。', en: 'You think an unreasonable state of affairs should be changed, and inner calm is no substitute for action.' },
    ],
    caveat: { zh: '安顿不是消极，改造也不是激进。', en: 'Acceptance is not passivity, and transformation is not extremism.' },
  },
  {
    id: 'certainty', core: false,
    name: { zh: '确信', en: 'Certainty' }, field: { zh: '怀疑论与体系', en: 'Scepticism and system' },
    poles: [{ zh: '存疑', en: 'Suspension' }, { zh: '确证', en: 'System' }],
    question: { zh: '哲学能不能给出确定的答案？', en: 'Can philosophy reach settled answers?' },
    read: [
      { zh: '你对终极答案保持怀疑，更看重持续追问，也警惕自圆其说的体系。', en: 'You doubt final answers, prize continued questioning and distrust systems that explain everything.' },
      { zh: '你相信有些问题能够推进，也承认许多问题会一直开放。', en: 'You think some questions can be advanced and that many will stay open.' },
      { zh: '你相信严格的思考能建立稳固的真理，并愿意为一个完整的世界观辩护。', en: 'You think rigorous thought can establish firm truths, and you are willing to defend a complete picture of the world.' },
    ],
    caveat: { zh: '它描述你对哲学知识的期待，不是自信程度。', en: 'It describes what you expect of philosophical knowledge, not how confident you are.' },
  },
];

export const axisById = Object.fromEntries(axes.map((a) => [a.id, a])) as Record<AxisId, Axis>;
