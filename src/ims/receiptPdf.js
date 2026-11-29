// SSF-IMS — receipt and payment voucher, on the Foundation's own stationery.
//
// One entry point for every rupee: a donation (cash / UPI / Razorpay / NEFT /
// cheque / in-kind), a membership fee, or a payment made to somebody. The same
// document is produced whether the money came in or went out, so the office
// hands over one familiar paper for every transaction.
//
// Devanagari is shaped by the browser (jsPDF cannot shape Indic scripts), so the
// sheet is laid out as HTML, rasterised with html2canvas and stamped on A4.
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import latinUrl from '../assets/fonts/PlusJakartaSans-Variable.ttf?url';
import devaRegularUrl from '../assets/fonts/NotoSansDevanagari-Regular.ttf?url';
import devaBoldUrl from '../assets/fonts/NotoSansDevanagari-Bold.ttf?url';

const NAVY = '#12345A';
const GREEN = '#176447';
const GOLD = '#B89B62';
const INK = '#26343D';
const MUTED = '#5B6B7A';
const HAIR = '#C7D2DE';
const PAGE_W_PX = 794;

export const ORG = {
  hi: 'स्वास्तिक सृजन फाउंडेशन समिति',
  en: 'Swastik Srijan Foundation Samiti',
  reg: 'पंजीकरण संख्या 05/22/03/11448/13 · सोसाइटी पंजीकरण अधिनियम, 1973',
  tax: 'आयकर अधिनियम 1961 की धारा 12A एवं 80G के अंतर्गत पंजीकृत',
  office: 'पंजीकृत कार्यालय: महराजगंज, उत्तर प्रदेश · swastiksrijan.org',
};

const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

function twoDigits(n) {
  if (n < 20) return ONES[n];
  return `${TENS[Math.floor(n / 10)]}${n % 10 ? `-${ONES[n % 10]}` : ''}`;
}

function threeDigits(n) {
  const h = Math.floor(n / 100);
  const rest = n % 100;
  return [h ? `${ONES[h]} hundred` : '', rest ? twoDigits(rest) : ''].filter(Boolean).join(' ');
}

/** Indian numbering: crore, lakh, thousand, hundred. */
export function amountInWords(value) {
  const n = Math.floor(Number(value) || 0);
  if (!n) return 'zero';
  const parts = [];
  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const rest = n % 1000;
  if (crore) parts.push(`${threeDigits(crore)} crore`);
  if (lakh) parts.push(`${threeDigits(lakh)} lakh`);
  if (thousand) parts.push(`${threeDigits(thousand)} thousand`);
  if (rest) parts.push(threeDigits(rest));
  const words = parts.join(' ').replace(/\s+/g, ' ').trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const rupees = (n) => '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const KIND = {
  donation: { hi: 'दान रसीद', en: 'Donation Receipt', title: 'रसीद / RECEIPT', from: 'दानदाता' },
  fee: { hi: 'सदस्यता शुल्क रसीद', en: 'Membership Fee Receipt', title: 'रसीद / RECEIPT', from: 'सदस्य' },
  in_kind: { hi: 'वस्तु दान रसीद', en: 'In-kind Donation Receipt', title: 'रसीद / RECEIPT', from: 'दानदाता' },
  payment: { hi: 'भुगतान वाउचर', en: 'Payment Voucher', title: 'भुगतान वाउचर / PAYMENT VOUCHER', from: 'भुगतान प्राप्तकर्ता' },
  receipt: { hi: 'प्राप्ति रसीद', en: 'Receipt', title: 'रसीद / RECEIPT', from: 'प्राप्तकर्ता' },
};

const MODE_HI = {
  cash: 'नकद / Cash', upi: 'UPI', bank: 'बैंक / Bank', cheque: 'चेक / Cheque', neft: 'NEFT / RTGS',
  razorpay: 'Razorpay', card: 'कार्ड / Card', 'in-kind': 'वस्तु रूप में / In kind', 'bank transfer': 'बैंक ट्रांसफर',
};

let fontCss = null;
async function fontFaceCss() {
  if (fontCss != null) return fontCss;
  const toData = async (url) => {
    const res = await fetch(url);
    const buf = new Uint8Array(await res.arrayBuffer());
    let s = '';
    const CH = 0x8000;
    for (let i = 0; i < buf.length; i += CH) s += String.fromCharCode.apply(null, buf.subarray(i, i + CH));
    return `data:font/ttf;base64,${btoa(s)}`;
  };
  try {
    const [latin, reg, bold] = await Promise.all([toData(latinUrl), toData(devaRegularUrl), toData(devaBoldUrl)]);
    fontCss = `
      @font-face{font-family:'SSFLatin';src:url(${latin}) format('truetype');font-weight:200 800;font-style:normal;}
      @font-face{font-family:'SSFDeva';src:url(${reg}) format('truetype');font-weight:400;font-style:normal;}
      @font-face{font-family:'SSFDeva';src:url(${bold}) format('truetype');font-weight:700;font-style:normal;}`;
  } catch { fontCss = ''; }
  return fontCss;
}

/** Load the bundled faces into the page so the on-screen preview matches the PDF. */
export async function injectReceiptFonts() {
  if (document.getElementById('ssf-receipt-fonts')) return;
  const css = await fontFaceCss();
  if (!css) return;
  const tag = document.createElement('style');
  tag.id = 'ssf-receipt-fonts';
  tag.textContent = css;
  document.head.appendChild(tag);
  const sheet = document.createElement('style');
  sheet.id = 'ssf-receipt-css';
  sheet.textContent = CSS;
  document.head.appendChild(sheet);
  try {
    await document.fonts.ready;
    await Promise.all(["400 12px 'SSFDeva'", "700 14px 'SSFDeva'", "400 11px 'SSFLatin'"].map((f) => document.fonts.load(f)));
  } catch { /* fonts optional */ }
}

export function receiptHtml(p) {
  const kind = KIND[p.kind] || KIND.receipt;
  const inKind = p.kind === 'in_kind' || String(p.mode || '').toLowerCase().includes('kind');
  const rows = [
    [kind.from, p.from],
    ['पता / Address', p.fromAddress],
    ['मोबाइल / Mobile', p.mobile],
    ['विवरण / Towards', p.purpose],
    ['माध्यम / Mode', MODE_HI[String(p.mode || '').toLowerCase()] || p.mode],
    ['संदर्भ / Reference', p.reference],
    ['निधि / Fund', p.fund],
    ['परियोजना / Project', p.project],
    ['लागत केंद्र / Cost centre', p.costCentre],
    ['टिप्पणी / Narration', p.narration],
    ['पैन / PAN', p.pan],
  ].filter(([, v]) => String(v || '').trim());

  return `
  <div class="rc">
    <div class="rc-band"></div>
    <div class="rc-head">
      <div class="rc-org">
        <div class="rc-name">${esc(ORG.hi)}</div>
        <div class="rc-name-en">${esc(ORG.en)}</div>
        <div class="rc-meta">${esc(ORG.reg)}</div>
        <div class="rc-meta">${esc(ORG.tax)}</div>
      </div>
      <div class="rc-title">
        <div class="rc-title-hi">${esc(kind.title)}</div>
        <div class="rc-title-en">${esc(kind.en)}</div>
      </div>
    </div>

    <div class="rc-no">
      <span><b>${p.kind === 'payment' ? 'वाउचर संख्या' : 'रसीद संख्या'} / No.</b> ${esc(p.no || '—')}</span>
      <span><b>दिनांक / Date</b> ${esc(p.date || '')}</span>
    </div>

    <div class="rc-amount">
      <div class="rc-amount-lbl">${p.kind === 'payment' ? 'भुगतान राशि / Amount paid' : 'प्राप्त राशि / Amount received'}</div>
      <div class="rc-amount-val">${inKind ? 'वस्तु रूप में / In kind' : rupees(p.amount)}</div>
      <div class="rc-words">${inKind ? esc(p.purpose || '') : `रुपये ${esc(amountInWords(p.amount))} मात्र / Rupees ${esc(amountInWords(p.amount))} only`}</div>
    </div>

    <table class="rc-table">
      ${rows.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}
    </table>

    ${p.kind === 'donation' || p.kind === 'in_kind'
      ? `<div class="rc-note">यह दान आयकर अधिनियम 1961 की धारा 80G के अंतर्गत कर छूट हेतु पात्र है (जहाँ लागू हो)। यह रसीद धनराशि/वस्तु प्राप्ति का प्रमाण है।</div>`
      : ''}

    <div class="rc-sign">
      <div class="rc-sign-box">
        <div class="rc-sign-line"></div>
        <div class="rc-sign-name">${esc(p.signatoryName || 'Amit Kumar Pandey')}</div>
        <div class="rc-sign-post">${esc(p.signatoryDesignation || 'सचिव / Secretary')}</div>
        <div class="rc-sign-post">अधिकृत हस्ताक्षरकर्ता / Authorised signatory</div>
      </div>
    </div>

    <div class="rc-foot">${esc(ORG.office)} · यह रसीद कंप्यूटर द्वारा जारी की गई है।</div>
  </div>`;
}

const CSS = `
  .rc{width:${PAGE_W_PX}px;box-sizing:border-box;padding:34px 40px 26px;background:#fff;color:${INK};
      font-family:'SSFLatin','SSFDeva',system-ui,sans-serif;}
  .rc-band{height:6px;background:${NAVY};margin:-34px -40px 22px;}
  .rc-head{display:flex;justify-content:space-between;align-items:flex-start;gap:18px;
           border-bottom:2px solid ${NAVY};padding-bottom:14px;}
  .rc-name{font-family:'SSFDeva',sans-serif;font-size:21px;font-weight:700;color:${NAVY};}
  .rc-name-en{font-size:12.5px;font-weight:700;letter-spacing:.02em;color:${GREEN};margin-top:2px;}
  .rc-meta{font-family:'SSFDeva',sans-serif;font-size:9.5px;color:${MUTED};margin-top:3px;line-height:1.45;}
  .rc-title{text-align:right;flex-shrink:0;}
  .rc-title-hi{font-family:'SSFDeva',sans-serif;font-size:15px;font-weight:700;color:${NAVY};}
  .rc-title-en{font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:${GOLD};margin-top:2px;}
  .rc-no{display:flex;justify-content:space-between;margin-top:14px;font-size:11px;color:${INK};}
  .rc-no b{color:${MUTED};font-weight:700;margin-right:6px;}
  .rc-amount{margin-top:14px;border:1.5px solid ${NAVY};border-radius:10px;padding:12px 16px;background:#F7FAFC;}
  .rc-amount-lbl{font-family:'SSFDeva',sans-serif;font-size:10px;font-weight:700;letter-spacing:.06em;
                 text-transform:uppercase;color:${MUTED};}
  .rc-amount-val{font-size:26px;font-weight:800;color:${NAVY};margin-top:2px;}
  .rc-words{font-family:'SSFDeva',sans-serif;font-size:10.5px;color:${GREEN};margin-top:4px;font-weight:700;}
  .rc-table{width:100%;border-collapse:collapse;margin-top:14px;}
  .rc-table th{width:34%;text-align:left;vertical-align:top;padding:6px 8px;font-family:'SSFDeva',sans-serif;
               font-size:10.5px;font-weight:700;color:${MUTED};border-bottom:1px solid ${HAIR};background:#FAFBFC;}
  .rc-table td{padding:6px 8px;font-family:'SSFDeva',sans-serif;font-size:11.5px;border-bottom:1px solid ${HAIR};}
  .rc-note{margin-top:12px;padding:9px 12px;border-left:3px solid ${GOLD};background:#FDF9F0;
           font-family:'SSFDeva',sans-serif;font-size:10px;color:${MUTED};line-height:1.6;}
  .rc-sign{display:flex;justify-content:flex-end;margin-top:34px;}
  .rc-sign-box{width:230px;text-align:center;}
  .rc-sign-line{border-top:1px solid ${INK};margin-bottom:6px;}
  .rc-sign-name{font-size:11.5px;font-weight:800;color:${NAVY};}
  .rc-sign-post{font-family:'SSFDeva',sans-serif;font-size:9.5px;color:${MUTED};margin-top:1px;}
  .rc-foot{margin-top:26px;padding-top:10px;border-top:1px solid ${HAIR};
           font-family:'SSFDeva',sans-serif;font-size:9px;color:${MUTED};text-align:center;}
`;

async function renderSheet(html) {
  const host = document.createElement('div');
  host.setAttribute('data-ssf-receipt', 'pdf');
  host.style.cssText = `position:fixed;left:-99999px;top:0;width:${PAGE_W_PX}px;z-index:-1;background:#fff;`;
  host.innerHTML = `<style>${await fontFaceCss()}${CSS}</style>${html}`;
  document.body.appendChild(host);
  try {
    if (document.fonts?.ready) await document.fonts.ready;
    await Promise.all([
      "700 18px 'SSFLatin'", "400 11px 'SSFLatin'", "400 12px 'SSFDeva'", "700 14px 'SSFDeva'",
    ].map((f) => document.fonts.load(f).catch(() => {})));
    const canvas = await html2canvas(host, {
      scale: 2, backgroundColor: '#ffffff', useCORS: true, logging: false,
      width: PAGE_W_PX, windowWidth: PAGE_W_PX,
    });
    return canvas;
  } finally {
    host.remove();
  }
}

export async function buildReceiptPdf(p) {
  const canvas = await renderSheet(receiptHtml(p));
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = pdf.internal.pageSize.getWidth();
  const mmPerPx = pageW / canvas.width;
  const heightMm = canvas.height * mmPerPx;
  pdf.addImage(canvas.toDataURL('image/jpeg', 0.94), 'JPEG', 0, 0, pageW, Math.min(heightMm, 297));
  return pdf;
}

export function receiptFileName(p) {
  const tag = (p.no || 'receipt').replace(/[^\w-]+/g, '-');
  return `SSF-${tag}.pdf`;
}

export async function downloadReceiptPdf(p) {
  const pdf = await buildReceiptPdf(p);
  pdf.save(receiptFileName(p));
  return true;
}

export function receiptText(p) {
  const kind = KIND[p.kind] || KIND.receipt;
  const lines = [
    `${ORG.hi} (${ORG.en})`,
    `${kind.hi} · ${p.no || ''}`,
    `दिनांक: ${p.date || ''}`,
    p.from ? `${kind.from}: ${p.from}` : '',
    p.amount ? `राशि: ₹${Number(p.amount).toLocaleString('en-IN')} (${amountInWords(p.amount)} only)` : '',
    p.purpose ? `विवरण: ${p.purpose}` : '',
    p.mode ? `माध्यम: ${MODE_HI[String(p.mode).toLowerCase()] || p.mode}` : '',
    p.reference ? `संदर्भ: ${p.reference}` : '',
    '',
    'धन्यवाद / Thank you',
    ORG.office,
  ];
  return lines.filter((l) => l !== null && l !== undefined && l !== '').join('\n');
}

export async function shareReceipt(p, { via = 'whatsapp' } = {}) {
  const text = receiptText(p);
  if (via === 'whatsapp') {
    window.open(`https://wa.me/${String(p.mobile || '').replace(/\D/g, '')}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    return { shared: 'whatsapp' };
  }
  if (via === 'email') {
    window.location.href = `mailto:${p.email || ''}?subject=${encodeURIComponent(`${ORG.en} — ${p.no || 'Receipt'}`)}&body=${encodeURIComponent(text)}`;
    return { shared: 'email' };
  }
  if (via === 'native') {
    try {
      const pdf = await buildReceiptPdf(p);
      const blob = pdf.output('blob');
      const file = new File([blob], receiptFileName(p), { type: 'application/pdf' });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: p.no || 'Receipt', text: text.slice(0, 200) });
        return { shared: 'file' };
      }
    } catch { /* fall through */ }
    await navigator.clipboard.writeText(text);
    return { shared: 'clipboard' };
  }
  await navigator.clipboard.writeText(text);
  return { shared: 'clipboard' };
}
