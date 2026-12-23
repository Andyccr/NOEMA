import type { AxisId, Ethic, FreeWill, L10n } from '../lib/types';

export interface ScenarioOption {
  id: string;
  label: L10n;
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
    text: { zh: '失控的电车正冲向轨道上的五个人。你可以扳动道岔，让它转向另一条轨道，但那里有一个人会因此丧生。你应当怎么做？', en: 'A runaway trolley is heading for five people. You can switch it to another track, where it will kill one person. What ought you to do?' },
    options: [
      { id: 'switch', label: { zh: '扳动道岔', en: 'Switch' }, value: LEFT, survey: 63.4 },
      { id: 'dont', label: { zh: '不扳动', en: 'Do not switch' }, value: RIGHT, survey: 13.3 },
    ],
  },
  {
    id: 'footbridge', axis: 'ethics', surveyName: 'Footbridge',
    title: { zh: '天桥', en: 'The footbridge' },
    text: { zh: '同样是失控的电车和五个人。这次你站在天桥上，唯一能让电车停下的办法，是把身边一个体型很大的人推下去，他会因此丧生。你应当怎么做？', en: 'Again a runaway trolley and five people. This time you stand on a footbridge, and the only way to stop it is to push a large man beside you onto the track, killing him. What ought you to do?' },
    options: [
      { id: 'push', label: { zh: '推下去', en: 'Push' }, value: LEFT, survey: 22.0 },
      { id: 'dont', label: { zh: '不推', en: 'Do not push' }, value: RIGHT, survey: 56.0 },
    ],
  },
  {
    id: 'mind', axis: 'ontology', surveyName: 'Mind',
    title: { zh: '心灵', en: 'Mind' },
    text: { zh: '心灵究竟是什么？', en: 'What is the mind?' },
    options: [
      { id: 'phys', label: { zh: '物理主义：心灵就是物理的，或完全由物理的东西构成', en: 'Physicalism: mind is physical, or wholly constituted by what is' }, value: LEFT, survey: 51.9 },
      { id: 'non', label: { zh: '非物理主义：心灵中有物理之外的东西', en: 'Non-physicalism: there is something to mind beyond the physical' }, value: RIGHT, survey: 32.1 },
    ],
  },
  {
    id: 'knowledge', axis: 'epistemology', surveyName: 'Knowledge',
    title: { zh: '知识的来源', en: 'Sources of knowledge' },
    text: { zh: '关于世界的知识，主要来自哪里？', en: 'Where does our knowledge of the world mainly come from?' },
    options: [
      { id: 'emp', label: { zh: '经验论：来自感官经验', en: 'Empiricism: sensory experience' }, value: LEFT, survey: 43.9 },
      { id: 'rat', label: { zh: '理性论：理性本身也是独立的来源', en: 'Rationalism: reason is a source in its own right' }, value: RIGHT, survey: 33.5 },
    ],
  },
  {
    id: 'freewill', axis: 'agency', surveyName: 'Free will',
    title: { zh: '自由意志', en: 'Free will' },
    text: { zh: '如果一切事件都有充分的先前原因，人还有自由意志吗？', en: 'If every event has sufficient prior causes, do we have free will?' },
    options: [
      { id: 'compat', label: { zh: '相容论：有。出于自己的理由行动就是自由，与因果不冲突', en: 'Compatibilism: yes. Acting on your own reasons is freedom, and causation is no threat to it' }, freeWill: 'compatibilist', survey: 59.2 },
      { id: 'lib', label: { zh: '自由意志论：人确实有自由，所以并非一切都被先前原因决定', en: 'Libertarianism: we are free, so not everything is fixed by prior causes' }, value: RIGHT, freeWill: 'libertarian', survey: 18.8 },
      { id: 'none', label: { zh: '没有自由意志', en: 'There is no free will' }, value: LEFT, freeWill: 'determinist', survey: 11.2 },
    ],
  },
  {
    id: 'meaning', axis: 'meaning', surveyName: 'Meaning of life',
    title: { zh: '人生的意义', en: 'The meaning of life' },
    text: { zh: '人生的意义是哪一种？', en: 'What kind of thing is the meaning of life?' },
    options: [
      { id: 'obj', label: { zh: '客观的：不取决于个人怎么看', en: 'Objective: it does not depend on how anyone sees it' }, value: LEFT, survey: 32.1 },
      { id: 'subj', label: { zh: '主观的：取决于个人的态度与投入', en: 'Subjective: it depends on a person’s attitudes and commitments' }, value: RIGHT, survey: 33.0 },
      { id: 'none', label: { zh: '不存在', en: 'Nonexistent' }, survey: 16.1 },
    ],
  },
  {
    id: 'ethic', axis: 'ethics', surveyName: 'Normative ethics',
    title: { zh: '道德的核心', en: 'The core of morality' },
    text: { zh: '道德思考最应当从哪里开始？', en: 'Where should moral thinking begin?' },
    options: [
      { id: 'con', label: { zh: '后果：怎样做能让结果最好', en: 'Consequences: what would make things go best' }, value: LEFT, ethic: 'consequentialist', survey: 30.6 },
      { id: 'deo', label: { zh: '义务：什么是必须做、绝不能做的', en: 'Duty: what must and must not be done' }, value: RIGHT, ethic: 'deontologist', survey: 32.1 },
      { id: 'vir', label: { zh: '德性：一个好人会怎样做，我想成为怎样的人', en: 'Virtue: what a good person would do, and who I want to be' }, ethic: 'virtue', survey: 37.0 },
    ],
  },
  {
    id: 'god', axis: 'transcendence', surveyName: 'God',
    title: { zh: '神', en: 'God' },
    text: { zh: '你更倾向于哪一种立场？', en: 'Which position do you lean toward?' },
    options: [
      { id: 'theism', label: { zh: '有神论', en: 'Theism' }, value: RIGHT, survey: 18.9 },
      { id: 'atheism', label: { zh: '无神论', en: 'Atheism' }, value: LEFT, survey: 66.9 },
    ],
  },
  {
    id: 'machine', axis: null, surveyName: 'Experience machine',
    title: { zh: '体验机', en: 'The experience machine' },
    text: { zh: '一台机器能给你任何想要的人生体验，而且进去之后你不会知道自己在机器里。你愿意从此接入，度过余生吗？', en: 'A machine can give you any life experiences you want, and once inside you will not know you are in it. Would you plug in for the rest of your life?' },
    options: [
      { id: 'yes', label: { zh: '愿意', en: 'Yes' }, survey: 13.3 },
      { id: 'no', label: { zh: '不愿意', en: 'No' }, survey: 76.9 },
    ],
  },
  {
    id: 'teleport', axis: null, surveyName: 'Teletransporter (new matter)',
    title: { zh: '传送机', en: 'The teletransporter' },
    text: { zh: '机器扫描并销毁你的身体，同时在火星上用新的物质造出一个与你完全相同的人，记忆和性格都一样。这是一次旅行，还是一次死亡？', en: 'A machine scans and destroys your body while building an exact duplicate on Mars from new matter, with your memories and character. Is this travel or death?' },
    options: [
      { id: 'survival', label: { zh: '旅行：我活了下来', en: 'Survival: I made the trip' }, survey: 35.2 },
      { id: 'death', label: { zh: '死亡：那是另一个人', en: 'Death: that is someone else' }, survey: 40.1 },
    ],
  },
];

export const scenarioById = new Map(scenarios.map((s) => [s.id, s]));
