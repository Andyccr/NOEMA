import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { itemById, orderedItems } from '../data/items';
import { scenarioById, scenarios } from '../data/scenarios';
import { cssColor, paint } from '../lib/print';
import { score, type Answers, type Form } from '../lib/score';
import { encode, loadHistory, loadProgress, saveHistory, saveProgress, type Progress } from '../lib/store';
import type { Lang } from '../lib/types';
import { pick, url } from '../lib/url';
import { vectorFrom } from '../lib/vector';

const sequence = (form: Form): string[] => [
  ...orderedItems(form).map((i) => i.id),
  ...(form === 'full' ? scenarios.map((s) => s.id) : []),
];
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
  const order = useMemo(() => (state ? sequence(state.form) : []), [state?.form]);
  const id = state ? order[state.index] : undefined;

  useEffect(() => {
    if (!id) return;
    shownAt.current = performance.now();
    locked.current = false;
    heading.current?.focus({ preventScroll: true });
    scrollTo({ top: 0 });
  }, [id]);

  const begin = (form: Form) => {
    const next: Progress = { form, index: 0, answers: {}, times: [] };
    saveProgress(next);
    setState(next);
  };

  const choose = (value: number | string) => {
    if (!state || !id || locked.current) return;
    locked.current = true;
    const seconds = Math.min(120, (performance.now() - shownAt.current) / 1000);
    const answers = { ...state.answers, [id]: value };
    const next: Progress = { ...state, answers, times: [...state.times, Math.round(seconds * 10) / 10] };
    if (state.index + 1 >= order.length) {
      saveHistory([...loadHistory(), { at: new Date().toISOString(), form: state.form, answers, times: next.times }]);
      saveProgress(null);
      // Without storage, carry the scores in the address so the report still opens.
      location.href = url(lang, '/result/') + (loadHistory().length ? '' : `#${encode(score(answers))}`);
      return;
    }
    setState({ ...state, answers });
    setTimeout(() => {
      const moved = { ...next, index: state.index + 1 };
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
            <span>{t(`${sequence('full').length} 题，约 10 到 12 分钟`, `${sequence('full').length} questions, about 10 to 12 minutes`)}</span>
            <span class="small muted">{t('含十道经典哲学问题，可以与专业哲学家的回答对照。结果更稳定。', 'Includes ten classic questions you can compare with professional philosophers. More stable results.')}</span>
          </button>
          <button class="form" type="button" onClick={() => begin('short')}>
            <strong>{t('快速版', 'Short')}</strong>
            <span>{t(`${sequence('short').length} 题，约 5 分钟`, `${sequence('short').length} questions, about 5 minutes`)}</span>
            <span class="small muted">{t('九个维度都有，但每个分数的误差更大。', 'Covers all nine dimensions with wider margins of error.')}</span>
          </button>
        </div>
        <ul class="notes muted">
          <li>{t('按你真正相信的回答，不必选听起来更高明的。', 'Answer with what you actually believe, not what sounds wiser.')}</li>
          <li>{t('想不清楚就选“无法判断”，它不会被当作中间立场计分。', 'If you cannot decide, say so. It is not scored as a middle position.')}</li>
          <li>{t('可以用键盘：1 到 7 作答，0 表示无法判断，退格键返回。', 'Keyboard: 1 to 7 to answer, 0 for “cannot decide”, Backspace to go back.')}</li>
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

  return (
    <div class="quiz">
      <div class="quiz-head">
        <Forming answers={state.answers} />
        <div class="bar" role="progressbar" aria-valuemin={0} aria-valuemax={order.length} aria-valuenow={state.index}>
          <i style={{ width: `${(state.index / order.length) * 100}%` }} />
        </div>
        <span class="small muted">{state.index + 1} / {order.length}</span>
      </div>
      <div class="enter" key={id} style={{ display: 'grid', gap: '2rem' }}>
        <div class="ask">
          <h1 ref={heading} tabIndex={-1} style={{ outline: 'none' }}>{item ? item.text[lang] : scenario!.title[lang]}</h1>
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
        <button type="button" class="plain" aria-pressed={current === 'u'} onClick={() => choose('u')}>{t('无法判断', 'Cannot decide')}</button>
      </div>
    </div>
  );
}
