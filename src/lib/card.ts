import types from '../data/types.json';
import { axes } from '../data/axes';
import type { Match } from './match';
import { drawPrint } from './print';
import type { Result } from './score';
import type { Lang } from './types';
import { vectorFrom } from './vector';

/** Portrait share image, 1080 x 1440. Always drawn in the light palette. */
export async function shareCard(result: Result, matches: Match[], lang: Lang): Promise<Blob> {
  const W = 1080;
  const H = 1440;
  const serif = '"Bodoni Moda","Noto Serif SC","Songti SC",serif';
  const sans = '"Hanken Grotesk","PingFang SC","Microsoft YaHei",sans-serif';
  const type = (types as Record<string, Record<Lang, string[]>>)[result.type.code][lang];
  const names = matches.slice(0, 3).map((m) => m.philosopher.name[lang]);
  await Promise.all([document.fonts.load(`600 60px "Bodoni Moda"`, 'N'), document.fonts.load(`600 60px "Noto Serif SC"`, type[0] + names.join(''))]);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#f2f5fa';
  c.fillRect(0, 0, W, H);
  drawPrint(c, 140, 120, 800, vectorFrom(result.profile), { color: '#1a3da3', width: 1.5, rings: 40 });

  const fitText = (text: string, font: (px: number) => string, px: number, max: number) => {
    let size = px;
    do { c.font = font(size); size -= 2; } while (c.measureText(text).width > max && size > 20);
  };
  c.fillStyle = '#0b1433';
  c.font = `600 40px ${serif}`;
  c.fillText('NOEMA', 80, 106);
  c.fillStyle = '#1a3da3';
  c.font = `600 118px ${serif}`;
  c.fillText(result.type.code, 74, 1084);
  c.fillStyle = '#0b1433';
  fitText(type[0], (s) => `600 ${s}px ${serif}`, 60, W - 160);
  c.fillText(type[0], 80, 1172);
  c.fillStyle = '#c2341f';
  c.fillRect(80, 1214, 72, 5);
  c.fillStyle = '#525d7e';
  c.font = `400 30px ${sans}`;
  c.fillText(lang === 'zh' ? '与我思路最接近的哲学家' : 'Philosophers who think most like me', 80, 1276);
  c.fillStyle = '#0b1433';
  const joined = names.join(lang === 'zh' ? '、' : ', ');
  fitText(joined, (s) => `600 ${s}px ${serif}`, 44, W - 160);
  c.fillText(joined, 80, 1338);
  c.fillStyle = '#525d7e';
  c.font = `400 25px ${sans}`;
  c.fillText('andyccr.github.io/NOEMA', 80, 1394);

  c.font = `400 24px ${sans}`;
  c.textAlign = 'center';
  axes.forEach((a, i) => {
    const angle = (i / axes.length) * Math.PI * 2 - Math.PI / 2;
    c.fillText(a.name[lang], 540 + Math.cos(angle) * 455, 528 + Math.sin(angle) * 455);
  });
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('canvas'))), 'image/png'));
}
