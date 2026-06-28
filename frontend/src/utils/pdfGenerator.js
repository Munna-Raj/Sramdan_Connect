import { jsPDF } from 'jspdf';
import { formatDate, formatCurrency } from './helpers';

export const generateDonationReceipt = (donation) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(22, 163, 74);
  doc.rect(0, 0, pageWidth, 40, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.text('Sramdan Connect', pageWidth / 2, 18, { align: 'center' });
  doc.setFontSize(12);
  doc.text('Donation Receipt', pageWidth / 2, 30, { align: 'center' });

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);
  let y = 55;

  const addLine = (label, value) => {
    doc.setFont(undefined, 'bold');
    doc.text(label, 20, y);
    doc.setFont(undefined, 'normal');
    doc.text(String(value), 80, y);
    y += 10;
  };

  addLine('Receipt No:', donation.receiptNumber);
  addLine('Date:', formatDate(donation.createdAt));
  addLine('Donor:', donation.donor?.fullName || 'Anonymous');
  addLine('Campaign:', donation.campaign?.title || 'N/A');
  addLine('Type:', donation.type === 'monetary' ? 'Monetary' : 'Material');

  if (donation.type === 'monetary') {
    addLine('Amount:', formatCurrency(donation.amount));
    if (donation.message) addLine('Message:', donation.message);
  } else {
    addLine('Material:', donation.materialName);
    addLine('Quantity:', donation.quantity);
    if (donation.materialDescription) addLine('Description:', donation.materialDescription);
  }

  addLine('Status:', donation.paymentStatus);

  y += 10;
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text('Thank you for your contribution to the Sramdan community!', pageWidth / 2, y, { align: 'center' });
  doc.text('This receipt serves as proof of your donation.', pageWidth / 2, y + 7, { align: 'center' });

  doc.save(`receipt-${donation.receiptNumber}.pdf`);
};

export const generateCertificatePDF = (certificate) => {
  const doc = new jsPDF('landscape');
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  doc.setDrawColor(22, 163, 74);
  doc.setLineWidth(2);
  doc.rect(10, 10, pageWidth - 20, pageHeight - 20);
  doc.setLineWidth(0.5);
  doc.rect(15, 15, pageWidth - 30, pageHeight - 30);

  doc.setTextColor(22, 163, 74);
  doc.setFontSize(32);
  doc.text('Certificate of Appreciation', pageWidth / 2, 45, { align: 'center' });

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(14);
  doc.text('This is to certify that', pageWidth / 2, 65, { align: 'center' });

  doc.setFontSize(24);
  doc.setFont(undefined, 'bold');
  doc.text(certificate.volunteerName, pageWidth / 2, 82, { align: 'center' });

  doc.setFont(undefined, 'normal');
  doc.setFontSize(14);
  doc.text('has successfully volunteered in the community service campaign', pageWidth / 2, 98, { align: 'center' });

  doc.setFontSize(20);
  doc.setFont(undefined, 'bolditalic');
  doc.setTextColor(22, 163, 74);
  doc.text(`"${certificate.campaignName}"`, pageWidth / 2, 115, { align: 'center' });

  doc.setTextColor(0, 0, 0);
  doc.setFont(undefined, 'normal');
  doc.setFontSize(12);
  doc.text(`Completed on: ${formatDate(certificate.completionDate)}`, pageWidth / 2, 130, { align: 'center' });
  doc.text(`Certificate No: ${certificate.certificateNumber}`, pageWidth / 2, 140, { align: 'center' });

  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text('Sramdan Connect - Building Communities Together', pageWidth / 2, pageHeight - 25, { align: 'center' });

  doc.save(`certificate-${certificate.certificateNumber}.pdf`);
};
