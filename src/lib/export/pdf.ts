import fontkit from '@pdf-lib/fontkit';
import { closePath, lineTo, moveTo, PDFDocument, PDFString, popGraphicsState, pushGraphicsState, rgb, setLineJoin, setLineWidth, setStrokingColor, stroke, type PDFFont, type PDFPage } from 'pdf-lib';
import { A4, type Face, type Surface } from './surface';


const color = (hex: string) => rgb(...([1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]));
const r2 = (n: number) => Math.round(n * 100) / 100;

export class PdfSurface implements Surface {
  page!: PDFPage;
  private constructor(readonly doc: PDFDocument, private fonts: Record<Face, PDFFont>) {}

  static async create(files: Record<Face, ArrayBuffer>): Promise<PdfSurface> {
    const doc = await PDFDocument.create();
    doc.registerFontkit(fontkit);
    const [display, text] = await Promise.all([doc.embedFont(files.display, { subset: true }), doc.embedFont(files.text, { subset: true })]);
    return new PdfSurface(doc, { display, text });
  }
  addPage() { this.page = this.doc.addPage([A4.width, A4.height]); }
  private y(v: number) { return A4.height - v; }

  text(s: string, x: number, baseline: number, size: number, face: Face, c: string) {
    if (s) this.page.drawText(s, { x, y: this.y(baseline), size, font: this.fonts[face], color: color(c) });
  }
  measure(s: string, size: number, face: Face) { return this.fonts[face].widthOfTextAtSize(s, size); }
  line(x1: number, y1: number, x2: number, y2: number, thickness: number, c: string) {
    this.page.drawLine({ start: { x: x1, y: this.y(y1) }, end: { x: x2, y: this.y(y2) }, thickness, color: color(c) });
  }
  rect(x: number, y: number, width: number, height: number, c: string) { this.page.drawRectangle({ x, y: this.y(y + height), width, height, color: color(c) }); }
  dot(x: number, y: number, size: number, c: string) { this.page.drawCircle({ x, y: this.y(y), size, color: color(c) }); }
  path(points: [number, number][], width: number, c: string) {
    this.page.pushOperators(
      pushGraphicsState(), setStrokingColor(color(c)), setLineWidth(width), setLineJoin(1),
      ...points.map(([x, y], i) => (i ? lineTo : moveTo)(r2(x), r2(this.y(y)))),
      closePath(), stroke(), popGraphicsState(),
    );
  }
  link(x: number, y: number, w: number, h: number, href: string) {
    const { context } = this.doc;
    const annot = context.register(context.obj({
      Type: 'Annot', Subtype: 'Link', Rect: [x, this.y(y + h), x + w, this.y(y)], Border: [0, 0, 0],
      A: { Type: 'Action', S: 'URI', URI: PDFString.of(href) },
    }));
    this.page.node.addAnnot(annot);
  }
}
