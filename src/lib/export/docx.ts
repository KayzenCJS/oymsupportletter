import {
  AlignmentType,
  BorderStyle,
  Document,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx'
import type { DocumentModel } from '../document'

const FONT = 'Tahoma'

function run(text: string, opts: { bold?: boolean; size?: number; italics?: boolean } = {}) {
  return new TextRun({
    text,
    font: FONT,
    size: opts.size ?? 23,
    bold: opts.bold,
    italics: opts.italics,
  })
}

function paragraph(
  text: string,
  opts: {
    bold?: boolean
    size?: number
    align?: (typeof AlignmentType)[keyof typeof AlignmentType]
    before?: number
    after?: number
    keepNext?: boolean
  } = {},
) {
  return new Paragraph({
    alignment: opts.align,
    spacing: { before: opts.before ?? 0, after: opts.after ?? 0, line: 276 },
    keepNext: opts.keepNext,
    children: text ? [run(text, { bold: opts.bold, size: opts.size })] : [],
  })
}

function signatureCell(signer: DocumentModel['signatures'][number]) {
  const line = new Paragraph({
    spacing: { after: 40 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 6, color: '000000', space: 1 },
    },
    children: [run('')],
  })
  return new TableCell({
    width: { size: 50, type: WidthType.PERCENTAGE },
    margins: { top: 0, bottom: 0, left: 160, right: 160 },
    children: [
      line,
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 20 },
        children: [run(signer.name || 'Nombre del responsable', { bold: true, size: 21 })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 0 },
        children: [run(signer.position, { size: 19 })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 0 },
        children: [run(signer.school, { size: 18 })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 0 },
        children: [run(signer.campus, { size: 18 })],
      }),
    ],
  })
}

export async function exportDocx(model: DocumentModel, filename: string) {
  const children: (Paragraph | Table)[] = []

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 100 },
      children: [run(model.header, { bold: true, size: 36 })],
    }),
  )
  if (model.contactLine) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 80 },
        children: [run(model.contactLine, { size: 16 })],
      }),
    )
  }

  children.push(paragraph(`${model.city},`, { before: 260, after: 0 }))
  children.push(paragraph(model.date, { after: 0 }))
  children.push(paragraph(model.code, { bold: true, after: 260 }))

  if (model.headerStyle === 'memo') {
    const memoRows: Array<[string, string[]]> = []
    memoRows.push([
      'Al',
      [
        model.recipientName,
        model.recipientPosition,
        model.recipientDepartment,
        model.recipientInstitution,
        'SU DESPACHO',
      ].filter(Boolean),
    ])
    if (model.attention) memoRows.push(['Atención', [model.attention]])
    if (model.via) memoRows.push(['Vía', [model.via]])
    if (model.showSenderLine && model.senderLine) memoRows.push(['De', [model.senderLine]])
    memoRows.push(['Asunto', [model.subject]])

    const table = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: {
        top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
        bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
        left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
        right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
        insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
        insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      },
      rows: memoRows.map(
        ([label, values]) =>
          new TableRow({
            children: [
              new TableCell({
                width: { size: 18, type: WidthType.PERCENTAGE },
                margins: { top: 40, bottom: 40, left: 0, right: 120 },
                children: [
                  new Paragraph({
                    spacing: { after: 0 },
                    children: [run(`${label}:`, { bold: true })],
                  }),
                ],
              }),
              new TableCell({
                width: { size: 82, type: WidthType.PERCENTAGE },
                margins: { top: 40, bottom: 40, left: 0, right: 0 },
                children: values.map(
                  (value, index) =>
                    new Paragraph({
                      spacing: { after: index === values.length - 1 ? 0 : 20 },
                      children: [run(value, { bold: label === 'Asunto' })],
                    }),
                ),
              }),
            ],
          }),
      ),
    })
    children.push(table)
    children.push(paragraph('', { after: 120 }))
  } else {
    children.push(paragraph(model.greeting, { after: 60 }))
    if (model.recipientName) children.push(paragraph(model.recipientName, { bold: true, after: 0 }))
    if (model.recipientPosition) children.push(paragraph(model.recipientPosition, { after: 0 }))
    if (model.recipientDepartment) children.push(paragraph(model.recipientDepartment, { after: 0 }))
    if (model.recipientInstitution) children.push(paragraph(model.recipientInstitution, { bold: true, after: 0 }))
    children.push(paragraph('SU DESPACHO.-', { after: 0 }))
    if (model.attention) children.push(paragraph(`Atención: ${model.attention}`, { after: 0 }))
    if (model.via) children.push(paragraph(`Vía: ${model.via}`, { after: 0 }))
    if (model.showSenderLine && model.senderLine) {
      children.push(paragraph(`De: ${model.senderLine}`, { after: 0 }))
    }
    children.push(paragraph(`Asunto: ${model.subject}`, { bold: true, before: 180, after: 120 }))
  }

  model.bodyParagraphs.forEach((bodyParagraph) => {
    children.push(
      paragraph(bodyParagraph, {
        align: AlignmentType.JUSTIFIED,
        after: 150,
      }),
    )
  })

  if (model.students.length) {
    children.push(paragraph('Relación de estudiantes:', { bold: true, before: 80, after: 60 }))
    const rows = model.students.map(
      (student, index) =>
        new TableRow({
          children: [
            new TableCell({
              width: { size: 7, type: WidthType.PERCENTAGE },
              margins: { top: 10, bottom: 10, left: 0, right: 60 },
              children: [new Paragraph({ spacing: { after: 0 }, children: [run(`${index + 1}.`)] })],
            }),
            new TableCell({
              width: { size: 63, type: WidthType.PERCENTAGE },
              margins: { top: 10, bottom: 10, left: 0, right: 60 },
              children: [new Paragraph({ spacing: { after: 0 }, children: [run(student.name)] })],
            }),
            new TableCell({
              width: { size: 30, type: WidthType.PERCENTAGE },
              margins: { top: 10, bottom: 10, left: 0, right: 0 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  spacing: { after: 0 },
                  children: [run(student.matricula)],
                }),
              ],
            }),
          ],
        }),
    )
    children.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: {
          top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
          bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
          left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
          right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
          insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
          insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
        },
        rows,
      }),
    )
  }

  if (model.legalLine) {
    children.push(
      paragraph(model.legalLine, {
        align: AlignmentType.JUSTIFIED,
        size: 20,
        before: 180,
        after: 160,
      }),
    )
  }

  children.push(paragraph('Atentamente,', { before: 220, after: 260, keepNext: true }))

  const signatures =
    model.signatures.length > 0
      ? model.signatures
      : [
          {
            id: 'placeholder',
            name: 'Nombre del responsable',
            position: 'Cargo',
            school: '',
            campus: model.campus,
          },
        ]

  children.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: {
        top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
        bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
        left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
        right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
        insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
        insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      },
      rows: [
        new TableRow({
          cantSplit: true,
          children: signatures.map((signer) => signatureCell(signer)),
        }),
      ],
    }),
  )

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: FONT, size: 23 },
          paragraph: { spacing: { line: 276 } },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 1077, right: 1247, bottom: 964, left: 1247 },
          },
        },
        children,
      },
    ],
  })

  const blob = await Packer.toBlob(doc)
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}
