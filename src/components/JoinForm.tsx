import { useEffect, useRef, useState, type FormEvent } from 'react';
import { askCode, enter } from '../lib/remote.ts';
import { fa } from '../lib/text.tsx';
import { Key } from './Key.tsx';

const latin = (text: string) => text.replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0)).replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));

/** عضویت و ورود یکی است: ایمیل، بعد کد ۶ رقمی. بدون رمز. */
export function JoinForm({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [wait, setWait] = useState(0);
  const codeField = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!wait) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);
  useEffect(() => { if (sent) codeField.current?.focus(); }, [sent]);

  async function requestCode(event?: FormEvent) {
    event?.preventDefault();
    if (busy) return;
    if (!/^\S+@\S+\.\S{2,}$/.test(email.trim())) { setMessage('این ایمیل کامل نیست. مثل name@gmail.com بنویسش.'); return; }
    setBusy(true); setMessage('');
    const answer = await askCode(email.trim());
    setBusy(false);
    if (answer.ok) { setSent(true); setCode(''); setWait(60); } else setMessage(answer.message ?? 'نشد. دوباره امتحان کن.');
  }

  async function check(value: string) {
    if (busy) return;
    setBusy(true); setMessage('');
    const answer = await enter(email.trim(), value);
    setBusy(false);
    if (answer.ok) onDone(); else { setMessage(answer.message ?? 'نشد. دوباره امتحان کن.'); setCode(''); codeField.current?.focus(); }
  }

  const note = message && <p role="alert" className="a-rise rounded-2xl bg-bad-soft px-4 py-2 font-bold text-bad">{message}</p>;

  if (!sent) return (
    <form onSubmit={requestCode} className="grid gap-3" noValidate>
      <label className="grid gap-1.5 font-bold">ایمیلت
        <input className="field text-left font-mono" dir="ltr" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} placeholder="name@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      {note}
      <Key big tone="crema" type="submit" disabled={busy}>{busy ? 'دارم می‌فرستم…' : 'کد رو بفرست'}</Key>
      <p className="text-sm leading-relaxed text-muted">رمز لازم نیست. ایمیلت فقط برای ورود و نگه داشتن پیشرفتته و هر وقت خواستی می‌تونی پاکش کنی.</p>
    </form>
  );
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (code.length === 6) check(code); }} className="a-rise grid gap-3" noValidate>
      <label className="grid gap-1.5 font-bold"><span>کد ۶ رقمی که به <bdi dir="ltr">{email.trim()}</bdi> فرستادم</span>
        <input ref={codeField} className="field text-center font-mono !text-[28px] font-extrabold tracking-[.35em]" dir="ltr" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code}
          onChange={(e) => { const value = latin(e.target.value).replace(/\D/g, '').slice(0, 6); setCode(value); if (value.length === 6) check(value); }} />
      </label>
      {note}
      <Key big tone="crema" type="submit" disabled={busy || code.length < 6}>{busy ? 'یه لحظه…' : 'بریم تو'}</Key>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold">
        <button type="button" className="min-h-11 rounded-xl px-2 text-muted active:opacity-60" onClick={() => { setSent(false); setMessage(''); }}>عوض کردن ایمیل</button>
        <button type="button" disabled={wait > 0 || busy} className="min-h-11 rounded-xl px-2 text-crema-text disabled:text-muted active:opacity-60" onClick={() => requestCode()}>{wait > 0 ? `ارسال دوباره تا ${fa(wait)} ثانیه` : 'دوباره بفرست'}</button>
      </div>
      <p className="text-sm text-muted">نیومد؟ پوشه‌ی اسپم رو هم نگاه کن.</p>
    </form>
  );
}
