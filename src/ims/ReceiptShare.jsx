import { useEffect, useState } from 'react';
import * as Icons from 'lucide-react';
import { receiptHtml, downloadReceiptPdf, shareReceipt, receiptText, injectReceiptFonts } from './receiptPdf';

/**
 * The sheet that appears the moment money is recorded — donation, fee, in-kind
 * goods or a payment out. It is the hand-over step: print it, download it, send
 * it on WhatsApp or email, or copy the text, without leaving the entry screen.
 */
export default function ReceiptShare({ open, payload, onClose }) {
  const [busy, setBusy] = useState('');
  const [copied, setCopied] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    if (!open) return;
    injectReceiptFonts().then(() => setFontsReady(true)).catch(() => setFontsReady(true));
  }, [open]);
  if (!open || !payload) return null;

  const act = async (key, fn) => {
    setBusy(key);
    try { await fn(); } catch (e) { window.alert(e.message || 'Could not prepare the receipt'); } finally { setBusy(''); }
  };

  const btn = 'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold';

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4">
      <div className="w-full max-w-3xl rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
          <div>
            <h2 className="text-sm font-black text-[#12345A]">रसीद तैयार है · Receipt is ready</h2>
            <p className="text-[11px] text-slate-500">
              {payload.no || ''} {payload.amount ? `· ₹${Number(payload.amount).toLocaleString('en-IN')}` : ''} {payload.from ? `· ${payload.from}` : ''}
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100">
            <Icons.X size={18} />
          </button>
        </div>

        <div className="max-h-[52vh] overflow-y-auto bg-slate-50 p-4">
          <div className={`mx-auto overflow-hidden ${fontsReady ? '' : 'opacity-0'}`} style={{ width: '100%', maxWidth: 720 }}>
            <div style={{ width: 794, transform: 'scale(0.88)', transformOrigin: 'top left', marginBottom: '-10%' }}>
              <div className="overflow-hidden rounded-lg bg-white shadow" dangerouslySetInnerHTML={{ __html: receiptHtml(payload) }} />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-slate-100 px-5 py-3">
          <button type="button" onClick={() => act('pdf', () => downloadReceiptPdf(payload))}
            className={`${btn} bg-[#12345A] text-white`} disabled={!!busy}>
            <Icons.Download size={14} /> {busy === 'pdf' ? 'बन रही है…' : 'PDF'}
          </button>
          <button type="button" onClick={() => act('print', async () => {
            const w = window.open('', '_blank');
            if (!w) return;
            w.document.write(`<html><head><title>${payload.no || 'Receipt'}</title></head><body style="margin:0">${receiptHtml(payload)}</body></html>`);
            w.document.close();
            w.focus();
            setTimeout(() => w.print(), 400);
          })} className={`${btn} bg-white text-slate-700 ring-1 ring-slate-200`}>
            <Icons.Printer size={14} /> Print
          </button>
          <button type="button" onClick={() => act('wa', () => shareReceipt(payload, { via: 'whatsapp' }))}
            className={`${btn} bg-emerald-600 text-white`}>
            <Icons.MessageCircle size={14} /> WhatsApp
          </button>
          <button type="button" onClick={() => act('mail', () => shareReceipt(payload, { via: 'email' }))}
            className={`${btn} bg-white text-slate-700 ring-1 ring-slate-200`}>
            <Icons.Mail size={14} /> Email
          </button>
          <button type="button" onClick={() => act('share', () => shareReceipt(payload, { via: 'native' }))}
            className={`${btn} bg-white text-slate-700 ring-1 ring-slate-200`}>
            <Icons.Share2 size={14} /> Share
          </button>
          <button type="button" onClick={() => { navigator.clipboard.writeText(receiptText(payload)); setCopied(true); }}
            className={`${btn} bg-white text-slate-700 ring-1 ring-slate-200`}>
            <Icons.Copy size={14} /> {copied ? 'कॉपी हो गया' : 'Copy text'}
          </button>
          <button type="button" onClick={onClose} className={`${btn} ml-auto bg-[#176447] text-white`}>
            <Icons.Check size={14} /> ठीक है
          </button>
        </div>
        <p className="px-5 pb-3 text-[10.5px] text-slate-400">
          WhatsApp meh phone number bhara hua hai to seedha usi number par khulega; warna WhatsApp par contact chun lijiye.
        </p>
      </div>
    </div>
  );
}
