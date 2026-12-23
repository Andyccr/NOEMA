import type { AxisId, Ethic, FreeWill, L10n } from '../lib/types';

export interface ScenarioOption {
  id: string;
  /** What the person taking the test reads. */
  label: L10n;
  /** The position’s usual name, used in the report. */
  term: L10n;
  /** Signed evidence on the scenario's axis. Left out when the option is not on that line. */
  value?: number;
  freeWill?: FreeWill;
  ethic?: Ethic;
  /** Share of professional philosophers who accept or lean toward it, in percent. */
  survey: number;
}

export interface Scenario {
  id: string;
  /** null: used for comparison only, never scored. */
  axis: AxisId | null;
  title: L10n;
  text: L10n;
  options: ScenarioOption[];
  /** Question name in the 2020 PhilPapers Survey. */
  surveyName: string;
}

const LEFT = -0.8;
const RIGHT = 0.8;

export const scenarios: Scenario[] = [
  {
    id: 'trolley', axis: 'ethics', surveyName: 'Trolley problem',
    title: { zh: '电车难题', en: 'The trolley' },
    text: { zh: '一辆失控的电车正冲向轨道上的五个人。你身边有一个道岔，扳动它，电车就会转到另一条轨道上，但那里有一个人会因此丧生。你应该怎么做？', en: 'A runaway trolley is heading for five people. You can pull a switch and send it down another track, but one person there will be killed. What should you do?' },
    options: [
      { id: 'switch', label: { zh: '扳动道岔', en: 'Pull the switch' }, term: { zh: '扳动道岔', en: 'Switch' }, value: LEFT, survey: 63.4 },
      { id: 'dont', label: { zh: '不扳动', en: 'Leave it alone' }, term: { zh: '不扳动', en: 'Do not switch' }, value: RIGHT, survey: 13.3 },
    ],
  },
  {
    id: 'footbridge', axis: 'ethics', surveyName: 'Footbridge',
    title: { zh: '天桥', en: 'The footbridge' },
    text: { zh: '还是失控的电车，还是五个人。这次你站在天桥上，身边是一个体型很大的陌生人。只有把他推下去，才能挡住电车，而他会因此丧生。你应该怎么做？', en: 'The same trolley, the same five people. This time you are on a footbridge beside a very large stranger. Only pushing him onto the track will stop the trolley, and it will kill him. What should you do?' },
    options: [
      { id: 'push', label: { zh: '推下去', en: 'Push him' }, term: { zh: '推下去', en: 'Push' }, value: LEFT, survey: 22.0 },
      { id: 'dont', label: { zh: '不推', en: 'Do not push him' }, term: { zh: '不推', en: 'Do not push' }, value: RIGHT, survey: 56.0 },
    ],
  },
  {
    id: 'mind', axis: 'ontology', surveyName: 'Mind',
    title: { zh: '心灵', en: 'Mind' },
    text: { zh: '假设有一天，科学弄清了大脑的全部细节。关于心灵，还会有什么没有解释吗？', en: 'Suppose science one day explains every detail of the brain. Would anything about the mind be left unexplained?' },
    options: [
      { id: 'phys', label: { zh: '不会，心灵就是物理的', en: 'No, the mind is physical' }, term: { zh: '物理主义', en: 'Physicalism' }, value: LEFT, survey: 51.9 },
      { id: 'non', label: { zh: '会，心灵中有物理之外的东西', en: 'Yes, there is more to mind than the physical' }, term: { zh: '非物理主义', en: 'Non-physicalism' }, value: RIGHT, survey: 32.1 },
    ],
  },
  {
    id: 'knowledge', axis: 'epistemology', surveyName: 'Knowledge',
    title: { zh: '知识的来源', en: 'Sources of knowledge' },
    text: { zh: '你最同意哪一种说法？', en: 'Which do you agree with more?' },
    options: [
      { id: 'emp', label: { zh: '我们对世界的认识，归根到底来自感官经验', en: 'What we know of the world comes, in the end, from sense experience' }, term: { zh: '经验论', en: 'Empiricism' }, value: LEFT, survey: 43.9 },
      { id: 'rat', label: { zh: '理性本身就能让我们认识世界，不全靠经验', en: 'Reason can teach us about the world by itself, not only through experience' }, term: { zh: '理性论', en: 'Rationalism' }, value: RIGHT, survey: 33.5 },
    ],
  },
  {
    id: 'freewill', axis: 'agency', surveyName: 'Free will',
    title: { zh: '自由意志', en: 'Free will' },
    text: { zh: '假设你今天的每个选择，都能从过去的原因中找到完整的解释。你还算自由吗？', en: 'Suppose every choice you make today can be fully explained by past causes. Are you still free?' },
    options: [
      { id: 'compat', label: { zh: '算。只要是按我自己的想法去做，就是自由', en: 'Yes. If I act on my own reasons, I am free' }, term: { zh: '相容论', en: 'Compatibilism' }, freeWill: 'compatibilist', survey: 59.2 },
      { id: 'lib', label: { zh: '这个假设不成立。我是自由的，我的选择不会被过去完全决定', en: 'The supposition is false. I am free, and the past does not fully settle my choices' }, term: { zh: '自由意志论', en: 'Libertarianism' }, value: RIGHT, freeWill: 'libertarian', survey: 18.8 },
      { id: 'none', label: { zh: '不算。所谓自由意志其实并不存在', en: 'No. There is no such thing as free will' }, term: { zh: '没有自由意志', en: 'No free will' }, value: LEFT, freeWill: 'determinist', survey: 11.2 },
    ],
  },
  {
    id: 'meaning', axis: 'meaning', surveyName: 'Meaning of life',
    title: { zh: '人生的意义', en: 'The meaning of life' },
    text: { zh: '一个人的生活有没有意义，取决于什么？', en: 'What does it depend on whether a life is meaningful?' },
    options: [
      { id: 'obj', label: { zh: '取决于它是否真的有价值，不管本人怎么看', en: 'On whether it really has value, whatever the person thinks' }, term: { zh: '客观的', en: 'Objective' }, value: LEFT, survey: 32.1 },
      { id: 'subj', label: { zh: '取决于本人在乎什么、投入什么', en: 'On what the person cares about and commits to' }, term: { zh: '主观的', en: 'Subjective' }, value: RIGHT, survey: 33.0 },
      { id: 'none', label: { zh: '人生其实没有意义可言', en: 'There is no such thing as the meaning of life' }, term: { zh: '不存在', en: 'Nonexistent' }, survey: 16.1 },
    ],
  },
  {
    id: 'ethic', axis: 'ethics', surveyName: 'Normative ethics',
    title: { zh: '道德的核心', en: 'The core of morality' },
    text: { zh: '遇到道德上的难题时，你最先问自己哪一个问题？', en: 'Faced with a moral problem, which question do you ask first?' },
    options: [
      { id: 'con', label: { zh: '怎样做，结果对大家最好？', en: 'What would turn out best for everyone?' }, term: { zh: '后果论', en: 'Consequentialism' }, value: LEFT, ethic: 'consequentialist', survey: 30.6 },
      { id: 'deo', label: { zh: '我有什么义务，什么是绝不能做的？', en: 'What is my duty, and what must never be done?' }, term: { zh: '义务论', en: 'Deontology' }, value: RIGHT, ethic: 'deontologist', survey: 32.1 },
      { id: 'vir', label: { zh: '一个善良正直的人会怎么做？', en: 'What would a good and decent person do?' }, term: { zh: '德性伦理', en: 'Virtue ethics' }, ethic: 'virtue', survey: 37.0 },
    ],
  },
  {
    id: 'god', axis: 'transcendence', surveyName: 'God',
    title: { zh: '神', en: 'God' },
    text: { zh: '你更倾向于哪一边？', en: 'Which way do you lean?' },
    options: [
      { id: 'theism', label: { zh: '神存在', en: 'God exists' }, term: { zh: '有神论', en: 'Theism' }, value: RIGHT, survey: 18.9 },
      { id: 'atheism', label: { zh: '神不存在', en: 'God does not exist' }, term: { zh: '无神论', en: 'Atheism' }, value: LEFT, survey: 66.9 },
    ],
  },
  {
    id: 'machine', axis: null, surveyName: 'Experience machine',
    title: { zh: '体验机', en: 'The experience machine' },
    text: { zh: '有一台机器能给你任何想要的人生：成功、爱情、冒险。进去以后，你会以为一切都是真的。你愿意接入，在里面度过余生吗？', en: 'A machine can give you any life you want: success, love, adventure. Inside, you will believe it is all real. Would you plug in for the rest of your life?' },
    options: [
      { id: 'yes', label: { zh: '愿意', en: 'Yes, I would' }, term: { zh: '愿意接入', en: 'Enter' }, survey: 13.3 },
      { id: 'no', label: { zh: '不愿意', en: 'No, I would not' }, term: { zh: '不愿意', en: 'Do not enter' }, survey: 76.9 },
    ],
  },
  {
    id: 'teleport', axis: null, surveyName: 'Teletransporter (new matter)',
    title: { zh: '传送机', en: 'The teletransporter' },
    text: { zh: '传送机扫描你的身体后将它销毁，同时在火星上用新的物质造出一个一模一样的人，他有你全部的记忆和性格。走出来的那个人是你吗？', en: 'A teletransporter scans your body, destroys it, and builds an exact copy on Mars from new matter, with all your memories and character. Is the person who steps out you?' },
    options: [
      { id: 'survival', label: { zh: '是我，我活了下来', en: 'Yes, I survived' }, term: { zh: '活了下来', en: 'Survival' }, survey: 35.2 },
      { id: 'death', label: { zh: '不是我，我已经死了', en: 'No, I have died' }, term: { zh: '已经死亡', en: 'Death' }, survey: 40.1 },
    ],
  },
];

export const scenarioById = new Map(scenarios.map((s) => [s.id, s]));
