import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import types from '../data/types.json';
import { axes, axisById } from '../data/axes';
import { familyOf } from '../data/families';
import { scenarios } from '../data/scenarios';
import { tensions } from '../data/tensions';
import { shareCard } from '../lib/card';
import { contrasts, fit, rank, type Match } from '../lib/match';
import { cssColor, paint } from '../lib/print';
import { quality, score, toIndex, type AxisScore, type Result } from '../lib/score';
import { decode, encode, loadHistory, saveHistory, type Record_ } from '../lib/store';
import type { Lang } from '../lib/types';
import { pick, url } from '../lib/url';
import { vectorFrom, vectorOf } from '../lib/vector';

const Z80 = 1.2816;

function Canvas({ values, overlay, label }: { values: number[]; overlay?: number[]; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const draw = () => ref.current && paint(ref.current, values, {
      color: cssColor('--cobalt'),
      overlay: overlay && { values: overlay, color: cssColor('--seal') },
    });
    draw();
    addEventListener('noema:theme', draw);
    addEventListener('resize', draw);
    return () => { removeEventListener('noema:theme', draw); removeEventListener('resize', draw); };
  }, [values, overlay]);
  return <canvas ref={ref} role="img" aria-label={label} />;
}

function level(s: AxisScore): 0 | 1 | 2 {
  if (Math.abs(s.mean) < 0.15) return 1;
  return s.mean < 0 ? 0 : 2;
}

function strength(s: AxisScore, lang: Lang): string {
  const axis = axisById[s.axis];
  const m = Math.abs(s.mean);
  const pole = axis.poles[s.mean < 0 ? 0 : 1][lang];
  if (m < 0.15) return lang === 'zh' ? '没有明显倾向' : 'No clear lean';
  const word = m < 0.35 ? ['略微倾向', 'Slight lean toward'] : m < 0.6 ? ['明显倾向', 'Clear lean toward'] : ['强烈倾向', 'Strong lean toward'];
  return lang === 'zh' ? `${word[0]}${pole}` : `${word[1]} ${pole}`;
}

function MatchBlock({ m, result, lang, against }: { m: Match; result: Result; lang: Lang; against?: boolean }) {
  const t = pick(lang);
  const p = m.philosopher;
  const { shared, apart } = contrasts(result.profile, p);
  const values = useMemo(() => vectorOf(p), [p]);
  const mine = useMemo(() => vectorFrom(result.profile), [result]);
  const list = (rows: typeof shared) => (
    <ul>
      {rows.slice(0, 3).map(({ axis }) => (
        <li key={axis}><span class="serif">{axisById[axis].name[lang]}</span><br /><span class="small">{p.positions[axis]!.evidence[lang]}</span></li>
      ))}
    </ul>
  );
  return (
    <article class="match">
      <Canvas values={values} overlay={mine} label={t(`${p.name.zh}的思纹，叠加你的轮廓`, `Thought print of ${p.name.en} with your outline on top`)} />
      <div class="stack" style={{ justifyItems: 'stretch' }}>
        <div>
          <h3><a href={url(lang, `/philosophers/${p.slug}/`)}>{p.name[lang]}</a></h3>
          <p class="muted">{p.school[lang]}{lang === 'zh' ? '，' : ', '}{p.years[lang]}</p>
        </div>
        <div class="facts">
          <span><span class="fit">{fit(m.similarity)}</span> <span class="small muted">{t('契合指数，50 为无关', 'fit index, 50 means unrelated')}</span></span>
          {!against && <span class="small muted">{t(`考虑误差后，${Math.round(m.stability * 100)}% 的情形下仍在前三`, `Stays in your top three in ${Math.round(m.stability * 100)}% of resamples`)}</span>}
        </div>
        <p>{p.line[lang]}</p>
        <div class="why">
          {shared.length > 0 && <div><h4>{t('你们一致的地方', 'Where you agree')}</h4>{list(shared)}</div>}
          {apart.length > 0 && <div><h4>{t('你们会争论的地方', 'Where you would argue')}</h4>{list(apart)}</div>}
        </div>
      </div>
    </article>
  );
}

export default function Report({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const [ready, setReady] = useState(false);
  const [shared, setShared] = useState<Result | null>(null);
  const [history, setHistory] = useState<Record_[]>([]);
  const [copied, setCopied] = useState('');
  const latest = history[history.length - 1];

  useEffect(() => {
    const read = () => setShared(decode(location.hash.slice(1)));
    read();
    setHistory(loadHistory());
    setReady(true);
    addEventListener('hashchange', read);
    return () => removeEventListener('hashchange', read);
  }, []);

  const result = useMemo(() => shared ?? (latest ? score(latest.answers) : null), [shared, latest]);
  const matches = useMemo(() => (result ? rank(result) : []), [result]);
  const mine = useMemo(() => (result ? vectorFrom(result.profile) : []), [result]);

  if (!ready) return <div class="wrap section" />;
  if (!result) {
    return (
      <div class="wrap section stack">
        <h1>{t('还没有结果', 'No result yet')}</h1>
        <p class="lead">{t('这个浏览器里没有保存过评测。先完成一次评测，报告会出现在这里。', 'This browser has no saved test. Finish one and your report will appear here.')}</p>
        <a class="btn" href={url(lang, '/test/')}>{t('开始评测', 'Take the test')}</a>
      </div>
    );
  }

  const own = !shared && latest;
  const q = own ? quality(latest.answers, latest.form, latest.times) : null;
  const { type } = result;
  const text = (types as Record<string, Record<Lang, string[]>>)[type.code][lang];
  const family = familyOf(type.code);
  const active = tensions.filter((x) => x.when(result.profile, result.stances, own ? latest.answers : {})).slice(0, 4);
  const answered = own ? scenarios.filter((s) => typeof latest.answers[s.id] === 'string' && latest.answers[s.id] !== 'u') : [];
  const opposite = matches[matches.length - 1];
  const previous = own && history.length > 1 ? history[history.length - 2] : null;
  const before = previous ? score(previous.answers) : null;
  const flags = {
    run: t('有很长一段连续选择了同一个答案。', 'There is a long run of identical answers.'),
    bias: t('你几乎对所有陈述都偏向同一侧，包括互相对立的陈述。', 'You leaned the same way on nearly all statements, including opposing ones.'),
    pace: t('作答速度很快，可能来不及读完题目。', 'You answered very quickly, perhaps too fast to read each question.'),
    missing: t('有较多题目没有给出判断。', 'Many questions were left undecided.'),
  };
  const link = `${typeof location === 'undefined' ? '' : location.origin}${url(lang, '/result/')}#${encode(result)}`;

  const copy = async () => {
    try { await navigator.clipboard.writeText(link); setCopied(t('链接已复制', 'Link copied')); } catch { prompt(t('复制这个链接', 'Copy this link'), link); }
  };
  const save = async () => {
    const blob = await shareCard(result, matches, lang);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `NOEMA-${type.code}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  const erase = () => {
    if (!confirm(t('删除这个浏览器里的全部评测记录？删除后无法恢复。', 'Delete every saved test in this browser? This cannot be undone.'))) return;
    saveHistory([]);
    setHistory([]);
  };

  return (
    <div class="wrap">
      <section class="report-top">
        <div class="stack">
          {shared && <p class="notice small">{t('这是别人分享的结果。', 'This is a result someone shared.')} <a href={url(lang, '/test/')}>{t('测测我自己', 'Take the test yourself')}</a></p>}
          <p class="code" aria-label={type.code}>{[...type.code].map((l, i) => <span class={type.unclear.includes(axes[i].id) ? 'dim' : ''}>{l}</span>)}</p>
          <h1 style={{ fontSize: 'clamp(2rem,4.6vw,3.3rem)' }}>{text[0]}</h1>
          <p class="lead" style={{ color: 'inherit' }}>{text[1]}</p>
          {type.unclear.length > 0 && (
            <p class="muted small measure">
              {t(`颜色较浅的字母还不确定（${type.unclear.map((a) => axisById[a].name.zh).join('、')}）。换一天作答，你也可能得到 ${type.runnerUp}。`, `The paler letters are uncertain (${type.unclear.map((a) => axisById[a].name.en).join(', ')}). On another day you might come out as ${type.runnerUp}.`)}
            </p>
          )}
          <div class="row noprint">
            <button class="btn" type="button" onClick={save}>{t('保存结果卡片', 'Save result card')}</button>
            <button class="btn line" type="button" onClick={copy}>{t('复制分享链接', 'Copy share link')}</button>
            <button class="plain" type="button" onClick={() => print()}>{t('打印或存为 PDF', 'Print or save as PDF')}</button>
          </div>
          <p class="small muted" role="status">{copied}</p>
        </div>
        <figure class="big-print">
          <Canvas values={mine} label={t('你的思纹', 'Your thought print')} />
          {axes.map((a, i) => {
            const angle = (i / axes.length) * Math.PI * 2 - Math.PI / 2;
            return <span style={{ left: `${50 + Math.cos(angle) * 48}%`, top: `${50 + Math.sin(angle) * 48}%` }}>{a.name[lang]}</span>;
          })}
        </figure>
      </section>

      {q && q.flags.length > 0 && (
        <div class="notice stack" style={{ gap: '0.4rem' }}>
          <strong>{t('这次结果的可信度较低', 'Treat this result with caution')}</strong>
          {q.flags.map((f) => <span>{flags[f]}</span>)}
        </div>
      )}

      <section class="section" style={{ paddingBottom: 0 }}>
        <h2>{t('与你思路最接近的哲学家', 'The philosophers who think most like you')}</h2>
        <p class="lead" style={{ margin: '1rem 0 0.75rem' }}>{t('根据九个维度的位置，以及你在自由意志和道德问题上选择的立场计算。文字是该哲学家在这一点上的主张。', 'Computed from your position on nine dimensions and your stated views on free will and ethics. The notes give each philosopher’s own position.')}</p>
        <p class="small muted" style={{ marginBottom: '2rem' }}><i class="key" style={{ background: 'var(--cobalt)' }} />{t('哲学家的思纹', 'Their thought print')} &nbsp; <i class="key" style={{ background: 'var(--seal)' }} />{t('你的轮廓', 'Your outline')}</p>
        {matches.slice(0, 3).map((m) => <MatchBlock key={m.philosopher.slug} m={m} result={result} lang={lang} />)}
        <details style={{ borderTop: '1px solid var(--line)' }}>
          <summary>{t(`查看全部 ${matches.length} 位的排序`, `See all ${matches.length} in order`)}</summary>
          <ol class="rank small">{matches.map((m) => <li><a href={url(lang, `/philosophers/${m.philosopher.slug}/`)}>{m.philosopher.name[lang]}</a><span>{fit(m.similarity)}</span></li>)}</ol>
        </details>
      </section>

      <section class="section" style={{ paddingBottom: 0 }}>
        <h2>{t('最值得你读的对手', 'The opponent most worth reading')}</h2>
        <p class="lead" style={{ margin: '1rem 0 2rem' }}>{t('与你分歧最大的人，往往最能检验你的理由。', 'The thinker furthest from you is often the best test of your reasons.')}</p>
        <MatchBlock m={opposite} result={result} lang={lang} against />
      </section>

      <section class="section" style={{ paddingBottom: 0 }}>
        <h2>{t('你的九个维度', 'Your nine dimensions')}</h2>
        <p class="lead" style={{ margin: '1rem 0 2rem' }}>{t('圆点是最可能的位置，色带是 80% 可信区间。色带跨过中线，说明倾向还不确定。', 'The dot marks your most likely position and the band an 80% interval. A band that crosses the centre means the lean is uncertain.')}</p>
        {axes.map((a) => {
          const s = result.scores[a.id];
          const lo = Math.max(-1, s.mean - Z80 * s.sd);
          const hi = Math.min(1, s.mean + Z80 * s.sd);
          return (
            <div class="axis" key={a.id}>
              <div>
                <h3>{a.name[lang]}</h3>
                <p class="muted">{strength(s, lang)}</p>
                <div class="ends small" style={{ marginTop: '1rem' }}>
                  <span class={level(s) === 0 ? 'on' : ''}>{a.poles[0][lang]}</span><span class={level(s) === 2 ? 'on' : ''}>{a.poles[1][lang]}</span>
                </div>
                <div class="track" role="img" aria-label={t(`位置 ${toIndex(s.mean)}，区间 ${toIndex(lo)} 到 ${toIndex(hi)}，0 为${a.poles[0].zh}，100 为${a.poles[1].zh}`, `Position ${toIndex(s.mean)}, interval ${toIndex(lo)} to ${toIndex(hi)}; 0 is ${a.poles[0].en}, 100 is ${a.poles[1].en}`)}>
                  <span class="band" style={{ left: `${(lo + 1) * 50}%`, width: `${(hi - lo) * 50}%` }} />
                  <span class="pt" style={{ left: `${(s.mean + 1) * 50}%` }} />
                </div>
              </div>
              <div class="stack" style={{ gap: '0.6rem' }}><p>{a.read[level(s)][lang]}</p><p class="small muted">{a.caveat[lang]}</p></div>
            </div>
          );
        })}
      </section>

      {active.length > 0 && (
        <section class="section" style={{ paddingBottom: 0 }}>
          <h2>{t('你的立场里有意思的张力', 'Productive tensions in your views')}</h2>
          <p class="lead" style={{ marginTop: '1rem' }}>{t('这些不是错误，而是哲学家真正争论过的地方。', 'These are not mistakes. They are places philosophers have really argued over.')}</p>
          <div class="cards">{active.map((x) => <div key={x.id}><h3>{x.title[lang]}</h3><p>{x.text[lang]}</p></div>)}</div>
        </section>
      )}

      {answered.length > 0 && own && (
        <section class="section" style={{ paddingBottom: 0 }}>
          <h2>{t('同样的问题，专业哲学家怎么答', 'How professional philosophers answered')}</h2>
          <p class="lead" style={{ marginTop: '1rem' }}>{t('数据来自 2020 年 PhilPapers 调查，1785 名哲学家参与。比例为“接受或倾向于”某一答案，余下的人给出了其他回答。红色是你的选择。', 'From the 2020 PhilPapers Survey of 1,785 philosophers. Figures show who accepts or leans toward each answer; the rest answered otherwise. Red marks your choice.')}</p>
          <div class="survey">
            {answered.map((s) => (
              <div key={s.id}>
                <h3>{s.title[lang]}</h3>
                {s.options.map((o) => (
                  <div class={`opt small${latest.answers[s.id] === o.id ? ' mine' : ''}`}>
                    <span>{o.label[lang].split(lang === 'zh' ? '：' : ':')[0]}</span><span>{Math.round(o.survey)}%</span>
                    <div class="meter"><i style={{ width: `${o.survey}%` }} /></div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </section>
      )}

      <section class="section" style={{ paddingBottom: 0 }}>
        <h2>{t(`你的家族：${family.name.zh}`, `Your family: ${family.name.en}`)}</h2>
        <p class="lead" style={{ marginTop: '1rem' }}>{family.essay[lang]}</p>
        <p style={{ marginTop: '1rem' }}><a href={url(lang, `/types/#${family.key}`)}>{t('查看全部 64 种类型', 'Browse all 64 types')}</a></p>
      </section>

      <section class="section" style={{ paddingBottom: 0 }}>
        <h2>{t('从这里读起', 'Where to start reading')}</h2>
        <div class="cards">
          {[...matches.slice(0, 3), opposite].map((m, i) => (
            <div key={m.philosopher.slug}>
              <h3>{m.philosopher.works[0][lang]}</h3>
              <p class="muted">{m.philosopher.name[lang]}{i === 3 ? t('，你的对手', ', your opponent') : ''}</p>
              <p><a href={m.philosopher.sepUrl} rel="noopener">{t('斯坦福哲学百科的相关条目（英文）', 'Related Stanford Encyclopedia entry')}</a></p>
            </div>
          ))}
        </div>
      </section>

      {own && q && (
        <section class="section noprint" style={{ paddingBottom: 0 }}>
          <h2>{t('这次作答', 'This attempt')}</h2>
          <p class="lead" style={{ marginTop: '1rem' }}>
            {t(`你回答了 ${q.answered} 题，其中 ${q.unsure} 题选择无法判断。`, `You answered ${q.answered} questions and marked ${q.unsure} as undecidable.`)}
            {before && t(` 与上一次相比，类型代码有 ${[...before.type.code].filter((l, i) => l === type.code[i]).length} 个字母相同（上次是 ${before.type.code}）。`, ` Compared with last time, ${[...before.type.code].filter((l, i) => l === type.code[i]).length} of 6 letters match (it was ${before.type.code}).`)}
            {!before && t('过几周再测一次，这里会显示两次结果的差别。', ' Take it again in a few weeks and this section will show what changed.')}
          </p>
          <div class="row" style={{ marginTop: '1.25rem' }}>
            <a class="btn line" href={url(lang, '/test/')}>{t('重新评测', 'Take it again')}</a>
            <button class="plain" type="button" onClick={erase}>{t('删除本机记录', 'Delete saved tests')}</button>
          </div>
        </section>
      )}
    </div>
  );
}
