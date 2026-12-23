import qrcode from 'qrcode-generator';
import { axes, axisById } from '../../data/axes';
import type { Philosopher } from '../../data/philosophers';
import { ring } from '../print';
import { contrasts, evidence, evidenceText, fit, level, strength, type Story } from '../story';
import { vectorFrom, vectorOf } from '../vector';
import type { PdfSurface } from './pdf';
import { voiceNote } from './note';
import { A4, COBALT, LIGHT, mix, WHITE, wrap, type Face, type Palette, type Surface } from './surface';

const Z80 = 1.2816;
const L = (s: Story) => (zh: string, en: string) => (s.lang === 'zh' ? zh : en);

/* Building blocks ------------------------------------------------------- */

export function drawPrint(s: Surface, cx: number, cy: number, size: number, values: number[], p: Palette, o: { rings?: number; width?: number; overlay?: number[]; steps?: number } = {}) {
  const rings = o.rings ?? 30;
  const steps = o.steps ?? 220;
  const at = (v: number[], t: number) => ring(v, t, 0, steps).map(([x, y]) => [cx + (x * size) / 2, cy + (y * size) / 2] as [number, number]);
  for (let i = 1; i <= rings; i++) {
    const t = i / rings;
    s.path(at(values, t), (o.width ?? 0.6) * (i === rings ? 1.9 : 1), mix(p.main, p.paper, 0.4 + 0.6 * t));
  }
  if (o.overlay) s.path(at(o.overlay, 1), (o.width ?? 0.6) * 2.4, p.mark);
}

function labels(s: Surface, cx: number, cy: number, r: number, size: number, story: Story, p: Palette) {
  axes.forEach((a, i) => {
    const angle = (i / axes.length) * Math.PI * 2 - Math.PI / 2;
    const w = s.measure(a.name[story.lang], size, 'text');
    // Labels grow away from the figure, so a long word never runs into it.
    const shift = Math.cos(angle) < -0.25 ? w : Math.cos(angle) > 0.25 ? 0 : w / 2;
    s.text(a.name[story.lang], cx + Math.cos(angle) * r - shift, cy + Math.sin(angle) * r + size * 0.35, size, 'text', p.muted);
  });
}

function qr(s: Surface, x: number, y: number, size: number, text: string, dark: string, light: string) {
  // The share code is all digits, so it gets the compact numeric mode and the symbol stays coarse.
  const cut = text.indexOf('#') + 1;
  const code = qrcode(0, 'M');
  code.addData(text.slice(0, cut), 'Byte');
  code.addData(text.slice(cut), 'Numeric');
  code.make();
  const n = code.getModuleCount();
  // Whole pixels at the 2x image scale keep the edges sharp when the picture is recompressed.
  const m = Math.floor((size * 2) / (n + 6)) / 2;
  const side = m * (n + 6);
  x += size - side;
  s.rect(x, y, side, side, light);
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!code.isDark(r, c)) continue;
      let run = 1;
      while (c + run < n && code.isDark(r, c + run)) run += 1;
      s.rect(x + (c + 3) * m, y + (r + 3) * m, m * run, m, dark);
      c += run;
    }
  }
}

function codeWord(s: Surface, x: number, y: number, size: number, story: Story, p: Palette) {
  let at = x;
  [...story.result.type.code].forEach((letter, i) => {
    s.text(letter, at, y, size, 'display', story.result.type.unclear.includes(axes[i].id) ? mix(p.main, p.paper, 0.45) : p.main);
    at += s.measure(letter, size, 'display') + size * 0.03;
  });
  return at - x;
}

/** Largest size at or below `size` that keeps the text on one line. */
const shrink = (s: Surface, text: string, size: number, face: Face, width: number): number => Math.min(size, (size * width) / Math.max(1, s.measure(text, size, face)));

/** A vertical cursor. On paper it starts a new page when a block does not fit. */
class Flow {
  y: number;
  constructor(readonly s: Surface, readonly p: Palette, readonly x: number, readonly width: number, private top: number, private bottom: number, private turn?: () => void) { this.y = top; }
  need(height: number) {
    if (this.turn && this.y + height > this.bottom) { this.turn(); this.y = this.top; }
  }
  para(text: string, size: number, o: { face?: Face; color?: string; x?: number; width?: number; lead?: number } = {}) {
    const face = o.face ?? 'text';
    const lead = size * (o.lead ?? 1.65);
    for (const line of wrap(this.s, text, size, face, o.width ?? this.width)) {
      this.s.text(line, o.x ?? this.x, this.y + size * 0.88 + (lead - size) / 2, size, face, o.color ?? this.p.ink);
      this.y += lead;
    }
  }
  height(text: string, size: number, width: number, face: Face = 'text', lead = 1.65) { return wrap(this.s, text, size, face, width).length * size * lead; }
  heading(text: string, size: number) { this.para(text, size, { face: 'display', lead: 1.3 }); }
  rule(gap = 0) { this.s.line(this.x, this.y, this.x + this.width, this.y, 0.6, this.p.line); this.y += gap; }
}

function track(s: Surface, x: number, y: number, w: number, story: Story, axis: (typeof axes)[number], p: Palette, k = 1) {
  const score = story.result.scores[axis.id];
  const at = (v: number) => x + ((Math.max(-1, Math.min(1, v)) + 1) / 2) * w;
  s.line(x, y, x + w, y, 0.7 * k, p.muted);
  s.line(x + w / 2, y - 4 * k, x + w / 2, y + 4 * k, 0.7 * k, p.muted);
  const lo = at(score.mean - Z80 * score.sd);
  const hi = at(score.mean + Z80 * score.sd);
  s.rect(lo, y - 2.6 * k, hi - lo, 5.2 * k, p.wash);
  s.dot(at(score.mean), y, 4 * k, p.mark);
}

function poles(s: Surface, x: number, y: number, w: number, size: number, story: Story, axis: (typeof axes)[number], p: Palette) {
  const on = level(story.result.scores[axis.id]);
  const right = axis.poles[1][story.lang];
  s.text(axis.poles[0][story.lang], x, y, size, 'text', on === 0 ? p.main : p.muted);
  s.text(right, x + w - s.measure(right, size, 'text'), y, size, 'text', on === 2 ? p.main : p.muted);
}

function sides(story: Story, p: Philosopher) {
  const { shared, apart } = contrasts(story.result.profile, p);
  return [
    [L(story)('你们一致的地方', 'Where you agree'), shared] as const,
    [L(story)('你们会争论的地方', 'Where you would argue'), apart] as const,
  ].filter(([, rows]) => rows.length);
}

function thinker(f: Flow, story: Story, index: number, size: { print: number; name: number; body: number; small: number }, rows: number, ruled = 0) {
  const { s, p } = f;
  const m = index < 0 ? story.opposite : story.matches[index];
  const who = m.philosopher;
  const gap = size.print * 0.17;
  const left = f.x + size.print + gap;
  const width = f.width - size.print - gap;
  const groups = sides(story, who);
  const half = (width - gap) / 2;
  const column = (list: (typeof groups)[number][1]) => list.slice(0, rows).reduce((h, c) => h + size.body * 1.75 + f.height(who.positions[c.axis]!.evidence[story.lang], size.small, half, 'text', 1.55) + size.small * 0.4, size.body * 2);
  const height = size.name * 1.4 + size.small * 1.9 + f.height(who.line[story.lang], size.body, width) + size.body * 0.9 + Math.max(0, ...groups.map(([, r]) => column(r)));
  const before = f.y;
  f.need(ruled + Math.max(height, size.print) + size.body);
  if (ruled && f.y === before) f.rule(ruled);
  const top = f.y;
  drawPrint(s, f.x + size.print / 2, top + size.print / 2, size.print, vectorOf(who), p, { rings: 17, width: size.print / 260, overlay: vectorFrom(story.result.profile), steps: 160 });

  const score = String(fit(m.similarity));
  const scoreSize = size.name * 1.25;
  s.text(score, f.x + f.width - s.measure(score, scoreSize, 'display'), top + scoreSize * 0.86, scoreSize, 'display', p.main);
  const name = who.name[story.lang];
  const nameSize = shrink(s, name, size.name, 'display', width - scoreSize * 1.6);
  s.text(name, left, top + size.name, nameSize, 'display', p.ink);
  f.y = top + size.name * 1.4;
  f.para(`${who.school[story.lang]}${L(story)('，', ', ')}${who.years[story.lang]}`, size.small, { x: left, width: width - scoreSize * 1.6, color: p.muted, lead: 1.6 });
  f.y += size.small * 0.3;
  f.para(who.line[story.lang], size.body, { x: left, width });
  f.y += size.body * 0.6;
  const start = f.y;
  let end = f.y;
  groups.forEach(([title, list], i) => {
    f.y = start;
    const x = left + i * (half + gap);
    f.para(title, size.small, { x, width: half, color: p.main });
    for (const c of list.slice(0, rows)) {
      f.para(axisById[c.axis].name[story.lang], size.body, { x, width: half, face: 'display', lead: 1.6 });
      f.para(who.positions[c.axis]!.evidence[story.lang], size.small, { x, width: half, lead: 1.55 });
      f.y += size.small * 0.4;
    }
    end = Math.max(end, f.y);
  });
  f.y = Math.max(end, top + size.print) + size.body;
}

/* Share card: 540 x 720 units ------------------------------------------- */

export const CARD = { width: 540, height: 720 };

export function card(s: Surface, story: Story, link: string, dark: boolean) {
  const p = dark ? COBALT : LIGHT;
  const t = L(story);
  s.rect(0, 0, CARD.width, CARD.height, p.paper);
  s.text('NOEMA', 36, 53, 20, 'display', p.ink);
  const tag = t('哲学立场评测', 'A test of philosophical stance');
  s.text(tag, 504 - s.measure(tag, 11.5, 'text'), 51, 11.5, 'text', p.muted);
  drawPrint(s, 270, 246, 362, vectorFrom(story.result.profile), p, { rings: 40, width: 0.72, steps: 360 });
  labels(s, 270, 246, 184, 10.5, story, p);
  codeWord(s, 35, 486, 56, story, p);
  s.text(story.name, 36, 524, shrink(s, story.name, 28, 'display', 468), 'display', p.ink);
  let y = 551;
  for (const line of wrap(s, story.thesis, 12.5, 'text', 468)) { s.text(line, 36, y, 12.5, 'text', p.muted); y += 20.5; }
  s.line(36, 612, 504, 612, 0.7, p.line);
  s.text(t('与我思路最接近的哲学家', 'The philosophers who think most like me'), 36, 639, 11.5, 'text', p.muted);
  const names = story.matches.slice(0, 3).map((m) => m.philosopher.name[story.lang]);
  let row = 662;
  const joined = names.join(t('、', ', '));
  const nameSize = s.measure(joined, 17, 'display') <= 372 ? 17 : 15.5;
  const lines = wrap(s, joined, nameSize, 'display', 372);
  for (const line of lines.slice(0, 2)) { s.text(line, 36, row, nameSize, 'display', p.ink); row += 20; }
  s.text(t('扫码看完整报告，也测测你自己', 'Scan for the full result, then take it yourself'), 36, 700, 10.5, 'text', p.muted);
  qr(s, 426, 626, 78, link, '#0b1433', '#ffffff');
}

/* Long image: 540 units wide, any height -------------------------------- */

export const LONG_WIDTH = 540;

export function long(s: Surface, story: Story, link: string): number {
  const t = L(story);
  const x = 36;
  const w = LONG_WIDTH - x * 2;
  // Header
  const headHeight = 640 + wrap(s, story.thesis, 14, 'text', w).length * 24;
  s.rect(0, 0, LONG_WIDTH, headHeight, COBALT.paper);
  s.text('NOEMA', x, 53, 20, 'display', COBALT.ink);
  drawPrint(s, 270, 268, 384, vectorFrom(story.result.profile), COBALT, { rings: 42, width: 0.75, steps: 360 });
  labels(s, 270, 268, 196, 11, story, COBALT);
  codeWord(s, x - 1, 538, 64, story, COBALT);
  s.text(story.name, x, 584, shrink(s, story.name, 32, 'display', w), 'display', COBALT.ink);
  const head = new Flow(s, COBALT, x, w, 602, Infinity);
  head.para(story.thesis, 14, { color: COBALT.muted, lead: 24 / 14 });

  const f = new Flow(s, LIGHT, x, w, headHeight + 44, Infinity);
  f.heading(t('与你思路最接近的哲学家', 'The philosophers who think most like you'), 24);
  f.y += 18;
  for (const i of [0, 1, 2]) {
    thinker(f, story, i, { print: 116, name: 23, body: 13.5, small: 12 }, 2, i ? 20 : 0);
    f.y += 6;
  }
  f.y += 34;
  f.heading(t('最值得你读的对手', 'The opponent most worth reading'), 24);
  f.y += 18;
  thinker(f, story, -1, { print: 116, name: 23, body: 13.5, small: 12 }, 2);
  if (story.voice) {
    f.y += 34;
    f.heading(t('你盲选的一段话', 'The words you picked blind'), 24);
    f.y += 10;
    f.para(story.voice.text, 15.5, { face: 'display', lead: 1.7 });
    f.y += 4;
    f.para(voiceNote(story.voice, story.lang), 12.5, { color: LIGHT.muted });
  }
  f.y += 40;
  f.heading(t('你的九个维度', 'Your nine dimensions'), 24);
  f.y += 20;
  for (const a of axes) {
    s.text(a.name[story.lang], x, f.y + 14, 16, 'display', LIGHT.ink);
    const word = strength(story.result.scores[a.id], story.lang);
    s.text(word, x + w - s.measure(word, 12.5, 'text'), f.y + 13, 12.5, 'text', LIGHT.main);
    track(s, x, f.y + 33, w, story, a, LIGHT, 1.15);
    poles(s, x, f.y + 55, w, 11.5, story, a, LIGHT);
    f.y += 82;
  }
  if (story.tensions.length) {
    f.y += 24;
    f.heading(t('你的立场里有意思的张力', 'Productive tensions in your views'), 24);
    f.y += 14;
    for (const x_ of story.tensions.slice(0, 2)) {
      f.para(x_.title[story.lang], 16, { face: 'display', lead: 1.6 });
      f.para(x_.text[story.lang], 13.5);
      f.y += 14;
    }
  }
  // Footer
  f.y += 30;
  const foot = f.y;
  s.rect(0, foot, LONG_WIDTH, 146, COBALT.paper);
  qr(s, LONG_WIDTH - x - 98, foot + 24, 98, link, '#0b1433', '#ffffff');
  s.text(t('扫码打开这份报告', 'Scan to open this report'), x, foot + 70, 17, 'display', COBALT.ink);
  s.text('andyccr.com/NOEMA', x, foot + 94, 12.5, 'text', COBALT.muted);
  return foot + 146;
}

/* PDF report ------------------------------------------------------------ */

export function report(s: PdfSurface, story: Story, link: string, date: string): void {
  const t = L(story);
  const M = 54;
  const W = A4.width - M * 2;

  // Cover
  s.addPage();
  s.rect(0, 0, A4.width, A4.height, COBALT.paper);
  s.text('NOEMA', M, 74, 24, 'display', COBALT.ink);
  s.text(date, A4.width - M - s.measure(date, 10.5, 'text'), 72, 10.5, 'text', COBALT.muted);
  drawPrint(s, A4.width / 2, 330, 440, vectorFrom(story.result.profile), COBALT, { rings: 42, width: 0.7, steps: 300 });
  labels(s, A4.width / 2, 330, 224, 10.5, story, COBALT);
  codeWord(s, M - 1, 648, 66, story, COBALT);
  s.text(story.name, M, 694, shrink(s, story.name, 31, 'display', W), 'display', COBALT.ink);
  const cover = new Flow(s, COBALT, M, W * 0.86, 712, A4.height);
  cover.para(story.thesis, 12, { color: COBALT.muted });

  const p = WHITE;
  const f = new Flow(s, p, M, W, 56, A4.height - 58, () => s.addPage());
  const chapter = (title: string, lead?: string, room = 180) => {
    f.need(room);
    if (f.y > 57) f.y += 26;
    f.heading(title, 23);
    f.y += 5;
    if (lead) f.para(lead, 10.5, { color: p.muted, width: W * 0.86 });
    f.y += 16;
  };

  s.addPage();
  chapter(t('与你思路最接近的哲学家', 'The philosophers who think most like you'), t('蓝色是哲学家的思纹，红色轮廓是你。右侧数字是契合指数，50 表示无关。', 'Blue is the philosopher’s thought print and the red outline is yours. The number is the fit index, where 50 means unrelated.'));
  for (const i of [0, 1, 2]) {
    thinker(f, story, i, { print: 112, name: 20, body: 10.5, small: 9.5 }, 2, i ? 16 : 0);
  }
  chapter(t('最值得你读的对手', 'The opponent most worth reading'), t('与你分歧最大的人，往往最能检验你的理由。', 'The thinker furthest from you is often the best test of your reasons.'), 270);
  thinker(f, story, -1, { print: 118, name: 20, body: 10.5, small: 9.5 }, 3);
  if (story.voice) {
    chapter(t('你盲选的一段话', 'The words you picked blind'), undefined, 120);
    f.para(story.voice.text, 13, { face: 'display', lead: 1.7 });
    f.y += 4;
    f.para(voiceNote(story.voice, story.lang), 10, { color: p.muted });
  }

  s.addPage();
  f.y = 56;
  chapter(t('你的九个维度', 'Your nine dimensions'), t('红点是最可能的位置，色带是 80% 可信区间。色带跨过中线，说明这一项还没有定下来。', 'The red dot is your most likely position and the band an 80% interval. If the band crosses the centre, the matter is not settled.'));
  const left = W * 0.4;
  const rx = M + left + 26;
  const rw = W - left - 26;
  for (const a of axes) {
    const score = story.result.scores[a.id];
    const lines = story.answers ? evidence(story.answers, score, story.lang) : { pushed: [], pulled: [] };
    const proof = [...lines.pushed, ...lines.pulled].map((e) => evidenceText(e, story.lang));
    const lv = level(score);
    const height = f.height(a.read[lv][story.lang], 10, rw) + f.height(a.probe[lv][story.lang], 10, rw) + proof.reduce((h, e) => h + f.height(e, 9, rw, 'text', 1.55), 0) + 40;
    f.need(Math.max(height, 86));
    f.rule(14);
    const top = f.y;
    s.text(a.name[story.lang], M, top + 13, 15, 'display', p.ink);
    s.text(strength(score, story.lang), M, top + 30, 9.5, 'text', p.muted);
    track(s, M, top + 52, left, story, a, p);
    poles(s, M, top + 71, left, 9.5, story, a, p);
    f.para(a.read[lv][story.lang], 10, { x: rx, width: rw });
    f.y += 4;
    f.para(a.probe[lv][story.lang], 10, { x: rx, width: rw, color: p.main });
    if (proof.length) f.y += 4;
    for (const e of proof) f.para(e, 9, { x: rx, width: rw, color: p.muted, lead: 1.55 });
    f.y = Math.max(f.y, top + 78) + 14;
  }

  if (story.tensions.length) {
    chapter(t('你的立场里有意思的张力', 'Productive tensions in your views'), t('这些不是错误，而是哲学家真正争论过的地方。', 'These are not mistakes. They are places philosophers have really argued over.'));
    for (const x of story.tensions) {
      f.need(24 + f.height(x.text[story.lang], 10.5, W));
      f.para(x.title[story.lang], 13, { face: 'display', lead: 1.6 });
      f.para(x.text[story.lang], 10.5);
      f.y += 12;
    }
  }

  if (story.survey.length && story.answers) {
    chapter(t('同样的问题，专业哲学家怎么答', 'How professional philosophers answered'), t('2020 年 PhilPapers 调查，1785 名哲学家参与。比例为接受或倾向于某一答案的人，红色是你的选择。', '2020 PhilPapers Survey, 1,785 philosophers. Figures show who accepts or leans toward each answer. Red is your choice.'), 220);
    const cw = (W - 30) / 2;
    for (let i = 0; i < story.survey.length; i += 2) {
      const pair = story.survey.slice(i, i + 2);
      const h = 34 + Math.max(...pair.map((q) => q.options.length)) * 25;
      f.need(h);
      pair.forEach((q, k) => {
        const x = M + k * (cw + 30);
        s.text(q.title[story.lang], x, f.y + 12, 12.5, 'display', p.ink);
        q.options.forEach((o, n) => {
          const y = f.y + 32 + n * 25;
          const mine = story.answers![q.id] === o.id;
          const share = `${Math.round(o.survey)}%`;
          s.text(o.term[story.lang], x, y, 9.5, 'text', mine ? p.mark : p.ink);
          s.text(share, x + cw - s.measure(share, 9.5, 'text'), y, 9.5, 'text', mine ? p.mark : p.ink);
          s.rect(x, y + 5, cw, 3.6, '#e8edf7');
          s.rect(x, y + 5, (cw * o.survey) / 100, 3.6, mine ? p.mark : p.main);
        });
      });
      f.y += h;
    }
  }

  chapter(t('从这里读起', 'Where to start reading'), undefined, 210);
  const list = [...story.matches.slice(0, 3), story.opposite];
  for (const m of list) {
    const who = m.philosopher;
    f.need(40);
    f.rule(9);
    const title = who.works.slice(0, 2).map((x) => x[story.lang]).join(t('、', '; '));
    s.text(who.name[story.lang], M, f.y + 11, shrink(s, who.name[story.lang], 12, 'display', W * 0.3), 'display', p.ink);
    s.text(title, M + W * 0.34, f.y + 11, shrink(s, title, 10.5, 'text', W * 0.64), 'text', p.ink);
    f.y += 24;
  }
  f.need(110);
  f.y += 22;
  qr(s, M, f.y, 78, link, '#0b1433', '#ffffff');
  s.text(t('在线查看这份报告', 'View this report online'), M + 100, f.y + 38, 14, 'display', p.ink);
  s.text('andyccr.com/NOEMA', M + 100, f.y + 58, 10, 'text', p.main);
  s.link(M, f.y, 260, 86, link);

  const pages = s.doc.getPages();
  pages.forEach((page, i) => {
    if (i === 0) return;
    s.page = page;
    s.text(`NOEMA  ${story.result.type.code}`, M, A4.height - 32, 8.5, 'text', p.muted);
    const n = `${i + 1} / ${pages.length}`;
    s.text(n, A4.width - M - s.measure(n, 8.5, 'text'), A4.height - 32, 8.5, 'text', p.muted);
  });
}
