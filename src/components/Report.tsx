import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { axes, axisById } from '../data/axes';
import { voiceNote } from '../lib/export/note';
import { cssColor, paint } from '../lib/print';
import { quality, score, toIndex, type Result } from '../lib/score';
import { decode, encode, loadHistory, saveHistory, type Record_ } from '../lib/store';
import { contrasts, evidence, evidenceText, fit, level, strength, tell, type Story } from '../lib/story';
import type { Lang } from '../lib/types';
import { pick, url } from '../lib/url';
import { vectorFrom, vectorOf } from '../lib/vector';
import Export from './Export';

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

function MatchBlock({ index, story }: { index: number; story: Story }) {
  const { lang, result } = story;
  const t = pick(lang);
  const m = index < 0 ? story.opposite : story.matches[index];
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
          <span><span class="fit">{fit(m.similarity)}</span> <span class="small muted">{t('契合指数，50 表示无关', 'fit index, 50 means unrelated')}</span></span>
          {index >= 0 && <span class="small muted">{t(`把误差算进去重算 400 次，有 ${Math.round(m.stability * 100)}% 仍在前三`, `In the top three in ${Math.round(m.stability * 100)}% of 400 recalculations within your margin of error`)}</span>}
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

  const own = shared ? null : latest ?? null;
  const story = useMemo(() => {
    const result = shared ?? (latest ? score(latest.answers) : null);
    return result && tell(result, shared ? null : latest.answers, lang);
  }, [shared, latest]);
  const mine = useMemo(() => (story ? vectorFrom(story.result.profile) : []), [story]);

  if (!ready) return <div class="wrap section" />;
  if (!story) {
    return (
      <div class="wrap section stack">
        <h1>{t('还没有结果', 'No result yet')}</h1>
        <p class="lead">{t('这个浏览器里没有保存过评测。先完成一次评测，报告会出现在这里。', 'This browser has no saved test. Finish one and your report will appear here.')}</p>
        <a class="btn" href={url(lang, '/test/')}>{t('开始评测', 'Take the test')}</a>
      </div>
    );
  }

  const { result, matches } = story;
  const { type } = result;
  const q = own ? quality(own.answers, own.order, own.times) : null;
  const previous = own && history.length > 1 ? score(history[history.length - 2].answers) : null;
  const flags = {
    run: t('有很长一段连续选了同一个答案。', 'There is a long run of identical answers.'),
    bias: t('你对互相对立的说法也常常给出同样的态度。我们已经做了校正，但结果会粗一些。', 'You often took the same attitude to opposing statements. We corrected for it, but the result is rougher.'),
    pace: t('答得很快，可能有些题没来得及细看。', 'You went very fast and may have skimmed some questions.'),
    missing: t('不少题目选了无法判断，所以有些维度的依据比较少。', 'Many questions were left undecided, so some dimensions rest on little.'),
  };
  const link = `${location.origin}${url(lang, '/result/')}#${encode(result)}`;
  const day = (own ? new Date(own.at) : new Date()).toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' });

  const copy = async () => {
    try { await navigator.clipboard.writeText(link); setCopied(t('链接已复制', 'Link copied')); } catch { prompt(t('复制这个链接', 'Copy this link'), link); }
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
          <h1 style={{ fontSize: 'clamp(2rem,4.6vw,3.3rem)' }}>{story.name}</h1>
          <p class="lead" style={{ color: 'inherit' }}>{story.thesis}</p>
          {type.unclear.length > 0 && (
            <p class="muted small measure">
              {t(`浅色字母表示你在${type.unclear.map((a) => `“${axisById[a].name.zh}”`).join('、')}上还没有定下来。离你最近的另一个类型是 `, `Paler letters mark where you are still undecided: ${type.unclear.map((a) => axisById[a].name.en.toLowerCase()).join(', ')}. The next closest type is `)}
              <a href={url(lang, `/types/${type.runnerUp.toLowerCase()}/`)}>{type.runnerUp}</a>{t('。', '.')}
            </p>
          )}
          <div class="row noprint">
            <Export story={story} link={link} date={day} />
            <button class="plain" type="button" onClick={copy}>{t('复制分享链接', 'Copy share link')}</button>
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
          <strong>{t('读结果之前，请先看这里', 'Before you read on')}</strong>
          {q.flags.map((f) => <span>{flags[f]}</span>)}
        </div>
      )}

      <section class="section" style={{ paddingBottom: 0 }}>
        <h2>{t('与你思路最接近的哲学家', 'The philosophers who think most like you')}</h2>
        <p class="lead" style={{ margin: '1rem 0 0.75rem' }}>
          {result.focus.length > 0
            ? t(`比较了你们在九个维度上的位置，并加重了你最看重的${result.focus.map((a) => `“${axisById[a].name.zh}”`).join('、')}。`, `Based on where you both stand on nine dimensions, with extra weight on what matters most to you: ${result.focus.map((a) => axisById[a].name.en.toLowerCase()).join(', ')}.`)
            : t('比较了你们在九个维度上的位置。', 'Based on where you both stand on nine dimensions.')}
          {t('下面的文字是哲学家本人在这一点上的主张。', ' The notes give each philosopher’s own position.')}
        </p>
        <p class="small muted" style={{ marginBottom: '2rem' }}><i class="key" style={{ background: 'var(--cobalt)' }} />{t('哲学家的思纹', 'Their thought print')} &nbsp; <i class="key" style={{ background: 'var(--seal)' }} />{t('你的轮廓', 'Your outline')}</p>
        {[0, 1, 2].map((i) => <MatchBlock key={matches[i].philosopher.slug} index={i} story={story} />)}
        <details style={{ borderTop: '1px solid var(--line)' }}>
          <summary>{t(`查看全部 ${matches.length} 位的排序`, `See all ${matches.length} in order`)}</summary>
          <ol class="rank small">{matches.map((m) => <li><a href={url(lang, `/philosophers/${m.philosopher.slug}/`)}>{m.philosopher.name[lang]}</a><span>{fit(m.similarity)}</span></li>)}</ol>
        </details>
      </section>

      {story.voice && (
        <section class="section" style={{ paddingBottom: 0 }}>
          <h2>{t('你盲选的一段话', 'The words you picked blind')}</h2>
          <blockquote class="quote">{story.voice.text}</blockquote>
          <p class="lead">{voiceNote(story.voice, lang)}</p>
        </section>
      )}

      <section class="section" style={{ paddingBottom: 0 }}>
        <h2>{t('最值得你读的对手', 'The opponent most worth reading')}</h2>
        <p class="lead" style={{ margin: '1rem 0 2rem' }}>{t('与你分歧最大的人，往往最能检验你的理由。', 'The thinker furthest from you is often the best test of your reasons.')}</p>
        <MatchBlock index={-1} story={story} />
      </section>

      <section class="section" style={{ paddingBottom: 0 }}>
        <h2>{t('你的九个维度', 'Your nine dimensions')}</h2>
        <p class="lead" style={{ margin: '1rem 0 2rem' }}>{t('红点是最可能的位置，色带是 80% 可信区间。色带跨过中线，说明这一项还没有定下来。', 'The red dot is your most likely position and the band an 80% interval. If the band crosses the centre, the matter is not settled.')}</p>
        {axes.map((a) => {
          const s = result.scores[a.id];
          const lo = Math.max(-1, s.mean - Z80 * s.sd);
          const hi = Math.min(1, s.mean + Z80 * s.sd);
          const why = own ? evidence(own.answers, s, lang) : null;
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
              <div class="stack" style={{ gap: '0.75rem' }}>
                <p>{a.read[level(s)][lang]}</p>
                <p class="probe">{a.probe[level(s)][lang]}</p>
                {why && why.pushed.length + why.pulled.length > 0 && (
                  <details class="proof small">
                    <summary>{t('依据你的哪些回答', 'Which answers led here')}</summary>
                    <ul>
                      {why.pushed.map((e) => <li>{evidenceText(e, lang)}</li>)}
                      {why.pulled.map((e) => <li>{t('但', 'But: ')}{evidenceText(e, lang)}</li>)}
                    </ul>
                  </details>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {story.tensions.length > 0 && (
        <section class="section" style={{ paddingBottom: 0 }}>
          <h2>{t('你的立场里有意思的张力', 'Productive tensions in your views')}</h2>
          <p class="lead" style={{ marginTop: '1rem' }}>{t('这些不是错误，而是哲学家真正争论过的地方。', 'These are not mistakes. They are places philosophers have really argued over.')}</p>
          <div class="cards">{story.tensions.map((x) => <div key={x.id}><h3>{x.title[lang]}</h3><p>{x.text[lang]}</p></div>)}</div>
        </section>
      )}

      {story.survey.length > 0 && own && (
        <section class="section" style={{ paddingBottom: 0 }}>
          <h2>{t('同样的问题，专业哲学家怎么答', 'How professional philosophers answered')}</h2>
          <p class="lead" style={{ marginTop: '1rem' }}>{t('数据来自 2020 年 PhilPapers 调查，1785 名哲学家参与。比例是接受或倾向于某一答案的人，其余的人给出了别的回答。红色是你的选择。', 'From the 2020 PhilPapers Survey of 1,785 philosophers. Figures show who accepts or leans toward each answer; the rest answered otherwise. Red marks your choice.')}</p>
          <div class="survey">
            {story.survey.map((s) => (
              <div key={s.id}>
                <h3>{s.title[lang]}</h3>
                {s.options.map((o) => (
                  <div class={`opt small${own.answers[s.id] === o.id ? ' mine' : ''}`}>
                    <span>{o.term[lang]}</span><span>{Math.round(o.survey)}%</span>
                    <div class="meter"><i style={{ width: `${o.survey}%` }} /></div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </section>
      )}

      <section class="section" style={{ paddingBottom: 0 }}>
        <h2>{t(`你的家族：${story.family.name}`, `Your family: ${story.family.name}`)}</h2>
        <p class="lead" style={{ marginTop: '1rem' }}>{story.family.essay}</p>
        <p style={{ marginTop: '1rem' }}><a href={url(lang, `/types/#${story.family.key}`)}>{t('查看全部 64 种类型', 'Browse all 64 types')}</a></p>
      </section>

      <section class="section" style={{ paddingBottom: 0 }}>
        <h2>{t('从这里读起', 'Where to start reading')}</h2>
        <div class="cards">
          {[...matches.slice(0, 3), story.opposite].map((m, i) => (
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
            {q.unsure > 0
              ? t(`你回答了 ${q.answered} 题，其中 ${q.unsure} 题选了无法判断。`, `You answered ${q.answered} questions and marked ${q.unsure} as undecided.`)
              : t(`你回答了全部 ${q.answered} 题。`, `You answered all ${q.answered} questions.`)}
            {previous
              ? t(`上一次你是 ${previous.type.code}，六个字母中有 ${[...previous.type.code].filter((l, i) => l === type.code[i]).length} 个相同。`, ` Last time you were ${previous.type.code}, and ${[...previous.type.code].filter((l, i) => l === type.code[i]).length} of the six letters match.`)
              : t('过几周再测一次，这里会显示你的想法有没有变化。', ' Take it again in a few weeks and see here whether your views have moved.')}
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
