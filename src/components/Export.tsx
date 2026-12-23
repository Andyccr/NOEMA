import { useEffect, useRef, useState } from 'preact/hooks';
import type { ImageKind } from '../lib/export';
import type { Story } from '../lib/story';
import { pick } from '../lib/url';

type Shot = { blob: Blob; url: string };

function download(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

export default function Export({ story, link, date }: { story: Story; link: string; date: string }) {
  const t = pick(story.lang);
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<ImageKind>('light');
  const [shots, setShots] = useState<Partial<Record<ImageKind, Shot>>>({});
  const [state, setState] = useState<'idle' | 'pdf' | 'failed'>('idle');
  const code = story.result.type.code;
  const shot = shots[kind];
  const kinds: [ImageKind, string][] = [['light', t('浅色卡片', 'Light card')], ['cobalt', t('深色卡片', 'Dark card')], ['long', t('长图报告', 'Long image')]];

  useEffect(() => { setShots({}); }, [story]);
  useEffect(() => {
    if (!open || shots[kind]) return;
    let live = true;
    setState('idle');
    import('../lib/export')
      .then((m) => m.image(kind, story, link))
      .then((blob) => { if (live) setShots((s) => ({ ...s, [kind]: { blob, url: URL.createObjectURL(blob) } })); })
      .catch(() => { if (live) setState('failed'); });
    return () => { live = false; };
  }, [open, kind, story]);

  const show = () => { setOpen(true); dialog.current?.showModal(); };
  const makePdf = async () => {
    setState('pdf');
    try {
      const m = await import('../lib/export');
      download(await m.pdf(story, link, date), `NOEMA-${code}.pdf`);
      setState('idle');
    } catch { setState('failed'); }
  };
  const file = shot && new File([shot.blob], `NOEMA-${code}-${kind}.png`, { type: 'image/png' });
  const canShare = file && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] }) && matchMedia('(pointer: coarse)').matches;

  return (
    <>
      <button class="btn" type="button" onClick={show}>{t('保存图片', 'Save as image')}</button>
      <button class="btn line" type="button" onClick={makePdf} disabled={state === 'pdf'}>{state === 'pdf' ? t('正在生成 PDF', 'Making the PDF') : t('下载 PDF 报告', 'Download PDF report')}</button>
      {state === 'failed' && <p class="small" role="alert" style={{ width: '100%' }}>{t('没有生成成功，多半是字体没有加载完。检查网络后再试一次。', 'That did not work, most likely because the fonts did not finish loading. Check your connection and try again.')}</p>}
      <dialog ref={dialog} class="sheet" onClose={() => setOpen(false)} onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }} aria-label={t('保存图片', 'Save as image')}>
        <div class="sheet-in">
          <div class="tabs" role="tablist">
            {kinds.map(([k, label]) => <button type="button" role="tab" aria-selected={k === kind} onClick={() => setKind(k)}>{label}</button>)}
          </div>
          <div class="preview" data-kind={kind}>
            {shot ? <img src={shot.url} alt={t(`${story.name} ${code} 的结果图片`, `Result image for ${story.name}, ${code}`)} /> : <p class="muted" role="status">{state === 'failed' ? t('图片没有生成成功，请关闭后再试。', 'The image could not be made. Close this and try again.') : t('正在生成图片', 'Making the image')}</p>}
          </div>
          <div class="row">
            <button class="btn" type="button" disabled={!shot} onClick={() => shot && download(shot.blob, `NOEMA-${code}-${kind}.png`)}>{t('保存', 'Save')}</button>
            {canShare && <button class="btn line" type="button" onClick={() => { navigator.share({ files: [file] }).catch(() => {}); }}>{t('分享', 'Share')}</button>}
            <span class="small muted touch">{t('也可以长按图片保存', 'You can also press and hold the image')}</span>
            <button type="button" class="plain close" onClick={() => dialog.current?.close()}>{t('关闭', 'Close')}</button>
          </div>
        </div>
      </dialog>
    </>
  );
}
