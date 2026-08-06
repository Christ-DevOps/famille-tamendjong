// lib/reports/excel.ts
import ExcelJS from 'exceljs';
import { getFichesCompletes, aplatirFiche } from './formatter';

export async function generateFamilyExcel(): Promise<Buffer> {
  const { fiches, nomBranche } = await getFichesCompletes();

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Famille Tamendjong';
  workbook.lastModifiedBy = 'Famille Tamendjong Admin';
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet('Membres');

  const rows = fiches.map((f) => aplatirFiche(f, nomBranche, fiches));
  if (rows.length > 0) {
    const headers = Object.keys(rows[0]);
    worksheet.columns = headers.map((header) => ({
      header,
      key: header,
      width: Math.max(header.length + 4, 15),
    }));

    rows.forEach((row) => {
      worksheet.addRow(row);
    });

    // Style Header Row
    const headerRow = worksheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: '1B4332' }, // Forest Green
    };
  }

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}
