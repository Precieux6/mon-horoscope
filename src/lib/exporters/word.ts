import {
  AlignmentType,
  Document,
  HeadingLevel,
  Packer,
  PageNumber,
  Paragraph,
  TextRun,
  Footer,
} from 'docx';
import type { DocModel } from './model';
import { downloadBlob } from './download';

const PURPLE = '581C87';
const GREY = '64748B';
const AMBER = 'B45309';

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

  for (const line of model.footer) {
    body.push(
      new Paragraph({
        children: [new TextRun({ text: line, size: 16, color: GREY })],
      }),
    );
  }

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
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    children: ['Page ', PageNumber.CURRENT, ' / ', PageNumber.TOTAL_PAGES],
                    size: 16,
                    color: GREY,
                  }),
                ],
              }),
            ],
          }),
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
