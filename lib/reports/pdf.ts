// lib/reports/pdf.ts
import PDFDocument from 'pdfkit';
import { getFamilyStatistics } from './statistics';

export async function generateFamilyPDF(): Promise<Buffer> {
    const stats = await getFamilyStatistics();

    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({
            size: 'A4',
            margin: 40,
        });

        const buffers: Buffer[] = [];
        doc.on('data', (chunk) => buffers.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(buffers)));
        doc.on('error', (err) => reject(err));

        // --- COLORS ---
        const terracotta = '#A83226';
        const forestGreen = '#1B4332';
        const charcoal = '#1F2937';
        const lightGray = '#E5E7EB';

        // --- HEADER BANNER ---
        doc.rect(0, 0, doc.page.width, 90).fill(terracotta);

        doc.fillColor('#FFFFFF')
           .fontSize(20)
           .font('Helvetica-Bold')
           .text('GÉNÉALOGIE FAMILLE TAMENDJONG', 40, 25, { align: 'center' });

        doc.fontSize(11)
           .font('Helvetica')
           .text('Rapport des Descendants Inscrits — Bagangté 2026', 40, 55, { align: 'center' });

        doc.moveDown(4);

        // --- STATISTICAL SUMMARY BOXES ---
        const startY = 110;
        const boxWidth = 160;
        const boxHeight = 50;

        const totalMembres = stats?.totalMembres ?? 0;
        const totalBranches = stats?.branches?.length ?? 0;
        const totalPhotos = stats?.totalPhotos ?? 0;

        // Total Members Box
        doc.roundedRect(40, startY, boxWidth, boxHeight, 4).lineWidth(1).stroke(lightGray);
        doc.fillColor(terracotta).fontSize(16).font('Helvetica-Bold').text(`${totalMembres}`, 40, startY + 10, { width: boxWidth, align: 'center' });
        doc.fillColor(charcoal).fontSize(8).font('Helvetica').text('MEMBRES INSCRITS', 40, startY + 32, { width: boxWidth, align: 'center' });

        // Branches Box
        doc.roundedRect(215, startY, boxWidth, boxHeight, 4).lineWidth(1).stroke(lightGray);
        doc.fillColor(forestGreen).fontSize(16).font('Helvetica-Bold').text(`${totalBranches}`, 215, startY + 10, { width: boxWidth, align: 'center' });
        doc.fillColor(charcoal).fontSize(8).font('Helvetica').text('BRANCHES IDENTIFIÉES', 215, startY + 32, { width: boxWidth, align: 'center' });

        // Photos Box
        doc.roundedRect(390, startY, boxWidth, boxHeight, 4).lineWidth(1).stroke(lightGray);
        doc.fillColor(terracotta).fontSize(16).font('Helvetica-Bold').text(`${totalPhotos}`, 390, startY + 10, { width: boxWidth, align: 'center' });
        doc.fillColor(charcoal).fontSize(8).font('Helvetica').text('PHOTOS TÉLÉCHARGÉES', 390, startY + 32, { width: boxWidth, align: 'center' });

        // --- TABLE SECTION ---
        let currentY = 185;
        doc.fillColor(forestGreen).fontSize(13).font('Helvetica-Bold').text('Registre Général', 40, currentY);
        currentY += 20;

        // Table Header Row
        doc.rect(40, currentY, 515, 25).fill(forestGreen);
        doc.fillColor('#FFFFFF').fontSize(10).font('Helvetica-Bold');
        doc.text('Prénom', 50, currentY + 7);
        doc.text('Nom', 160, currentY + 7);
        doc.text('Génération', 270, currentY + 7);
        doc.text('Branche', 410, currentY + 7);

        currentY += 25;

        const nomBrancheMap = new Map((stats?.branches ?? []).map(b => [b.id, b.label]));

        // Table Data Rows
        doc.font('Helvetica').fontSize(9).fillColor(charcoal);
        if (stats && stats.membres) {
            stats.membres.forEach((member: any, index: number) => {
                // Zebra striping
                if (index % 2 === 1) {
                    doc.rect(40, currentY, 515, 22).fill('#F9FAFB');
                    doc.fillColor(charcoal);
                }

                const branchLabel = member.branch_id ? (nomBrancheMap.get(member.branch_id) ?? '') : (member.branch || '');

                doc.text(member.prenoms || '', 50, currentY + 6, { width: 100, height: 14, ellipsis: true });
                doc.text(member.nom || '', 160, currentY + 6, { width: 100, height: 14, ellipsis: true });
                doc.text(member.generation !== null && member.generation !== undefined ? `Gén. ${member.generation}` : '', 270, currentY + 6, { width: 130, height: 14, ellipsis: true });
                doc.text(branchLabel, 410, currentY + 6, { width: 135, height: 14, ellipsis: true });

                doc.moveTo(40, currentY + 22).lineTo(555, currentY + 22).lineWidth(0.5).stroke(lightGray);
                currentY += 22;

                // Handle Page Breaks if table is long
                if (currentY > 750) {
                    doc.addPage();
                    currentY = 40;
                }
            });
        }

        // --- FOOTER ---
        doc.fontSize(8).fillColor('#6B7280').text('Fiers de nos racines Bamena — Document officiel de la Famille Tamendjong', 40, 780, { align: 'center', width: 515 });

        doc.end();
    });
}