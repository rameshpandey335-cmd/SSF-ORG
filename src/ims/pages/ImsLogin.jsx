import { useState } from 'react';
import { useSearch } from '@tanstack/react-router';
import * as Icons from 'lucide-react';
import { API_BASE_URL } from '../../config/api';
import { useLang } from '../LangContext';
import logoImg from '../../assets/new-logo.webp';

const TOKEN_KEY = 'ssf_admin_token';

export default function ImsLogin() {
  const { lang, setLang } = useLang();
  const hi = lang === 'hi';
  const { redirect: redirectTo, reason } = useSearch({ from: '/ims/login' });
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: form.username.trim(), password: form.password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.token) throw new Error(data.message || (hi ? 'लॉगिन नहीं हो पाया' : 'Login failed'));
      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem('ssf_admin_user', form.username.trim());
      const target = typeof redirectTo === 'string' && redirectTo.startsWith('/') ? redirectTo : '/ims';
      window.location.assign(target);
    } catch (err) {
      setError(err.message || (hi ? 'लॉगिन नहीं हो पाया' : 'Login failed'));
    } finally {
      setBusy(false);
    }
  };

  const input = 'w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-[#176447] focus:ring-2 focus:ring-[#176447]/15';

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#12345A] via-[#0f2a48] to-[#0b2038] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-5 text-center">
          <img src={logoImg} alt="SSF" className="mx-auto h-16 w-16 rounded-2xl bg-white object-contain p-1 shadow-lg" />
          <h1 className="mt-4 text-2xl font-black text-white">SSF OneOffice</h1>
          <p className="mt-1 text-xs text-white/60">
            {hi ? 'एकीकृत प्रबंधन प्रणाली — कार्यालय लॉगिन' : 'Integrated Management System — Office Login'}
          </p>
        </div>

        {reason === 'expired' && (
          <div className="mb-4 flex items-start gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <Icons.Clock size={16} className="mt-0.5 shrink-0" />
            <span>
              {hi
                ? 'आपका लॉगिन सत्र समाप्त हो गया था। दोबारा लॉगिन करें — इसके बाद वही पेज खुलेगा जहाँ आप थे।'
                : 'Your session had expired. Sign in again and you will land back on the page you were opening.'}
            </span>
          </div>
        )}

        <form onSubmit={submit} className="space-y-4 rounded-3xl bg-white p-7 shadow-2xl">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#176447]">
            <Icons.Lock size={14} /> {hi ? 'सुरक्षित प्रवेश' : 'Secure Access'}
          </div>

          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-slate-500">{hi ? 'यूज़रनेम' : 'Username'}</span>
            <input className={input} value={form.username} autoCapitalize="none" autoCorrect="off" spellCheck={false}
              onChange={(e) => setForm({ ...form, username: e.target.value })} required />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-slate-500">{hi ? 'पासवर्ड' : 'Password'}</span>
            <input className={input} type="password" value={form.password} autoComplete="current-password"
              onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          </label>

          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-rose-50 px-3 py-2.5 text-sm text-rose-700">
              <Icons.AlertCircle size={16} className="mt-0.5 shrink-0" /> <span>{error}</span>
            </div>
          )}

          <button type="submit" disabled={busy}
            className="w-full rounded-xl bg-[#12345A] py-3 text-sm font-bold text-white transition-colors hover:bg-[#0f2a48] disabled:opacity-60">
            {busy ? (hi ? 'लॉगिन हो रहा है…' : 'Signing in…') : (hi ? 'लॉगिन करें' : 'Sign in')}
          </button>

          <div className="flex items-center justify-between pt-1">
            <button type="button" onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50">
              {hi ? 'English' : 'हिंदी'}
            </button>
            <a href="/" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#176447]">
              <Icons.Globe size={13} /> {hi ? 'वेबसाइट' : 'Website'}
            </a>
          </div>
        </form>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-white/50">
          <Icons.ShieldCheck size={13} /> {hi ? 'आपका डेटा सुरक्षित है — बिना लॉगिन कोई प्रवेश नहीं' : 'Your data is protected — no access without login'}
        </p>
      </div>
    </div>
  );
}
