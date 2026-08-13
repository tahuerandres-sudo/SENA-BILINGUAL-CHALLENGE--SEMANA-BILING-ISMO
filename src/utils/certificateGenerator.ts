import jsPDF from 'jspdf';
import { QuizAttempt } from '../types';

export function generateCertificatePDF(attempt: QuizAttempt): void {
  // Create landscape A4 PDF document: width 297mm, height 210mm
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 297;
  const pageHeight = 210;

  // Background gradient-like fills & decorative double borders
  // SENA Green primary: #39A900 (RGB: 57, 169, 0)
  // Dark Navy accent: #003366 (RGB: 0, 51, 102)
  // Gold accent: #D4AF37 (RGB: 212, 175, 55)

  // Outer Border (Navy)
  doc.setLineWidth(2);
  doc.setDrawColor(0, 51, 102);
  doc.rect(8, 8, pageWidth - 16, pageHeight - 16);

  // Inner Border (SENA Green)
  doc.setLineWidth(1);
  doc.setDrawColor(57, 169, 0);
  doc.rect(11, 11, pageWidth - 22, pageHeight - 22);

  // Corner Accent Flourishes
  doc.setFillColor(57, 169, 0);
  doc.rect(8, 8, 15, 4);
  doc.rect(8, 8, 4, 15);
  doc.rect(pageWidth - 23, 8, 15, 4);
  doc.rect(pageWidth - 12, 8, 4, 15);

  doc.rect(8, pageHeight - 12, 15, 4);
  doc.rect(8, pageHeight - 23, 4, 15);
  doc.rect(pageWidth - 23, pageHeight - 12, 15, 4);
  doc.rect(pageWidth - 12, pageHeight - 23, 4, 15);

  // Top Header Banner
  doc.setFillColor(0, 51, 102);
  doc.rect(12, 12, pageWidth - 24, 28, 'F');

  // SENA Green Strip below header
  doc.setFillColor(57, 169, 0);
  doc.rect(12, 40, pageWidth - 24, 3, 'F');

  // Header Text
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('NATIONAL LEARNING SERVICE - SENA', pageWidth / 2, 24, { align: 'center' });

  doc.setFontSize(13);
  doc.setFont('helvetica', 'normal');
  doc.text('BILINGUALISM WEEK | SEMANA DE BILINGÜISMO', pageWidth / 2, 33, { align: 'center' });

  // Certificate Title
  doc.setTextColor(0, 51, 102);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  doc.text('RECOGNITION & CERTIFICATE OF ACHIEVEMENT', pageWidth / 2, 58, { align: 'center' });

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(57, 169, 0);
  doc.text('SENA BILINGUAL CHALLENGE', pageWidth / 2, 66, { align: 'center' });

  // Recognition text
  doc.setTextColor(60, 60, 60);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text('Awarded to:', pageWidth / 2, 75, { align: 'center' });

  // Participant Name
  doc.setTextColor(0, 51, 102);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text(attempt.fullName.toUpperCase(), pageWidth / 2, 86, { align: 'center' });

  // Line under name
  doc.setLineWidth(0.5);
  doc.setDrawColor(212, 175, 55); // Gold line
  doc.line(70, 89, pageWidth - 70, 89);

  // Participant Details Box
  const leftColX = 35;
  const rightColX = 160;

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 51, 102);
  doc.text('Participant Type:', leftColX, 102);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(40, 40, 40);
  doc.text(attempt.participantType === 'Aprendiz' ? 'Apprentice' : attempt.participantType, leftColX + 38, 102);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 51, 102);
  doc.text('Training Program:', leftColX, 111);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(40, 40, 40);
  doc.text(attempt.program, leftColX + 38, 111);

  if (attempt.fichaNumber) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 51, 102);
    doc.text('Group ID (Ficha):', leftColX, 120);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(40, 40, 40);
    doc.text(attempt.fichaNumber, leftColX + 38, 120);
  }

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 51, 102);
  doc.text('Date of Participation:', leftColX, 129);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(40, 40, 40);
  doc.text(attempt.date, leftColX + 44, 129);

  // Right Side Stats Box
  doc.setFillColor(245, 248, 245);
  doc.setDrawColor(57, 169, 0);
  doc.roundedRect(rightColX, 96, 100, 45, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(57, 169, 0);
  doc.text('CHALLENGE RESULTS', rightColX + 50, 104, { align: 'center' });

  doc.setFontSize(10);
  doc.setTextColor(40, 40, 40);
  doc.text(`Total Score: ${attempt.score} points`, rightColX + 10, 113);
  doc.text(`Correct Answers: ${attempt.correctAnswers} / ${attempt.totalQuestions} (${attempt.accuracy}%)`, rightColX + 10, 121);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(0, 51, 102);
  doc.text(`Level Achieved: ${attempt.level}`, rightColX + 10, 131);

  // If photo is present, render it on the left or top-right
  if (attempt.photoUrl && attempt.photoUrl.startsWith('data:image')) {
    try {
      doc.addImage(attempt.photoUrl, 'JPEG', 232, 46, 32, 38);
      doc.setLineWidth(0.5);
      doc.setDrawColor(0, 51, 102);
      doc.rect(232, 46, 32, 38);
    } catch {
      // ignore photo embedding errors if format invalid
    }
  }

  // Recognition Statement
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(11);
  doc.setTextColor(80, 80, 80);
  const bodyMsg = 'For outstanding participation and technical English vocabulary skills demonstrated during SENA Bilingualism Week.';
  doc.text(bodyMsg, pageWidth / 2, 153, { align: 'center' });

  // Golden Seal Badge
  doc.setFillColor(212, 175, 55);
  doc.circle(pageWidth / 2, 175, 12, 'F');
  doc.setFillColor(255, 255, 255);
  doc.circle(pageWidth / 2, 175, 10, 'F');
  doc.setTextColor(0, 51, 102);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.text('BILINGUALISM', pageWidth / 2, 173, { align: 'center' });
  doc.text('WEEK', pageWidth / 2, 176, { align: 'center' });
  doc.text('SENA', pageWidth / 2, 179, { align: 'center' });

  // Footer Verification Code & Copyright
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  doc.text(`Certificate Code: SENA-BC-${attempt.id.slice(-8).toUpperCase()} | Generated on ${attempt.date}`, 14, pageHeight - 12);
  doc.text('SENA - Choose your program. Test your English. Win your prize!', pageWidth - 14, pageHeight - 12, { align: 'right' });

  // Save PDF
  const filename = `SENA_Certificate_${attempt.fullName.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
  doc.save(filename);
}
