// A single-page certificate of appreciation for a resource person, trainer or
// guest. It is deliberately more decorative than the participation certificate
// because it is handed over on stage and photographed.
import jsPDF from 'jspdf';
import officialLogo from '../assets/new-logo.webp';

const QR_API = 'https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=6&data=';
const SIGNATURE_URL = '/images/signature.png';
const NAVY = '#0E2A47';
const GOLD = '#B8892B';
const GOLD_LIGHT = '#E4C878';
const GOLD_PALE = '#EFDFB8';
const CREAM = '#FDFAF2';
const INK = '#2B3A45';
const MUTED = '#6E7C88';

const imageRef = (img) =>
  typeof HTMLImageElement !== 'undefined' && img instanceof HTMLImageElement ? img : img && img.src ? img.src : img;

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

  const spacingMm = (spacing, length) => (spacing * Math.max(length - 1, 0)) / 2.835;

  const spacedText = (text, x, y, spacing, options = {}) => {
    doc.setCharSpace(spacing);
    const shift = options.align === 'center' ? spacingMm(spacing, String(text).length) / 2 : 0;
    doc.text(text, x - shift, y, options);
    doc.setCharSpace(0);
  };

  const spacedWidth = (text, spacing) => doc.getTextWidth(String(text)) + spacingMm(spacing, String(text).length);

  const diamond = (x, y, r) => {
    doc.lines([[r, r], [-r, r], [-r, -r], [r, -r]], x, y - r, [1, 1], 'F', true);
  };

  const star = (x, y, outer, inner, points = 5) => {
    const pts = [];
    for (let i = 0; i < points * 2; i += 1) {
      const radius = i % 2 === 0 ? outer : inner;
      const angle = (Math.PI / points) * i - Math.PI / 2;
      pts.push([x + Math.cos(angle) * radius, y + Math.sin(angle) * radius]);
    }
    const rel = [];
    for (let i = 1; i < pts.length; i += 1) rel.push([pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]]);
    doc.lines(rel, pts[0][0], pts[0][1], [1, 1], 'F', true);
  };

  // ---- Paper ------------------------------------------------------------
  doc.setFillColor(CREAM);
  doc.rect(0, 0, W, H, 'F');

  // Very light diagonal engine-turning, so the sheet never looks like a plain
  // printout on a screen or under a phone camera.
  doc.setDrawColor('#F3E9D2');
  doc.setLineWidth(0.12);
  for (let x = -H; x < W; x += 3.4) doc.line(x, H, x + H, 0);

  // ---- Frames -----------------------------------------------------------
  doc.setFillColor('#FFFFFF');
  doc.rect(14.5, 14.5, W - 29, H - 29, 'F');

  doc.setDrawColor(NAVY);
  doc.setLineWidth(2.2);
  doc.rect(7, 7, W - 14, H - 14);
  doc.setDrawColor(GOLD);
  doc.setLineWidth(0.45);
  doc.rect(10.4, 10.4, W - 20.8, H - 20.8);
  doc.setLineWidth(1.1);
  doc.rect(12.2, 12.2, W - 24.4, H - 24.4);

  // Engine-turned inner band: a fine dashed rule reads as security printing.
  doc.setDrawColor(GOLD_PALE);
  doc.setLineWidth(0.35);
  doc.setLineDashPattern([0.8, 0.8], 0);
  doc.rect(16.6, 16.6, W - 33.2, H - 33.2);
  doc.setLineDashPattern([], 0);

  // ---- Corner ornaments -------------------------------------------------
  const corner = (x, y, dx, dy) => {
    doc.setDrawColor(GOLD);
    doc.setLineWidth(0.8);
    doc.line(x, y, x + dx * 20, y);
    doc.line(x, y, x, y + dy * 20);
    doc.setLineWidth(0.35);
    doc.line(x + dx * 3, y + dy * 3, x + dx * 15, y + dy * 3);
    doc.line(x + dx * 3, y + dy * 3, x + dx * 3, y + dy * 15);
    doc.setDrawColor(GOLD_LIGHT);
    doc.setLineWidth(0.25);
    doc.line(x + dx * 5.4, y + dy * 5.4, x + dx * 11.5, y + dy * 5.4);
    doc.line(x + dx * 5.4, y + dy * 5.4, x + dx * 5.4, y + dy * 11.5);
    doc.setFillColor(GOLD);
    diamond(x + dx * 2.1, y + dy * 2.1, 1.5);
    doc.circle(x + dx * 8.2, y + dy * 8.2, 0.55, 'F');
  };
  corner(14.5, 14.5, 1, 1);
  corner(W - 14.5, 14.5, -1, 1);
  corner(14.5, H - 14.5, 1, -1);
  corner(W - 14.5, H - 14.5, -1, -1);

  // ---- Watermark --------------------------------------------------------
  // Drawn as pale type rather than a translucent image: a global opacity state
  // in jsPDF also fades everything printed afterwards.
  doc.setFont('times', 'bold');
  doc.setFontSize(88);
  doc.setTextColor('#FDFAF1');
  doc.text('SSF', cx - 92, H / 2 + 58, { align: 'center' });

  // ---- Header -----------------------------------------------------------
  try {
    const logo = await loadImage(officialLogo);
    const logoH = 17;
    const logoW = Math.min((logo.width / logo.height) * logoH, 22);
    doc.addImage(imageRef(logo), 'PNG', cx - logoW / 2, 17.5, logoW, logoH);
  } catch {
    /* text lockup below stands in for the logo */
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.2);
  doc.setTextColor(NAVY);
  spacedText('SWASTIK SRIJAN FOUNDATION SAMITI', cx, 41.5, 1.1, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(5.7);
  doc.setTextColor(MUTED);
  spacedText('REGISTERED NON-PROFIT ORGANISATION  •  REWA, MADHYA PRADESH  •  PAN INDIA', cx, 46.6, 0.45, { align: 'center' });

  doc.setDrawColor(GOLD);
  doc.setLineWidth(0.55);
  doc.line(cx - 62, 50.6, cx - 4, 50.6);
  doc.line(cx + 4, 50.6, cx + 62, 50.6);
  doc.setFillColor(GOLD);
  diamond(cx, 50.6, 1.7);
  doc.circle(cx - 66, 50.6, 0.7, 'F');
  doc.circle(cx + 66, 50.6, 0.7, 'F');

  // ---- Crest: laurel + star --------------------------------------------
  const crestY = 58;
  doc.setFillColor(GOLD);
  star(cx, crestY, 2.6, 1.1);
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 7; i += 1) {
      const angle = (-52 + i * 17) * (Math.PI / 180);
      const radius = 8.6;
      const lx = cx + side * Math.cos(angle) * radius;
      const ly = crestY + Math.sin(angle) * radius * 0.72;
      doc.circle(lx, ly, 0.5 + i * 0.05, 'F');
    }
  });

  // ---- Title ------------------------------------------------------------
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.6);
  doc.setTextColor(GOLD);
  spacedText('CERTIFICATE', cx, 70, 3.2, { align: 'center' });

  // A gold under-print lifts the navy lettering into a foil edge.
  doc.setFont('times', 'bold');
  doc.setFontSize(31);
  doc.setTextColor(GOLD_LIGHT);
  spacedText('OF APPRECIATION', cx + 0.45, 83.4, 1.4, { align: 'center' });
  doc.setTextColor(NAVY);
  spacedText('OF APPRECIATION', cx, 83, 1.4, { align: 'center' });

  doc.setFont('times', 'italic');
  doc.setFontSize(10.6);
  doc.setTextColor(MUTED);
  doc.text('This certificate is proudly presented to', cx, 93.4, { align: 'center' });

  // ---- Recipient --------------------------------------------------------
  const recipient = String(name || 'Recipient').trim() || 'Recipient';
  doc.setFont('times', 'bolditalic');
  doc.setTextColor(NAVY);
  let nameSize = 31;
  doc.setFontSize(nameSize);
  while (nameSize > 16 && doc.getTextWidth(recipient) > W - 120) {
    nameSize -= 1;
    doc.setFontSize(nameSize);
  }
  doc.text(recipient, cx, 106, { align: 'center' });

  doc.setDrawColor(GOLD_LIGHT);
  doc.setLineWidth(0.9);
  doc.line(cx - 64, 111, cx + 64, 111);
  doc.setFillColor(GOLD);
  diamond(cx - 68, 111, 1.4);
  diamond(cx + 68, 111, 1.4);
  doc.circle(cx, 111, 0.8, 'F');

  // ---- Citation ---------------------------------------------------------
  const roleLabel = String(role || '').trim();
  const fallback = roleLabel
    ? `in sincere appreciation of your valuable contribution as ${/^[aeiou]/i.test(roleLabel) ? 'an' : 'a'} ${roleLabel} to the mission of Swastik Srijan Foundation Samiti.`
    : 'in sincere appreciation of your valuable contribution to the mission of Swastik Srijan Foundation Samiti.';
  const body = String(citation || '').trim() || fallback;

  doc.setFont('times', 'italic');
  doc.setFontSize(11.6);
  doc.setTextColor(INK);
  const lines = doc.splitTextToSize(body, W - 104).slice(0, 4);
  doc.text(lines, cx, 120.5, { align: 'center', lineHeightFactor: 1.5 });

  // ---- Occasion ribbon --------------------------------------------------
  const ribbonY = 120.5 + lines.length * 6.2 + 6;
  if (eventTitle || eventDate) {
    const occasion = [eventTitle, longDate(eventDate)].filter(Boolean).join('  •  ').toUpperCase();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(5.5);
    doc.setTextColor(GOLD);
    spacedText('PRESENTED ON THE OCCASION OF', cx, ribbonY - 2.6, 1.1, { align: 'center' });

    // Measure at the size the ribbon is actually printed in, letter-spacing
    // included, then shrink until the line sits inside the ribbon.
    let occasionSize = 8.6;
    doc.setFontSize(occasionSize);
    while (occasionSize > 4.8 && doc.getTextWidth(occasion) > 188) {
      occasionSize -= 0.2;
      doc.setFontSize(occasionSize);
    }
    const ribbonW = Math.min(224, Math.max(124, doc.getTextWidth(occasion) + 46));
    const ribbonH = 9.6;
    const left = cx - ribbonW / 2;
    const notch = 4.4;

    doc.setFillColor(GOLD_LIGHT);
    doc.rect(left, ribbonY, ribbonW, ribbonH, 'F');
    doc.setFillColor(GOLD);
    doc.rect(left + 1, ribbonY + 1, ribbonW - 2, ribbonH - 2, 'F');
    doc.setFillColor('#FFFFFF');
    doc.triangle(left + 1, ribbonY + 1, left + 1, ribbonY + ribbonH - 1, left + notch, ribbonY + ribbonH / 2, 'F');
    doc.triangle(left + ribbonW - 1, ribbonY + 1, left + ribbonW - 1, ribbonY + ribbonH - 1, left + ribbonW - notch, ribbonY + ribbonH / 2, 'F');

    doc.setTextColor('#FFFFFF');
    doc.text(occasion, cx, ribbonY + ribbonH / 2 + 1.8, { align: 'center' });
  }

  // ---- Seal -------------------------------------------------------------
  const sealX = cx;
  const sealY = 171;
  const sealR = 12.4;
  doc.setFillColor(GOLD);
  for (let i = 0; i < 44; i += 1) {
    const a1 = (i / 44) * Math.PI * 2;
    const a2 = ((i + 0.5) / 44) * Math.PI * 2;
    doc.triangle(
      sealX + Math.cos(a1) * sealR, sealY + Math.sin(a1) * sealR,
      sealX + Math.cos(a2) * sealR, sealY + Math.sin(a2) * sealR,
      sealX + Math.cos(a2) * (sealR + 1.5), sealY + Math.sin(a2) * (sealR + 1.5),
      'F'
    );
  }
  doc.circle(sealX, sealY, sealR, 'F');
  doc.setFillColor(CREAM);
  doc.circle(sealX, sealY, sealR - 1.7, 'F');
  doc.setDrawColor(GOLD);
  doc.setLineWidth(0.5);
  doc.circle(sealX, sealY, sealR - 2.6, 'S');
  doc.setFillColor(GOLD);
  doc.circle(sealX, sealY, sealR - 4.2, 'F');
  doc.setTextColor('#FFFFFF');
  doc.setFont('times', 'bold');
  doc.setFontSize(9.2);
  doc.text('SSF', sealX, sealY + 1.4, { align: 'center' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(2.9);
  doc.text('OFFICIAL SEAL', sealX, sealY + 4.4, { align: 'center' });
  doc.setFillColor(GOLD);
  star(sealX, sealY - 4.6, 1.5, 0.6, 5);

  // ---- Signature --------------------------------------------------------
  // The signature sits below the ribbon: a long citation pushes the ribbon down,
  // and the signature image has an opaque background that would cover the text.
  const sigX = W - 80;
  const sigTop = Math.max(147.5, ribbonY + (eventTitle || eventDate ? 9.6 : 0) + 5);
  try {
    const signature = await loadImage(`${SIGNATURE_URL}?v=2`);
    const sigW = 36;
    const sigH = Math.min((signature.height / signature.width) * sigW, 13);
    doc.addImage(imageRef(signature), 'PNG', sigX - sigW / 2, sigTop, sigW, sigH);
  } catch {
    /* a missing signature file must never block the download */
  }
  doc.setDrawColor('#9AA7AF');
  doc.setLineWidth(0.4);
  doc.line(sigX - 27, sigTop + 14.5, sigX + 27, sigTop + 14.5);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  doc.setTextColor(NAVY);
  doc.text(signatoryName, sigX, sigTop + 19.5, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(5.8);
  doc.setTextColor(MUTED);
  doc.text(signatoryTitle, sigX, sigTop + 23.5, { align: 'center' });

  // ---- Register details -------------------------------------------------
  doc.setFillColor('#FBF6E9');
  doc.setDrawColor(GOLD_PALE);
  doc.setLineWidth(0.4);
  doc.roundedRect(22, 155.5, 62, 27, 1.6, 1.6, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(5.2);
  doc.setTextColor('#96A2AC');
  doc.setCharSpace(0.6);
  doc.text('DOCUMENT NO.', 26, 162);
  doc.setCharSpace(0);
  doc.setFontSize(7.8);
  doc.setTextColor(NAVY);
  doc.text(documentNumber || '—', 26, 167.4);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(5.2);
  doc.setTextColor('#96A2AC');
  doc.setCharSpace(0.6);
  doc.text('DATE OF ISSUE', 26, 173.6);
  doc.setCharSpace(0);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.4);
  doc.setTextColor(INK);
  doc.text(longDate(issuedOn) || '—', 26, 178.8);

  // ---- QR ---------------------------------------------------------------
  if (documentNumber) {
    const qrUrl = `https://swastiksrijan.org/verify/${encodeURIComponent(documentNumber)}`;
    doc.setFillColor('#FFFFFF');
    doc.setDrawColor(GOLD_PALE);
    doc.setLineWidth(0.4);
    doc.roundedRect(W - 48.5, 165, 26, 24.4, 1.4, 1.4, 'FD');
    try {
      const qr = await loadImage(`${QR_API}${encodeURIComponent(qrUrl)}`);
      doc.addImage(imageRef(qr), 'PNG', W - 46.9, 166.6, 22.8, 17.4);
    } catch {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(4.4);
      doc.setTextColor(MUTED);
      doc.text('VERIFY ONLINE', W - 35.5, 176, { align: 'center' });
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(3.9);
    doc.setTextColor(GOLD);
    spacedText('SCAN TO VERIFY', W - 35.5, 187.6, 0.5, { align: 'center' });
  }

  // ---- Microtext footer -------------------------------------------------
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(2.8);
  doc.setTextColor('#C6B387');
  const micro = 'SWASTIK SRIJAN FOUNDATION SAMITI  •  VERIFY AT SWASTIK SRIJAN.ORG  •  ';
  let microText = '';
  while (doc.getTextWidth(microText) < W - 44) microText += micro;
  doc.text(microText, cx, H - 17.6, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(5.4);
  doc.setTextColor(MUTED);
  doc.text('Issued by Swastik Srijan Foundation Samiti, Rewa (M.P.). Authenticity can be checked at swastiksrijan.org/verify', cx, H - 21.4, {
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
