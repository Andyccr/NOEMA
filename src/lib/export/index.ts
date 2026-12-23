import type { Story } from '../story';
import type { Lang } from '../types';
import { asset } from '../url';
import { CanvasSurface, DryRun } from './canvas';
import { card, CARD, long, LONG_WIDTH, report } from './layout';
import type { Face } from './surface';

/** Loaded on demand from the report page, so visitors who export nothing download none of it. */

let fonts: Promise<Record<Face, ArrayBuffer>> | null = null;

/** A page has one language, so one pair of fonts is enough. */
function load(lang: Lang): Promise<Record<Face, ArrayBuffer>> {
  fonts ??= (async () => {
    const get = async (url: string) => {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`font ${r.status}`);
      return r.arrayBuffer();
    };
    const [display, text] = await Promise.all([get(asset(`/fonts/export-${lang}-display.ttf`)), get(asset(`/fonts/export-${lang}-text.ttf`))]);
    for (const [name, data] of [['NOEMA Display', display], ['NOEMA Text', text]] as const) {
      document.fonts.add(await new FontFace(name, data.slice(0)).load());
    }
    return { display, text };
  })().catch((e) => { fonts = null; throw e; });
  return fonts;
}

const SCALE = 2;
function canvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const el = document.createElement('canvas');
  el.width = Math.round(width * SCALE);
  el.height = Math.round(height * SCALE);
  const c = el.getContext('2d')!;
  c.scale(SCALE, SCALE);
  return [el, c];
}
const png = (el: HTMLCanvasElement) => new Promise<Blob>((ok, fail) => el.toBlob((b) => (b ? ok(b) : fail(new Error('image'))), 'image/png'));

export type ImageKind = 'light' | 'cobalt' | 'long';

export async function image(kind: ImageKind, story: Story, link: string): Promise<Blob> {
  await load(story.lang);
  if (kind !== 'long') {
    const [el, c] = canvas(CARD.width, CARD.height);
    card(new CanvasSurface(c), story, link, kind === 'cobalt');
    return png(el);
  }
  const [, probe] = canvas(10, 10);
  const height = long(new DryRun(probe), story, link);
  const [el, c] = canvas(LONG_WIDTH, height);
  c.fillStyle = '#f2f5fa';
  c.fillRect(0, 0, LONG_WIDTH, height);
  long(new CanvasSurface(c), story, link);
  return png(el);
}

export async function pdf(story: Story, link: string, date: string): Promise<Blob> {
  const [files, { PdfSurface }] = await Promise.all([load(story.lang), import('./pdf')]);
  const s = await PdfSurface.create(files);
  s.doc.setTitle(`NOEMA ${story.result.type.code} ${story.name}`);
  s.doc.setCreator('NOEMA');
  s.doc.setProducer('NOEMA');
  s.doc.setLanguage(story.lang === 'zh' ? 'zh-Hans' : 'en');
  report(s, story, link, date);
  return new Blob([(await s.doc.save()) as BlobPart], { type: 'application/pdf' });
}
