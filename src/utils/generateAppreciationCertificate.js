// A single-page certificate of appreciation for a resource person, trainer or
// guest. It is deliberately more decorative than the participation certificate
// because it is handed over on stage and often photographed.
import jsPDF from 'jspdf';
import officialLogo from '../assets/new-logo.png';

const QR_API = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=6&data=';
const SIGNATURE_URL = '/images/signature.png';
const NAVY = '#12345A';
const GOLD = '#C79A2E';
const GOLD_LIGHT = '#E8C766';
const CREAM = '#FDFBF4';
const INK = '#2B3A45';

const loadImage = (url) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Unable to load image: ${url}`));
    img.src = url;
  });

const safeFileName = (value) =>
  String(value || 'recipient').trim().replace(/[^a-z0-9]+/gi, '_').replace(/^_+|_+$/g, '').toLowerCase() || 'recipient';

const longDate = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
};

export const generateAppreciationCertificate = async ({
  name,
  role = 'Resource Person',
  eventTitle = '',
  eventDate = '',
  citation = '',
  documentNumber = '',
  issuedOn = '',
  signatoryName = 'Authorized Signatory',
  signatoryTitle = 'Swastik Srijan Foundation Samiti',
} = {}) => {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const cx = W / 2;

  // ---- Paper and frames -------------------------------------------------
  doc.setFillColor(CREAM);
  doc.rect(0, 0, W, H, 'F');

  doc.setFillColor('#FFFFFF');
  doc.roundedRect(14, 14, W - 28, H - 28, 1.5, 1.5, 'F');

  doc.setDrawColor(NAVY);
  doc.setLineWidth(1.6);
  doc.rect(8, 8, W - 16, H - 16);
  doc.setDrawColor(GOLD);
  doc.setLineWidth(0.4);
  doc.rect(11.5, 11.5, W - 23, H - 23);
  doc.setLineWidth(0.9);
  doc.rect(14, 14, W - 28, H - 28);

  // ---- Corner flourishes ------------------------------------------------
  const corner = (x, y, dx, dy) => {
    doc.setDrawColor(GOLD);
    doc.setLineWidth(0.7);
    doc.line(x, y, x + dx * 16, y);
    doc.line(x, y, x, y + dy * 16);
    doc.setLineWidth(0.3);
    doc.line(x + dx * 2.4, y + dy * 2.4, x + dx * 12, y + dy * 2.4);
    doc.line(x + dx * 2.4, y + dy * 2.4, x + dx * 2.4, y + dy * 12);
    doc.setFillColor(GOLD);
    doc.circle(x + dx * 1.1, y + dy * 1.1, 0.7, 'F');
  };
  corner(14, 14, 1, 1);
  corner(W - 14, 14, -1, 1);
  corner(14, H - 14, 1, -1);
  corner(W - 14, H - 14, -1, -1);

  // ---- Header -----------------------------------------------------------
  try {
    const logo = await loadImage(officialLogo);
    const logoH = 16;
    const logoW = Math.min((logo.width / logo.height) * logoH, 20);
    doc.addImage(logo, 'PNG', cx - logoW / 2, 18, logoW, logoH);
  } catch {
    /* the text lockup below carries the branding on its own */
  }

  doc.setFont('helvetica', 'bold');
  doc.setCharSpace(0.9);
  doc.setFontSize(9.4);
  doc.setTextColor(NAVY);
  doc.text('SWASTIK SRIJAN FOUNDATION SAMITI', cx, 40, { align: 'center' });

  doc.setCharSpace(0.3);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(5.9);
  doc.setTextColor('#6B7B85');
  doc.text('REGISTERED NON-PROFIT ORGANISATION  •  REWA, MADHYA PRADESH  •  PAN INDIA', cx, 45, { align: 'center' });

  // Gold divider with a centre diamond.
  doc.setDrawColor(GOLD);
  doc.setLineWidth(0.5);
  doc.line(cx - 52, 49, cx - 3, 49);
  doc.line(cx + 3, 49, cx + 52, 49);
  doc.setFillColor(GOLD);
  doc.circle(cx, 49, 1.1, 'F');

  // ---- Title ------------------------------------------------------------
  doc.setCharSpace(2.6);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(GOLD);
  doc.text('CERTIFICATE', cx, 62, { align: 'center' });

  doc.setCharSpace(1.2);
  doc.setFont('times', 'bold');
  doc.setFontSize(30);
  doc.setTextColor(NAVY);
  doc.text('OF APPRECIATION', cx, 75, { align: 'center' });
  doc.setCharSpace(0);

  doc.setFont('times', 'italic');
  doc.setFontSize(10.4);
  doc.setTextColor('#5A6B76');
  doc.text('This certificate is proudly presented to', cx, 87, { align: 'center' });

  // ---- Recipient --------------------------------------------------------
  const recipient = String(name || 'Recipient').trim() || 'Recipient';
  doc.setFont('times', 'bolditalic');
  doc.setTextColor(NAVY);
  let nameSize = 30;
  doc.setFontSize(nameSize);
  while (nameSize > 16 && doc.getTextWidth(recipient) > W - 110) {
    nameSize -= 1;
    doc.setFontSize(nameSize);
  }
  doc.text(recipient, cx, 102, { align: 'center' });

  doc.setDrawColor(GOLD_LIGHT);
  doc.setLineWidth(0.8);
  doc.line(cx - 62, 107, cx + 62, 107);
  doc.setFillColor(GOLD);
  doc.circle(cx - 65.5, 107, 0.8, 'F');
  doc.circle(cx + 65.5, 107, 0.8, 'F');

  // ---- Citation ---------------------------------------------------------
  const roleLabel = String(role || '').trim();
  const fallback = roleLabel
    ? `in sincere appreciation of your valuable contribution as ${/^[aeiou]/i.test(roleLabel) ? 'an' : 'a'} ${roleLabel} to the mission of Swastik Srijan Foundation Samiti.`
    : 'in sincere appreciation of your valuable contribution to the mission of Swastik Srijan Foundation Samiti.';
  const body = String(citation || '').trim() || fallback;

  doc.setFont('times', 'italic');
  doc.setFontSize(11.8);
  doc.setTextColor(INK);
  const lines = doc.splitTextToSize(body, W - 92);
  doc.text(lines.slice(0, 4), cx, 118, { align: 'center', lineHeightFactor: 1.45 });

  // Event line sits under the citation so the occasion is on the certificate.
  if (eventTitle || eventDate) {
    const occasion = [eventTitle, longDate(eventDate)].filter(Boolean).join('  •  ');
    const occasionY = 118 + lines.slice(0, 4).length * 6 + 4;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(5.6);
    doc.setTextColor(GOLD);
    doc.setCharSpace(0.8);
    doc.text('PRESENTED ON THE OCCASION OF', cx, occasionY, { align: 'center' });
    doc.setCharSpace(0);
    doc.setFontSize(8.6);
    doc.setTextColor(NAVY);
    doc.text(occasion.toUpperCase(), cx, occasionY + 5.4, { align: 'center' });
    doc.setDrawColor(GOLD_LIGHT);
    doc.setLineWidth(0.4);
    doc.line(cx - 34, occasionY + 8.6, cx - 3, occasionY + 8.6);
    doc.line(cx + 3, occasionY + 8.6, cx + 34, occasionY + 8.6);
    doc.setFillColor(GOLD);
    doc.circle(cx, occasionY + 8.6, 0.9, 'F');
  }

  // ---- Seal -------------------------------------------------------------
  const sealX = cx;
  const sealY = 166;
  doc.setDrawColor(GOLD);
  doc.setLineWidth(0.9);
  doc.circle(sealX, sealY, 12, 'S');
  doc.setLineWidth(0.35);
  doc.circle(sealX, sealY, 10.2, 'S');
  doc.setFillColor(GOLD);
  doc.circle(sealX, sealY, 8.2, 'F');
  doc.setTextColor('#FFFFFF');
  doc.setFont('times', 'bold');
  doc.setFontSize(9);
  doc.text('SSF', sealX, sealY + 0.4, { align: 'center' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(3.4);
  doc.text('OFFICIAL SEAL', sealX, sealY + 4.2, { align: 'center' });

  // ---- Signature --------------------------------------------------------
  const sigX = W - 72;
  try {
    const signature = await loadImage(`${SIGNATURE_URL}?v=2`);
    const sigW = 34;
    const sigH = Math.min((signature.height / signature.width) * sigW, 13);
    doc.addImage(signature, 'PNG', sigX - sigW / 2, 146, sigW, sigH);
  } catch {
    /* a missing signature file must never block the download */
  }
  doc.setDrawColor('#9AA7AF');
  doc.setLineWidth(0.4);
  doc.line(sigX - 26, 161, sigX + 26, 161);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  doc.setTextColor(NAVY);
  doc.text(signatoryName, sigX, 166, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(5.8);
  doc.setTextColor('#6B7B85');
  doc.text(signatoryTitle, sigX, 170, { align: 'center' });

  // ---- Left column: register details ------------------------------------
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(5.6);
  doc.setTextColor('#8593A0');
  doc.text('DOCUMENT NO.', 26, 152);
  doc.text('DATE OF ISSUE', 26, 163);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  doc.setTextColor(NAVY);
  doc.text(documentNumber || '—', 26, 157.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  doc.setTextColor(INK);
  doc.text(longDate(issuedOn) || '—', 26, 168.5);

  // ---- QR ---------------------------------------------------------------
  if (documentNumber) {
    const qrUrl = `https://swastiksrijan.org/verify/${encodeURIComponent(documentNumber)}`;
    try {
      const qr = await loadImage(`${QR_API}${encodeURIComponent(qrUrl)}`);
      doc.addImage(qr, 'PNG', W - 42, 142, 22, 22);
    } catch {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(4.6);
      doc.setTextColor('#8593A0');
      doc.text('VERIFY ONLINE', W - 31, 153, { align: 'center' });
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(4.4);
    doc.setTextColor(GOLD);
    doc.text('SCAN TO VERIFY', W - 31, 167, { align: 'center' });
  }

  // ---- Footer -----------------------------------------------------------
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(5.4);
  doc.setTextColor('#8593A0');
  doc.text('Issued by Swastik Srijan Foundation Samiti. Verify authenticity at swastiksrijan.org/verify', cx, H - 17, {
    align: 'center',
  });

  const blobUrl = URL.createObjectURL(doc.output('blob'));
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = `SSF_Appreciation_${safeFileName(recipient)}.pdf`;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
};

export default generateAppreciationCertificate;
