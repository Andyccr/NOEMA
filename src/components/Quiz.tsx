import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { axes } from '../data/axes';
import { itemById } from '../data/items';
import { scenarioById } from '../data/scenarios';
import { voices } from '../data/voices';
import { followUps, mainSequence, MAX_FOLLOW_UPS, voiceOptions } from '../lib/flow';
import { cssColor, paint } from '../lib/print';
import { focusOf, score, type Answers, type Form } from '../lib/score';
import { encode, loadHistory, loadProgress, saveHistory, saveProgress, type Progress } from '../lib/store';
import type { AxisId, Lang } from '../lib/types';
import { pick, url } from '../lib/url';
import { vectorFrom } from '../lib/vector';

const LAST = ['focus', 'voice'];
const sequence = (p: Progress): string[] => [...mainSequence(p.form), ...p.extra, ...LAST];
const COUNT = { full: mainSequence('full').length, short: mainSequence('short').length };
const SIZES = ['3.4rem', '2.7rem', '2.1rem', '1.6rem', '2.1rem', '2.7rem', '3.4rem'];

function Forming({ answers }: { answers: Answers }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const draw = () => ref.current && paint(ref.current, vectorFrom(score(answers).profile), { color: cssColor('--cobalt'), rings: 11 });
    draw();
    addEventListener('noema:theme', draw);
    return () => removeEventListener('noema:theme', draw);
  }, [answers]);
  return <canvas ref={ref} aria-hidden="true" />;
}

export default function Quiz({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [state, setState] = useState<Progress | null>(null);
  const [saved, setSaved] = useState<Progress | null>(null);
  const shownAt = useRef(0);
  const locked = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => setSaved(loadProgress()), []);
  const [chosen, setChosen] = useState<AxisId[]>([]);
  const order = useMemo(() => (state ? sequence(state) : []), [state?.form, state?.extra]);
  const id = state ? order[state.index] : undefined;

  useEffect(() => {
    if (!id) return;
    shownAt.current = performance.now();
    locked.current = false;
    if (id === 'focus' && state) setChosen(focusOf(state.answers));
    heading.current?.focus({ preventScroll: true });
    scrollTo({ top: 0 });
  }, [id]);

  const begin = (form: Form) => {
    const next: Progress = { form, index: 0, answers: {}, times: [], extra: [], voices: [] };
    saveProgress(next);
    setState(next);
  };

  const choose = (value: number | string) => {
    if (!state || !id || locked.current) return;
    locked.current = true;
    const seconds = Math.min(120, (performance.now() - shownAt.current) / 1000);
    const answers = { ...state.answers, [id]: value };
    const next: Progress = { ...state, answers, times: itemById.has(id) ? [...state.times, Math.round(seconds * 10) / 10] : state.times };
    if (state.index + 1 >= order.length) {
      saveHistory([...loadHistory(), { at: new Date().toISOString(), form: state.form, answers, times: next.times, order: order.slice(0, -LAST.length) }]);
      saveProgress(null);
      // Without storage, carry the scores in the address so the report still opens.
      location.href = url(lang, '/result/') + (loadHistory().length ? '' : `#${encode(score(answers))}`);
      return;
    }
    setState({ ...state, answers });
    setTimeout(() => {
      const moved = { ...next, index: state.index + 1 };
      // The main questions are done: pick follow-ups, and drop any left from before a change of mind.
      if (moved.index === COUNT[state.form]) {
        moved.extra = followUps(Object.fromEntries(Object.entries(answers).filter(([k]) => itemById.get(k)?.use !== 'reserve')));
        moved.answers = Object.fromEntries(Object.entries(answers).filter(([k]) => itemById.get(k)?.use !== 'reserve' || moved.extra.includes(k)));
      }
      if (sequence(moved)[moved.index] === 'voice') moved.voices = voiceOptions(moved.answers);
      saveProgress(moved);
      setState(moved);
    }, 190);
  };
  const back = () => {
    if (!state || state.index === 0 || locked.current) return;
    const moved = { ...state, index: state.index - 1 };
    saveProgress(moved);
    setState(moved);
  };

  useEffect(() => {
    if (!state || !id) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const n = Number(e.key);
      const scenario = scenarioById.get(id);
      if (e.key === 'Backspace') { e.preventDefault(); back(); }
      else if (LAST.includes(id)) return;
      else if (e.key === '0') choose('u');
      else if (scenario && n >= 1 && n <= scenario.options.length) choose(scenario.options[n - 1].id);
      else if (!scenario && n >= 1 && n <= 7) choose(n - 4);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  if (!state || !id) {
    return (
      <div class="quiz">
        <div class="stack">
          <h1 style={{ fontSize: 'clamp(2.2rem,5vw,3.4rem)' }}>{t('选择一个版本', 'Choose a version')}</h1>
          {saved && (
            <button class="btn" type="button" onClick={() => setState(saved)}>
              {t(`继续上次，已到第 ${saved.index + 1} 题`, `Resume at question ${saved.index + 1}`)}
            </button>
          )}
        </div>
        <div class="forms">
          <button class="form" type="button" onClick={() => begin('full')}>
            <strong>{t('完整版', 'Full')}</strong>
            <span>{t(`${COUNT.full} 题，外加最多 ${MAX_FOLLOW_UPS} 道追问，约 12 分钟`, `${COUNT.full} questions plus up to ${MAX_FOLLOW_UPS} follow-ups, about 12 minutes`)}</span>
            <span class="small muted">{t('穿插十道经典哲学问题，可以和专业哲学家的回答对照。结果更稳定，推荐第一次就做这个。', 'Ten classic puzzles are mixed in, so you can compare yourself with professional philosophers. Steadier results, and the better choice for a first try.')}</span>
          </button>
          <button class="form" type="button" onClick={() => begin('short')}>
            <strong>{t('快速版', 'Short')}</strong>
            <span>{t(`${COUNT.short} 题，外加最多 ${MAX_FOLLOW_UPS} 道追问，约 6 分钟`, `${COUNT.short} questions plus up to ${MAX_FOLLOW_UPS} follow-ups, about 6 minutes`)}</span>
            <span class="small muted">{t('同样覆盖九个维度，适合先了解大概。', 'Covers the same nine dimensions, for a first impression.')}</span>
          </button>
        </div>
        <ul class="notes muted">
          <li>{t('选你真正相信的，不必选听起来更高明的。题目没有标准答案。', 'Go with what you actually believe, not what sounds wiser. There are no right answers.')}</li>
          <li>{t('凭第一反应就好。真的想不清楚，就选“无法判断”，它不会影响分数。', 'Your first reaction is fine. If you truly cannot decide, say so; it will not affect your scores.')}</li>
          <li>{t('主要问题答完后，会针对你还不明确的地方再追问几题。', 'After the main questions, a few follow-ups go to the points where you are still undecided.')}</li>
          <li>{t('用电脑可以按数字键 1 到 7 作答，0 是无法判断，退格键返回。', 'On a computer, press 1 to 7 to answer, 0 for “cannot decide” and Backspace to go back.')}</li>
        </ul>
      </div>
    );
  }

  const item = itemById.get(id);
  const scenario = scenarioById.get(id);
  const current = state.answers[id];
  const words = lang === 'zh'
    ? ['非常不同意', '不同意', '有点不同意', '说不上同意或不同意', '有点同意', '同意', '非常同意']
    : ['Strongly disagree', 'Disagree', 'Slightly disagree', 'Neither', 'Slightly agree', 'Agree', 'Strongly agree'];
  const main = COUNT[state.form];
  const stage = state.index < main
    ? `${state.index + 1} / ${main}`
    : id === 'focus' || id === 'voice'
      ? t(id === 'focus' ? '倒数第二步' : '最后一步', id === 'focus' ? 'One more after this' : 'Last step')
      : t(`追问 ${state.index - main + 1} / ${state.extra.length}`, `Follow-up ${state.index - main + 1} / ${state.extra.length}`);
  const length = main + (state.index < main ? MAX_FOLLOW_UPS : state.extra.length) + LAST.length;
  const toggle = (axis: AxisId) => setChosen(chosen.includes(axis) ? chosen.filter((a) => a !== axis) : chosen.length < 3 ? [...chosen, axis] : chosen);

  return (
    <div class="quiz">
      <div class="quiz-head">
        <Forming answers={state.answers} />
        <div class="bar" role="progressbar" aria-valuemin={0} aria-valuemax={length} aria-valuenow={state.index} aria-label={t('进度', 'Progress')}>
          <i style={{ width: `${(state.index / length) * 100}%` }} />
        </div>
        <span class="small muted stage">{stage}</span>
      </div>
      <div class="enter" key={id} style={{ display: 'grid', gap: '2rem' }}>
        <div class="ask">
          <h1 ref={heading} tabIndex={-1} style={{ outline: 'none' }}>
            {item ? item.text[lang] : scenario ? scenario.title[lang] : id === 'focus' ? t('哪些问题对你最重要？', 'Which questions matter most to you?') : t('哪一段最像你会说的话？', 'Which of these sounds most like you?')}
          </h1>
          {id === 'focus' && <p>{t('最多选三个。你在这些问题上的立场，会在匹配哲学家时占更大的分量。', 'Pick up to three. Your views on these will weigh more when we match you with philosophers.')}</p>}
          {id === 'voice' && <p>{t('每一段都概括了一位哲学家的想法，选完再告诉你是谁。', 'Each one sums up a philosopher. You will find out who after you choose.')}</p>}
          {scenario && <p class={scenario.text[lang].length > (lang === 'zh' ? 40 : 90) ? 'long' : ''}>{scenario.text[lang]}</p>}
        </div>
        {item ? (
          <div>
            <div class="scale" role="radiogroup" aria-label={t('同意程度', 'Agreement')}>
              {SIZES.map((size, i) => (
                <button type="button" class="dot" role="radio" aria-checked={current === i - 3} aria-label={words[i]} title={words[i]} onClick={() => choose(i - 3)}
                  style={{ '--s': `min(${size}, 11.5vw)`, '--c': i === 3 ? 'var(--muted)' : 'var(--cobalt)' }}><i /></button>
              ))}
            </div>
            <div class="scale-ends small"><span>{t('不同意', 'Disagree')}</span><span>{t('同意', 'Agree')}</span></div>
          </div>
        ) : id === 'focus' ? (
          <div class="choices">
            {axes.map((a) => (
              <button type="button" class="choice" aria-pressed={chosen.includes(a.id)} disabled={!chosen.includes(a.id) && chosen.length >= 3} style={{ background: 'var(--surface)' }} onClick={() => toggle(a.id)}>{a.question[lang]}</button>
            ))}
            <button type="button" class="btn" style={{ marginTop: '0.75rem' }} onClick={() => choose(chosen.join(',') || 'none')}>
              {chosen.length ? t('继续', 'Continue') : t('都差不多，跳过', 'About the same, skip')}
            </button>
          </div>
        ) : id === 'voice' ? (
          <div class="choices">
            {state.voices.map((slug) => (
              <button type="button" class="choice voice" aria-pressed={current === slug} style={{ background: 'var(--surface)' }} onClick={() => choose(slug)}>{voices[slug][lang]}</button>
            ))}
            <button type="button" class="choice" aria-pressed={current === 'none'} style={{ background: 'var(--surface)' }} onClick={() => choose('none')}>{t('都不太像', 'None of them, really')}</button>
          </div>
        ) : (
          <div class="choices">
            {scenario!.options.map((o) => (
              <button type="button" class="choice" aria-pressed={current === o.id} style={{ background: 'var(--surface)' }} onClick={() => choose(o.id)}>{o.label[lang]}</button>
            ))}
          </div>
        )}
      </div>
      <div class="quiz-foot">
        <button type="button" class="plain" onClick={back} disabled={state.index === 0} style={{ visibility: state.index === 0 ? 'hidden' : 'visible' }}>{t('上一题', 'Back')}</button>
        <button type="button" class="plain" style={{ visibility: LAST.includes(id) ? 'hidden' : 'visible' }} aria-pressed={current === 'u'} onClick={() => choose('u')}>{t('无法判断', 'Cannot decide')}</button>
      </div>
    </div>
  );
}
