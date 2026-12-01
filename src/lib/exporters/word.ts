import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  HeadingLevel,
  PageNumber,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import type { DocModel } from './model';
import { downloadBlob } from './download';

const PURPLE = '581C87';
const GREY = '64748B';
const AMBER = 'B45309';

const noBorder = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };

function footerParagraphs(lines: string[], align: (typeof AlignmentType)[keyof typeof AlignmentType]): Paragraph[] {
  return lines.map(
    (line) =>
      new Paragraph({
        alignment: align,
        children: [new TextRun({ text: line, size: 16, color: GREY })],
      }),
  );
}

function buildFooter(model: DocModel): Footer {
  const rightParagraphs = footerParagraphs(model.footerRight, AlignmentType.RIGHT);
  rightParagraphs.push(
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      children: [
        new TextRun({
          children: ['Page ', PageNumber.CURRENT, ' / ', PageNumber.TOTAL_PAGES],
          size: 16,
          color: GREY,
        }),
      ],
    }),
  );

  return new Footer({
    children: [
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: {
          top: noBorder,
          bottom: noBorder,
          left: noBorder,
          right: noBorder,
          insideHorizontal: noBorder,
          insideVertical: noBorder,
        },
        rows: [
          new TableRow({
            children: [
              new TableCell({
                width: { size: 60, type: WidthType.PERCENTAGE },
                children: footerParagraphs(model.footerLeft, AlignmentType.LEFT),
              }),
              new TableCell({
                width: { size: 40, type: WidthType.PERCENTAGE },
                children: rightParagraphs,
              }),
            ],
          }),
        ],
      }),
      new Paragraph({ children: [] }),
    ],
  });
}

export async function buildDocx(model: DocModel): Promise<Blob> {
  const body: Paragraph[] = [];

  body.push(
    new Paragraph({
      children: [new TextRun({ text: model.project, bold: true, size: 36, color: PURPLE })],
      spacing: { after: 60 },
    }),
    new Paragraph({
      children: [new TextRun({ text: model.subtitle, size: 20, color: GREY })],
      spacing: { after: 240 },
    }),
    new Paragraph({ text: model.title, heading: HeadingLevel.HEADING_1 }),
    new Paragraph({
      children: [new TextRun({ text: model.headline, italics: true, color: GREY })],
      spacing: { after: 200 },
    }),
  );

  if (model.provisional) {
    body.push(
      new Paragraph({
        children: [
          new TextRun({
            text: 'Lecture provisoire : certaines phrases ne sont pas encore définitives.',
            italics: true,
            color: AMBER,
          }),
        ],
        spacing: { after: 200 },
      }),
    );
  }

  for (const section of model.sections) {
    body.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: `${section.title} : ${section.score} %` })],
      }),
      new Paragraph({
        children: [new TextRun({ text: section.text })],
        spacing: { after: 200 },
      }),
    );
  }

  body.push(
    new Paragraph({ heading: HeadingLevel.HEADING_2, text: model.conseilTitle }),
    new Paragraph({
      children: [new TextRun({ text: model.conseil, italics: true })],
      spacing: { after: 400 },
    }),
  );

  const doc = new Document({
    creator: model.author,
    title: model.title,
    description: model.subtitle,
    styles: {
      default: { document: { run: { font: 'Calibri', size: 22 } } },
    },
    sections: [
      {
        properties: {},
        footers: {
          default: buildFooter(model),
        },
        children: body,
      },
    ],
  });

  return Packer.toBlob(doc);
}

export async function exportDocx(model: DocModel): Promise<void> {
  const blob = await buildDocx(model);
  downloadBlob(blob, `${model.fileBase}.docx`);
}
