import type { L10n } from '../lib/types';

/**
 * One first-person summary per philosopher, written for this site without names
 * or telltale imagery. Used for the blind choice at the end of the test.
 * They paraphrase positions and are not quotations.
 */
const rows: Record<string, [zh: string, en: string]> = {
  democritus: ['世界只有不断运动的微粒和空间，心灵也不例外。看懂这一点，人就能平静而愉快地生活。', 'There are only moving particles and space, minds included. See this, and you can live calmly and cheerfully.'],
  plato: ['眼前的事物都会变，真正可靠的是它们背后不变的标准。人应当学会从表象转向那里。', 'Everything in view changes. What can be relied on is the unchanging standard behind it, and we should learn to turn that way.'],
  aristotle: ['先观察事物实际如何，再问它的目的。人要在和他人的共同生活中，把自己的能力练到好处。', 'First see how things actually are, then ask what they are for. We come into our own by practising our abilities well among others.'],
  epicurus: ['不必害怕死亡，也不必追逐太多。身体无痛、内心安宁、有朋友相伴，就已经很好。', 'There is no need to fear death or chase too much. A body without pain, a quiet mind and good friends are plenty.'],
  epictetus: ['有些事由我决定，有些不由我。管好自己的判断，尽到自己的本分，其余的就让它发生。', 'Some things are up to me and some are not. I mind my judgements, do my part and let the rest happen.'],
  'sextus-empiricus': ['每当有人说服我，我总能找到同样有力的反面理由。后来我不再急着下结论，反而安宁了。', 'Whenever someone convinces me, I find an equally strong case against. I stopped rushing to conclude, and found peace.'],
  augustine: ['我在外面找了很久，才发现答案在内心深处，而它又高于我自己。', 'I searched outside for a long time before finding the answer deep within, and it was higher than myself.'],
  aquinas: ['理性和信仰并不打架。从看得见的世界出发，一步步推理，也能通向它的根源。', 'Reason and faith do not quarrel. Starting from the visible world and reasoning step by step, one can reach its source.'],
  hobbes: ['人首先想要安全。没有共同的权威，谁都过不上好日子，所以我们有理由建立它。', 'People want safety first. Without a common authority no one lives well, so we have reason to set one up.'],
  descartes: ['把所有可疑的东西先放下，看看还剩什么确定无疑，再从那里重新开始。', 'Set aside everything doubtful, see what is left beyond doubt, and start again from there.'],
  spinoza: ['一切都按必然发生。我越理解原因，就越不被情绪牵着走，也就越自由。', 'Everything happens by necessity. The better I understand causes, the less my moods drag me about, and the freer I am.'],
  leibniz: ['没有什么是无缘无故的。只要追问下去，看似混乱的世界其实有深层的和谐。', 'Nothing is without a reason. Keep asking and the seeming muddle turns out to have a deep harmony.'],
  locke: ['知识来自经验，权力来自同意。谁也没有天生的真理，更没有天生的统治权。', 'Knowledge comes from experience and power from consent. No one is born with truths, still less with a right to rule.'],
  berkeley: ['我从来没有遇到过“没被感知的物质”。我所知道的一切，都存在于心灵的经验之中。', 'I have never met any unperceived matter. All I know exists in the experience of minds.'],
  hume: ['我们最确信的东西，多半来自习惯而不是证明。知道这一点，人会谦虚一些，也温和一些。', 'What we feel surest of mostly comes from habit, not proof. Knowing that makes one humbler and gentler.'],
  rousseau: ['人本来是善良而自由的，是不好的社会让人变得虚荣。我们可以共同订立更好的规则。', 'People start out good and free; bad societies make them vain. We can make better rules for ourselves together.'],
  kant: ['做一件事之前，先问：如果人人都这样做，行得通吗？永远不要把别人只当作工具。', 'Before acting, ask whether it could work if everyone did the same. And never treat another person only as a tool.'],
  wollstonecraft: ['每个人都有理性，所以都该受教育、能独立。所谓天生的软弱，多半是被教出来的。', 'Everyone has reason, so everyone should be educated and independent. Most so-called natural weakness has been taught.'],
  hegel: ['矛盾不是失败，而是事物前进的方式。只有放到历史和整体中看，一件事才显出它的意义。', 'Contradiction is not failure but how things move forward. Only within history and the whole does anything show its meaning.'],
  schopenhauer: ['欲望满足了又会再来。艺术、同情和放下，才能让人暂时离开这个循环。', 'Desire is satisfied only to return. Art, compassion and letting go are what take us out of the circle.'],
  mill: ['只要不伤害别人，就让每个人按自己的方式去试。一个社会好不好，看人们是否过得更幸福。', 'Short of harming others, let everyone try life their own way. Judge a society by whether people are happier.'],
  marx: ['人们怎样生产和生活，就会怎样思考。光解释世界不够，还要改变那些压迫人的条件。', 'How people work and live shapes how they think. Explaining the world is not enough; the conditions that oppress must change.'],
  kierkegaard: ['最重要的事没有办法证明，只能由我自己跳进去，用一生承担。人群不能替我选择。', 'What matters most cannot be proved. I have to leap myself and carry it for life. The crowd cannot choose for me.'],
  nietzsche: ['别再等谁给你标准。敢于重新衡量一切，把自己的命运当作愿意再来一次的东西。', 'Stop waiting to be handed a standard. Dare to weigh everything anew, and live a fate you would will again.'],
  james: ['一个想法是不是真的，要看它在生活里起什么作用。证据不够的时候，我愿意先相信，再去实现。', 'Look at what an idea does in life to see whether it is true. When evidence runs out, I will believe first and make it so.'],
  dewey: ['想法是工具，要在解决问题中不断改进。人和人一起学习、一起试错，社会才会成长。', 'Ideas are tools, improved by solving problems. Societies grow when people learn and make mistakes together.'],
  russell: ['清楚地思考，坦然地怀疑。世界不为我们而设，但人仍然可以活得勇敢而友善。', 'Think clearly and doubt openly. The world was not made for us, yet we can live bravely and kindly in it.'],
  sartre: ['没有人规定我该成为什么。我做的每个选择都在塑造我，而我找不到任何借口。', 'Nobody laid down what I should be. Every choice I make shapes me, and I have no excuses.'],
  beauvoir: ['很多所谓天性，其实是处境造成的。我想要自由，也就必须希望别人同样自由。', 'Much that is called nature is really situation. To want my own freedom, I must want others to be free as well.'],
  camus: ['世界不会回答我的追问。我不骗自己，也不放弃，仍然热爱眼前的生活。', 'The world will not answer my questions. I neither fool myself nor give up, and go on loving the life in front of me.'],
  arendt: ['每个人都能开始一件前所未有的事。人们走到一起说话和行动时，自由才真正出现。', 'Each of us can begin something that never was. Freedom truly appears when people come together to speak and act.'],
  weil: ['真正地关注另一个人，是最难得的付出。我欠别人的，先于别人欠我的。', 'To give another person real attention is the rarest gift. What I owe others comes before what they owe me.'],
  foot: ['人和其他生物一样，有长得好与不好之分。善良和公正，就是人活得好所需要的东西。', 'Like other living things, humans can thrive or fail to. Kindness and justice are what human thriving needs.'],
  rawls: ['如果不知道自己会出生在什么位置，你会选什么样的规则？那样选出来的，才算公平。', 'What rules would you pick if you did not know the place you would be born into? Those are the fair ones.'],
  nozick: ['每个人都是自己的主人。再好的目标，也不能未经同意就拿一个人去换。', 'Everyone belongs to themselves. No goal is good enough to trade a person away without their consent.'],
  parfit: ['我和未来的我、我和别人之间的界线，没有看上去那么深。想通了，我反而更关心别人。', 'The line between me and my future self, or me and others, is less deep than it looks. Seeing that, I care more about others.'],
  singer: ['痛苦不会因为离我远就变得不重要。既然能够帮忙而代价不大，我就应该去帮。', 'Suffering does not matter less for being far away. If I can help at little cost, I ought to.'],
  confucius: ['先修养自己，再善待家人，然后推到更远的人。做人的道理，就在日常的礼节和关系里。', 'Cultivate yourself, treat your family well, then extend it further. How to be human is found in everyday manners and ties.'],
  mozi: ['爱别人的家，像爱自己的家一样。一种主张好不好，就看它能不能给所有人带来好处。', 'Care for other people’s families as for your own. Judge a doctrine by whether it benefits everyone.'],
  mencius: ['看到孩子有危险，谁都会心头一紧。善的种子人人都有，要做的是不断养大它。', 'Anyone would feel a jolt at a child in danger. The seeds of goodness are in us all; our work is to grow them.'],
  xunzi: ['人不是生来就好，好是学来的。靠教育、规则和努力，人可以改变自己，也可以利用自然。', 'People are not born good; goodness is learned. Through teaching, rules and effort we can change ourselves and put nature to use.'],
  laozi: ['越用力，越容易坏事。放低姿态，少一点干预，事情会自己找到合适的样子。', 'The harder you push, the more you spoil. Stay low, interfere less, and things find their own shape.'],
  zhuangzi: ['你说的对和他说的错，也许只是站的位置不同。不如松开手，在变化里自在地走。', 'Your “right” and their “wrong” may only be different places to stand. Loosen your grip and move easily with change.'],
  nagarjuna: ['没有什么能单独存在，一切都互相依靠。看清这一点，就不必死死抓住任何东西，包括观点。', 'Nothing exists on its own; everything leans on everything else. See this, and you need cling to nothing, not even views.'],
  'ibn-sina': ['即使感觉不到身体，我仍然知道我存在。顺着理性往上追问，会到达一个必然的源头。', 'Even if I felt no body, I would still know that I exist. Follow reason upward and it arrives at a necessary source.'],
  shankara: ['平时以为的“我”只是误认。真正的自己从来没有与那个最终的真实分开过。', 'The “I” we usually take ourselves to be is a mistake. The true self was never apart from what is finally real.'],
  'zhu-xi': ['每件事都有它的道理。今天弄懂一件，明天弄懂一件，心也守得端正，终会融会贯通。', 'Everything has its principle. Understand one thing today and another tomorrow, keep the heart upright, and it all comes together.'],
  'wang-yangming': ['是非其实你心里都知道。知道了却不去做，就等于还没有真正知道。', 'You already know right from wrong in your heart. To know it and not do it is not yet to know.'],
};

export const voices: Record<string, L10n> = Object.fromEntries(Object.entries(rows).map(([slug, [zh, en]]) => [slug, { zh, en }]));
