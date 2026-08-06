// lib/reports/word.ts
import { Document, Packer, Paragraph, Table, TableRow, TableCell, TextRun, WidthType, HeadingLevel, BorderStyle } from 'docx';
import { getFichesCompletes, aplatirFiche } from './formatter';

export async function generateFamilyWord(): Promise<Buffer> {
  const { fiches, nomBranche } = await getFichesCompletes();
  const rows = fiches.map((f) => aplatirFiche(f, nomBranche, fiches));

  const tableRows: TableRow[] = [];

  if (rows.length > 0) {
    const headers = ['Nom', 'Prénoms', 'Sexe', 'Descendance', 'Lignée', 'Père', 'Mère', 'Téléphone', 'Ville'];
    
    // Header Row
    tableRows.push(
      new TableRow({
        tableHeader: true,
        children: headers.map(
          (h) =>
            new TableCell({
              shading: { fill: '1B4332' },
              children: [
                new Paragraph({
                  children: [new TextRun({ text: h, bold: true, color: 'FFFFFF', size: 18 })],
                }),
              ],
            })
        ),
      })
    );

    // Data Rows
    rows.forEach((r, idx) => {
      tableRows.push(
        new TableRow({
          children: headers.map(
            (h) =>
              new TableCell({
                shading: idx % 2 === 1 ? { fill: 'F9FAFB' } : undefined,
                children: [
                  new Paragraph({
                    children: [new TextRun({ text: String(r[h] ?? ''), size: 16 })],
                  }),
                ],
              })
          ),
        })
      );
    });
  }

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            text: 'GÉNÉALOGIE FAMILLE TAMENDJONG',
            heading: HeadingLevel.HEADING_1,
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `Registre Général des Descendants (${fiches.length} fiches) — Bagangté 2026`,
                italics: true,
                color: '6B7280',
              }),
            ],
          }),
          new Paragraph({ text: '' }), // spacing
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: tableRows,
          }),
        ],
      },
    ],
  });

  return await Packer.toBuffer(doc);
}
