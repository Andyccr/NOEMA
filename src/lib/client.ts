import { cssColor, paint } from './print';

/** Draw every canvas[data-print] when it comes into view, and again on theme or size changes. */
const canvases = [...document.querySelectorAll<HTMLCanvasElement>('canvas[data-print]')];
const visible = new Set<HTMLCanvasElement>();
const draw = (c: HTMLCanvasElement) => paint(c, c.dataset.print!.split(',').map(Number), { color: cssColor('--cobalt') });

const seen = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    const c = e.target as HTMLCanvasElement;
    visible.add(c);
    draw(c);
    seen.unobserve(c);
  }
}, { rootMargin: '300px' });
canvases.forEach((c) => seen.observe(c));

let timer = 0;
addEventListener('resize', () => {
  clearTimeout(timer);
  timer = window.setTimeout(() => visible.forEach(draw), 150);
});

const button = document.querySelector<HTMLButtonElement>('#theme')!;
const root = document.documentElement;
const label = () => { button.textContent = root.dataset.theme === 'dark' ? button.dataset.light! : button.dataset.dark!; };
label();
button.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('noema.theme', root.dataset.theme); } catch { /* not saved */ }
  label();
  visible.forEach(draw);
  dispatchEvent(new Event('noema:theme'));
});

/** Keep a shared result when switching language. */
const lang = document.querySelector<HTMLAnchorElement>('#lang')!;
lang.addEventListener('click', () => { lang.hash = location.hash; });
