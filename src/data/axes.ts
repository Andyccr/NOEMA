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
  /** A question to think on, for the same three outcomes. */
  probe: [L10n, L10n, L10n];
  caveat: L10n;
}

export const axes: Axis[] = [
  {
    id: 'ontology', core: true, letters: ['M', 'I'],
    name: { zh: '实在', en: 'Reality' }, field: { zh: '本体论', en: 'Ontology' },
    poles: [{ zh: '物理主义', en: 'Physicalism' }, { zh: '观念论', en: 'Idealism' }],
    question: { zh: '世界归根结底由什么构成？', en: 'What is the world, at bottom, made of?' },
    read: [
      { zh: '你倾向于把世界看成一个整体：山川、身体和念头都由同样的东西构成。谈到爱或悲伤，你不觉得“那是大脑活动”会让它们变得廉价。', en: 'You tend to see the world as one piece: mountains, bodies and thoughts are made of the same stuff. Calling love or grief brain activity does not make them cheap to you.' },
      { zh: '你不愿意在物质和心灵之间二选一。你可能认为两者都真实，也可能觉得“谁更基本”这个问法本身就有问题。', en: 'You would rather not choose between matter and mind. You may think both are real, or that asking which is more basic is itself the mistake.' },
      { zh: '你觉得，把世界拆成粒子以后，最重要的部分反而不见了。体验、意义或某种理念秩序，在你看来和物质一样真实，甚至更基本。', en: 'Take the world apart into particles and, you feel, the most important part goes missing. Experience, meaning or an ideal order is as real to you as matter, perhaps more basic.' },
    ],
    probe: [
      { zh: '如果一切都是物理过程，为什么有些过程会伴随着感受，而另一些没有？', en: 'If everything is a physical process, why do some processes come with feelings and others not?' },
      { zh: '身体和心灵如果都真实，它们是两样东西，还是同一样东西的两面？', en: 'If body and mind are both real, are they two things or two sides of one?' },
      { zh: '如果心灵不是物理的，一杯咖啡为什么能改变你的心情？', en: 'If mind is not physical, how can a cup of coffee change your mood?' },
    ],
    caveat: { zh: '这一轴不等于宗教信仰。宗教性的问题由“超越”轴单独测量。', en: 'This is not religious belief. That is measured separately by the Transcendence axis.' },
  },
  {
    id: 'epistemology', core: true, letters: ['E', 'R'],
    name: { zh: '知识', en: 'Knowledge' }, field: { zh: '知识论', en: 'Epistemology' },
    poles: [{ zh: '经验论', en: 'Empiricism' }, { zh: '理性论', en: 'Rationalism' }],
    question: { zh: '观察和推理冲突时，你先信谁？', en: 'When observation and reasoning conflict, which do you trust first?' },
    read: [
      { zh: '你更相信看得见、试得出的东西。别人讲得再漂亮，你也会问一句：实际情况是这样吗？', en: 'You trust what can be seen and tried. However well someone puts it, you still ask whether that is how things actually are.' },
      { zh: '你让事实和道理互相校正。观察太零碎时，你会找原则；原则太空洞时，你会回到事实。', en: 'You let facts and reasons correct each other. When observations are scattered you look for a principle, and when a principle rings hollow you go back to the facts.' },
      { zh: '你相信有些道理不必等经验来批准。把问题想透，在你看来是一种真正的发现，而不只是整理已知的东西。', en: 'You think some truths need no permission from experience. To think a question through is, for you, a real discovery and not just tidying up what is known.' },
    ],
    probe: [
      { zh: '过去一直如此的事，凭什么保证明天还会如此？', en: 'Why should what has always happened guarantee what happens tomorrow?' },
      { zh: '事实和道理真的冲突时，你心里最后听谁的？', en: 'When facts and reasons truly clash, which do you finally listen to?' },
      { zh: '你坐在房间里想出来的道理，为什么恰好适用于房间外面的世界？', en: 'Why should what you work out in your room happen to fit the world outside it?' },
    ],
    caveat: { zh: '它不测量数学能力，也不测量科学素养。', en: 'It does not measure mathematical ability or scientific literacy.' },
  },
  {
    id: 'ethics', core: true, letters: ['C', 'D'],
    name: { zh: '道德', en: 'Morality' }, field: { zh: '规范伦理学', en: 'Normative ethics' },
    poles: [{ zh: '后果论', en: 'Consequentialism' }, { zh: '义务论', en: 'Deontology' }],
    question: { zh: '好结果能不能为一件错事辩护？', en: 'Can a good outcome justify a wrong act?' },
    read: [
      { zh: '你判断对错时，首先看谁得到帮助、谁受到伤害。规矩对你来说是工具，如果它只会让事情变糟，就该修改。', en: 'In judging right and wrong you look first at who is helped and who is hurt. Rules are tools to you, and one that only makes things worse should be changed.' },
      { zh: '你心里有几条不愿意越过的线，但也不会为了守线而无视灾难。大多数时候，你要看具体情况才能决定。', en: 'There are a few lines you do not want to cross, but you would not ignore a disaster to keep them. Most of the time you need the details before you decide.' },
      { zh: '你认为有些事就是不能做，再划算也不行。人不是可以拿来换算的数字，承诺也不是方便时才算数。', en: 'Some things may not be done, you think, however good the bargain. People are not figures to be traded, and promises do not hold only when convenient.' },
    ],
    probe: [
      { zh: '如果牺牲一个不知情的人能救下五个人，而且永远没人知道，你会同意吗？', en: 'If sacrificing one unknowing person would save five, and nobody would ever find out, would you agree?' },
      { zh: '你心里那条线，在代价多大的时候会松动？', en: 'How high does the cost have to be before your line gives way?' },
      { zh: '如果守住原则会让更多无辜的人受苦，这份代价该由谁来承担？', en: 'If keeping the principle makes more innocent people suffer, who should bear that cost?' },
    ],
    caveat: { zh: '德性伦理是第三种传统，不是这条线的中点，因此单独记录。', en: 'Virtue ethics is a third tradition, not the midpoint of this line, so it is recorded separately.' },
  },
  {
    id: 'agency', core: true, letters: ['D', 'L'],
    name: { zh: '自由', en: 'Freedom' }, field: { zh: '自由意志', en: 'Free will' },
    poles: [{ zh: '决定论', en: 'Determinism' }, { zh: '自由意志论', en: 'Libertarian free will' }],
    question: { zh: '你当时真的可以做出别的选择吗？', en: 'Could you really have chosen otherwise?' },
    read: [
      { zh: '你更愿意追问“是什么让他这样做”，而不是急着责备。在你看来，选择有来由，看懂来由才谈得上改变。', en: 'You would rather ask what made someone act than rush to blame. Choices come from somewhere, and only by seeing where can anything change.' },
      { zh: '你既看到人被过去塑造，也觉得人不完全是过去的产物。也许在你看来，出于自己的理由去做，就已经是自由了。', en: 'You see how the past shapes people and still feel they are not merely its product. Perhaps acting on your own reasons is freedom enough for you.' },
      { zh: '你认为未来还没有写定，而人能够真正地作出决定。你不太接受“我也没办法”这种说法，对自己尤其如此。', en: 'You think the future is not yet written and that people can really decide. You have little patience for “I had no choice”, least of all from yourself.' },
    ],
    probe: [
      { zh: '如果每个选择都有原因，夸奖和道歉还有什么意义？', en: 'If every choice has its causes, what are praise and apology for?' },
      { zh: '你要的自由，是“本来可以不同”，还是“这确实是我想做的”？', en: 'Is the freedom you want “it could have gone otherwise”, or “this is really what I wanted”?' },
      { zh: '一个不由任何原因决定的选择，和碰巧发生的事有什么区别？', en: 'How does a choice determined by nothing differ from something that just happens?' },
    ],
    caveat: { zh: '这里的“自由意志论”是形而上学立场，与政治上的自由至上主义无关。', en: '“Libertarian” here is a metaphysical position and has nothing to do with political libertarianism.' },
  },
  {
    id: 'meaning', core: true, letters: ['F', 'C'],
    name: { zh: '意义', en: 'Meaning' }, field: { zh: '价值与人生意义', en: 'Value and meaning in life' },
    poles: [{ zh: '发现', en: 'Discovery' }, { zh: '创造', en: 'Creation' }],
    question: { zh: '人生的意义是找到的，还是造出来的？', en: 'Is the meaning of a life found or made?' },
    read: [
      { zh: '你觉得有些东西本来就值得，不需要谁来批准。人可以走错路，也可以满意地错过重要的事，所以生活需要寻找和辨认。', en: 'Some things, you feel, are worthwhile without anyone’s approval. We can take wrong turns, even contentedly miss what matters, so living takes searching and discernment.' },
      { zh: '你觉得意义有一半在世界，有一半在自己。有些事本身值得，但要等你投入进去，它才成为你的。', en: 'Meaning, for you, lies half in the world and half in yourself. Some things are worth doing in themselves, but only become yours once you commit.' },
      { zh: '你不等待谁来宣布人生的意义。你在乎什么、为什么负责，什么就有了分量。这让你自由，也让你没有借口。', en: 'You are not waiting for anyone to announce the meaning of life. What you care about and answer for is what carries weight. That frees you, and leaves you without excuses.' },
    ],
    probe: [
      { zh: '如果价值本来就在那里，为什么认真生活的人会看到不同的答案？', en: 'If value is simply there, why do people who live seriously find different answers?' },
      { zh: '你投入的那些事，如果当初没有遇见，还会觉得它们重要吗？', en: 'Had you never come across the things you are devoted to, would they still seem important?' },
      { zh: '如果意义是你给的，在最低落的时候，你会不会觉得也可以把它收回？', en: 'If you gave the meaning, might you feel, at your lowest, that you could take it back?' },
    ],
    caveat: { zh: '“创造”不等于虚无主义：觉得意义由人赋予，并不是觉得一切都没有意义。', en: '“Creation” is not nihilism: thinking people give meaning is not thinking nothing has any.' },
  },
  {
    id: 'society', core: true, letters: ['I', 'C'],
    name: { zh: '共处', en: 'Society' }, field: { zh: '社会与政治哲学', en: 'Social and political philosophy' },
    poles: [{ zh: '个人优先', en: 'Individual priority' }, { zh: '共同体优先', en: 'Communal priority' }],
    question: { zh: '个人与共同体冲突时，谁给谁设限？', en: 'When person and community conflict, which limits the other?' },
    read: [
      { zh: '你很在意边界。关心别人是一回事，替别人决定怎样生活是另一回事。要求个人让步的一方，应当先拿出理由。', en: 'Boundaries matter to you. Caring about people is one thing, deciding how they live is another. Whoever asks a person to give way should offer reasons first.' },
      { zh: '你希望个人不被牺牲，也承认有些责任不是自己选的。你常常在“别管我”和“我们一起”之间寻找分寸。', en: 'You do not want individuals sacrificed, and you admit that some responsibilities are not chosen. You are often looking for the measure between “leave me be” and “we are in this together”.' },
      { zh: '你觉得人是在关系里成为自己的。家庭、朋友和共同的传统不只是背景，它们也给了你责任和方向。', en: 'You feel people become themselves within relationships. Family, friends and shared traditions are more than background; they give you duties and direction.' },
    ],
    probe: [
      { zh: '你用来反对别人干涉的那些价值，又是谁教给你的？', en: 'The values you use to resist interference: who taught you those?' },
      { zh: '上一次你为大家让步，是因为认同，还是因为不好意思拒绝？', en: 'The last time you gave way for the group, was it agreement or the awkwardness of refusing?' },
      { zh: '当你所属的群体做错了事，你凭什么站出来反对它？', en: 'When the group you belong to does wrong, on what ground do you stand against it?' },
    ],
    caveat: { zh: '它不推断党派、国籍或投票倾向。', en: 'It does not infer party, nationality or voting behaviour.' },
  },
  {
    id: 'transcendence', core: false,
    name: { zh: '超越', en: 'Transcendence' }, field: { zh: '宗教哲学', en: 'Philosophy of religion' },
    poles: [{ zh: '此世', en: 'This-worldly' }, { zh: '超越', en: 'Transcendent' }],
    question: { zh: '在这个世界之外，还有没有更高的根据？', en: 'Is there a higher ground beyond this world?' },
    read: [
      { zh: '你在这个世界之内寻找解释和安慰。不需要更高的保证，眼前的人和事已经足够认真对待。', en: 'You look for explanation and comfort within this world. It needs no higher guarantee; the people and things in front of you are reason enough to be serious.' },
      { zh: '你没有把门关上，也没有走进去。对于世界之外还有没有什么，你更愿意保留。', en: 'You have neither shut the door nor walked through it. Whether there is anything beyond the world, you prefer to leave open.' },
      { zh: '你觉得可见的世界不是全部。无论把它叫作神、天、道还是别的名字，你感到有某种更高的东西，让生活有了方向。', en: 'You feel that what is visible is not all there is. Call it God, Heaven, the Way or something else: something higher gives life its direction.' },
    ],
    probe: [
      { zh: '那些让你说不出话的时刻，你会怎样解释它们？', en: 'How do you explain the moments that leave you without words?' },
      { zh: '什么样的经历会让你改变想法？', en: 'What kind of experience would change your mind?' },
      { zh: '你所相信的那个更高的存在，和你希望它存在的愿望，要怎样区分？', en: 'How do you tell what you believe in apart from your wish that it be there?' },
    ],
    caveat: { zh: '它记录哲学立场，不记录宗教身份。', en: 'It records a philosophical position, not a religious identity.' },
  },
  {
    id: 'stance', core: false,
    name: { zh: '处世', en: 'Stance' }, field: { zh: '人生实践', en: 'Art of living' },
    poles: [{ zh: '安顿', en: 'Acceptance' }, { zh: '改造', en: 'Transformation' }],
    question: { zh: '面对不如意的世界，先改变自己还是先改变世界？', en: 'Facing a flawed world, do you change yourself first or the world?' },
    read: [
      { zh: '遇到不顺心的事，你习惯先回到自己：我在执着什么？你相信内心安稳的人，才看得清该做什么。', en: 'When things go wrong you turn first to yourself: what am I holding on to? You believe that only a settled mind sees clearly what to do.' },
      { zh: '你会先分辨：这件事能不能改，值不值得改。能改的去改，不能改的就放下。', en: 'You sort things first: can this be changed, and is it worth changing? What can be changed you work on, and the rest you let go.' },
      { zh: '你不太能忍受“就这样吧”。看到不合理的事，你想动手改变它，光想明白对你来说还不够。', en: '“Let it be” sits badly with you. When something is unreasonable you want to act on it; understanding it is not enough.' },
    ],
    probe: [
      { zh: '什么时候“接受”会变成对不公的默许？', en: 'When does acceptance turn into consent to injustice?' },
      { zh: '你怎么知道一件事是真的改变不了，还是只是很难？', en: 'How do you tell what cannot be changed from what is merely hard?' },
      { zh: '如果努力没有改变结果，你还会觉得它值得吗？', en: 'If your effort changed nothing, would it still seem worth it?' },
    ],
    caveat: { zh: '安顿不是消极，改造也不是激进。', en: 'Acceptance is not passivity, and transformation is not extremism.' },
  },
  {
    id: 'certainty', core: false,
    name: { zh: '确信', en: 'Certainty' }, field: { zh: '怀疑论与体系', en: 'Scepticism and system' },
    poles: [{ zh: '存疑', en: 'Suspension' }, { zh: '确证', en: 'System' }],
    question: { zh: '哲学能不能给出确定的答案？', en: 'Can philosophy reach settled answers?' },
    read: [
      { zh: '你对完整的答案保持警惕。能说清楚自己不知道什么，在你看来是一种诚实，也是一种自由。', en: 'You are wary of complete answers. Being able to say what you do not know strikes you as honest, and as a kind of freedom.' },
      { zh: '你相信有些问题可以越想越清楚，也接受有些问题会陪你一辈子。', en: 'You think some questions grow clearer with thought, and accept that others will stay with you for life.' },
      { zh: '你相信认真思考可以得到站得住的结论。零散的观点让你不安，你希望它们最后能连成一个整体。', en: 'You believe careful thought can reach conclusions that stand. Scattered opinions leave you uneasy; you want them to join into a whole.' },
    ],
    probe: [
      { zh: '你对“没有确定答案”这件事，又有多确定？', en: 'And how certain are you that there are no certain answers?' },
      { zh: '哪一个问题，你已经不再指望得到答案？', en: 'Which question have you stopped expecting an answer to?' },
      { zh: '你最坚信的那个道理，什么样的证据能让你放弃它？', en: 'What evidence could make you give up the principle you are surest of?' },
    ],
    caveat: { zh: '它描述你对哲学知识的期待，不是自信程度。', en: 'It describes what you expect of philosophical knowledge, not how confident you are.' },
  },
];

export const axisById = Object.fromEntries(axes.map((a) => [a.id, a])) as Record<AxisId, Axis>;
