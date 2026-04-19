import jsPDF from 'jspdf';
import { formatDate } from './format';

// PDF-safe currency formatter — no rupee symbol (jsPDF can't render it)
const fmtMoney = (amount) => {
  const num = Number(amount) || 0;
  return 'Rs. ' + num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

export const generateInvoicePDF = (invoice) => {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = 210;
  const margin = 18;
  const contentW = pageW - margin * 2;
  let y = 0;

  // ── HEADER BAND ──────────────────────────────────────────────────
  doc.setFillColor(37, 99, 235);
  doc.rect(0, 0, pageW, 36, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  doc.text('INVOICE', margin, 22);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(219, 234, 254);
  doc.text('InvoiceFlow - Professional Billing', margin, 30);

  // Invoice number & date — right side
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text(invoice.invoiceNumber || '', pageW - margin, 16, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(219, 234, 254);
  doc.text('Date: ' + formatDate(invoice.date), pageW - margin, 22, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text((invoice.status || 'DRAFT').toUpperCase(), pageW - margin, 30, { align: 'right' });

  y = 46;

  // ── BILL TO ───────────────────────────────────────────────────────
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text('BILL TO', margin, y);
  y += 5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(30, 41, 59);
  doc.text(invoice.customerName || '-', margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);

  if (invoice.email) {
    doc.text(invoice.email, margin, y);
    y += 5;
  }
  if (invoice.phone) {
    doc.text(invoice.phone, margin, y);
    y += 5;
  }
  if (invoice.address) {
    const lines = doc.splitTextToSize(invoice.address, 90);
    doc.text(lines, margin, y);
    y += lines.length * 5;
  }

  y += 8;

  // ── ITEMS TABLE HEADER ────────────────────────────────────────────
  // Column X positions
  const col = {
    no:    margin,
    name:  margin + 7,
    qty:   margin + contentW * 0.46,
    price: margin + contentW * 0.56,
    gst:   margin + contentW * 0.68,
    disc:  margin + contentW * 0.78,
    total: pageW - margin,
  };

  // Header background
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, y - 4, contentW, 10, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);

  doc.text('#',      col.no,    y + 2);
  doc.text('ITEM',   col.name,  y + 2);
  doc.text('QTY',    col.qty,   y + 2, { align: 'right' });
  doc.text('PRICE',  col.price, y + 2, { align: 'right' });
  doc.text('GST%',   col.gst,   y + 2, { align: 'right' });
  doc.text('DISC',   col.disc,  y + 2, { align: 'right' });
  doc.text('TOTAL',  col.total, y + 2, { align: 'right' });

  y += 10;

  // ── ITEM ROWS ─────────────────────────────────────────────────────
  (invoice.items || []).forEach((item, i) => {
    // Alternate row background
    if (i % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y - 3.5, contentW, 9, 'F');
    }

    // Row number
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(String(i + 1), col.no, y + 2);

    // Item name — bold
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    const nameStr = doc.splitTextToSize(item.name || '', 52);
    doc.text(nameStr[0], col.name, y + 2);

    // Qty, price, gst, disc — normal
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(String(item.quantity || 0),      col.qty,   y + 2, { align: 'right' });
    doc.text(fmtMoney(item.price || 0),       col.price, y + 2, { align: 'right' });
    doc.text((item.gst || 0) + '%',           col.gst,   y + 2, { align: 'right' });

    const discLabel = item.discountType === 'fixed'
      ? fmtMoney(item.discount || 0)
      : (item.discount || 0) + '%';
    doc.text(discLabel, col.disc, y + 2, { align: 'right' });

    // Total — bold
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text(fmtMoney(item.total || 0), col.total, y + 2, { align: 'right' });

    y += 9;
  });

  // Table bottom line
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.line(margin, y, pageW - margin, y);
  y += 8;

  // ── TOTALS SECTION ────────────────────────────────────────────────
  const labelX = pageW - margin - 68;
  const valX   = pageW - margin;

  // Subtotal row
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Subtotal', labelX, y);
  doc.text(fmtMoney(invoice.subtotal || 0), valX, y, { align: 'right' });
  y += 6;

  // GST row
  doc.setTextColor(71, 85, 105);
  doc.text('Total GST', labelX, y);
  doc.setTextColor(22, 163, 74);
  doc.text('+' + fmtMoney(invoice.totalGST || 0), valX, y, { align: 'right' });
  y += 6;

  // Discount row
  doc.setTextColor(71, 85, 105);
  doc.text('Total Discount', labelX, y);
  doc.setTextColor(220, 38, 38);
  doc.text('-' + fmtMoney(invoice.totalDiscount || 0), valX, y, { align: 'right' });
  y += 4;

  // Divider
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.line(labelX, y, valX, y);
  y += 4;

  // Grand Total box
  doc.setFillColor(37, 99, 235);
  doc.roundedRect(labelX - 4, y - 4, valX - labelX + 8, 12, 2, 2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text('Grand Total', labelX, y + 4);
  doc.text(fmtMoney(invoice.grandTotal || 0), valX, y + 4, { align: 'right' });
  y += 18;

  // ── TERMS & CONDITIONS ────────────────────────────────────────────
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.line(margin, y, pageW - margin, y);
  y += 6;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text('TERMS & CONDITIONS', margin, y);
  y += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  const terms =
    'Payment due within 15 days. Subject to jurisdiction. ' +
    'Late payments may attract interest at 2% per month. ' +
    'All disputes subject to local jurisdiction only.';
  const termLines = doc.splitTextToSize(terms, contentW);
  doc.text(termLines, margin, y);

  // ── FOOTER ────────────────────────────────────────────────────────
  doc.setFillColor(248, 250, 252);
  doc.rect(0, 282, pageW, 15, 'F');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text(
    'Generated by InvoiceFlow  |  Professional Invoice Management',
    pageW / 2,
    290,
    { align: 'center' }
  );

  // Save
  doc.save((invoice.invoiceNumber || 'invoice') + '.pdf');
};