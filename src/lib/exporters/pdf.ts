import { jsPDF } from 'jspdf';
import type { DocModel } from './model';
import { downloadBlob } from './download';
import { toPdfSafe } from './text';

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN = 18;
const CONTENT_W = PAGE_W - MARGIN * 2;
const COLUMN_W = 100;
const BODY_BOTTOM = PAGE_H - 30;
const FOOTER_Y = PAGE_H - 24;
const FOOTER_LINE = 3.5;

type RGB = [number, number, number];
const PURPLE: RGB = [88, 28, 135];
const INK: RGB = [30, 41, 59];
const MUTED: RGB = [100, 116, 139];

export function buildPdf(model: DocModel): jsPDF {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  let y = 0;

  const ensure = (height: number) => {
    if (y + height > BODY_BOTTOM) {
      doc.addPage();
      y = MARGIN;
    }
  };

  const write = (
    text: string,
    opts: { size: number; style?: 'normal' | 'bold' | 'italic'; color?: RGB; lineHeight: number; gapAfter?: number },
  ) => {
    doc.setFont('helvetica', opts.style ?? 'normal');
    doc.setFontSize(opts.size);
    doc.setTextColor(...(opts.color ?? INK));
    const lines = doc.splitTextToSize(toPdfSafe(text), CONTENT_W) as string[];
    for (const line of lines) {
      ensure(opts.lineHeight);
      doc.text(line, MARGIN, y);
      y += opts.lineHeight;
    }
    y += opts.gapAfter ?? 0;
  };

  // Bandeau d'en-tête
  doc.setFillColor(...PURPLE);
  doc.rect(0, 0, PAGE_W, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(toPdfSafe(model.project), MARGIN, 13);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(toPdfSafe(model.subtitle), MARGIN, 22);
  y = 42;

  write(model.title, { size: 15, style: 'bold', color: PURPLE, lineHeight: 7, gapAfter: 2 });
  write(model.headline, { size: 10, style: 'italic', color: MUTED, lineHeight: 5, gapAfter: 6 });

  if (model.provisional) {
    write('Lecture provisoire : certaines phrases ne sont pas encore définitives.', {
      size: 9, style: 'italic', color: [180, 83, 9], lineHeight: 5, gapAfter: 4,
    });
  }

  for (const section of model.sections) {
    ensure(20);
    const heading =
      section.score === undefined ? section.title : `${section.title} : ${section.score} %`;
    write(heading, {
      size: 11.5, style: 'bold', color: PURPLE, lineHeight: 6, gapAfter: 1,
    });
    write(section.text, { size: 10, lineHeight: 5, gapAfter: 5 });
  }

  ensure(20);
  write(model.conseilTitle, { size: 11.5, style: 'bold', color: PURPLE, lineHeight: 6, gapAfter: 1 });
  write(model.conseil, { size: 10, style: 'italic', lineHeight: 5 });

  // Pied de page : auteur à gauche, mention du développeur à droite, numérotation sous la mention
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);

    let leftY = FOOTER_Y;
    for (const line of model.footerLeft) {
      const wrapped = doc.splitTextToSize(toPdfSafe(line), COLUMN_W) as string[];
      for (const part of wrapped) {
        doc.text(part, MARGIN, leftY, { align: 'left' });
        leftY += FOOTER_LINE;
      }
    }

    let rightY = FOOTER_Y;
    for (const line of model.footerRight) {
      const wrapped = doc.splitTextToSize(toPdfSafe(line), COLUMN_W) as string[];
      for (const part of wrapped) {
        doc.text(part, PAGE_W - MARGIN, rightY, { align: 'right' });
        rightY += FOOTER_LINE;
      }
    }
    doc.text(`Page ${i} / ${pages}`, PAGE_W - MARGIN, rightY, { align: 'right' });
  }

  return doc;
}

export async function exportPdf(model: DocModel): Promise<void> {
  const blob = buildPdf(model).output('blob');
  downloadBlob(blob, `${model.fileBase}.pdf`);
}
