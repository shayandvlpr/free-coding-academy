import { useState, type FormEvent } from 'react';
import { enter } from '../lib/remote.ts';
import { Key } from './Key.tsx';

/** عضویت و ورود یکی است: فقط ایمیل. بدون رمز و بدون کد. */
export function JoinForm({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function join(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (!/^\S+@\S+\.\S{2,}$/.test(email.trim())) { setMessage('این ایمیل کامل نیست. مثل name@gmail.com بنویسش.'); return; }
    setBusy(true); setMessage('');
    const answer = await enter(email.trim());
    setBusy(false);
    if (answer.ok) onDone(); else setMessage(answer.message ?? 'نشد. دوباره امتحان کن.');
  }

  return (
    <form onSubmit={join} className="grid gap-3" noValidate>
      <label className="grid gap-1.5 font-bold">ایمیلت
        <input className="field text-left font-mono" dir="ltr" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} placeholder="name@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      {message && <p role="alert" className="a-rise rounded-2xl bg-bad-soft px-4 py-2 font-bold text-bad">{message}</p>}
      <Key big tone="crema" type="submit" disabled={busy}>{busy ? 'یه لحظه…' : 'بریم تو'}</Key>
      <p className="text-sm leading-relaxed text-muted">رایگانه، بدون رمز و کد. ایمیلت فقط برای نگه داشتن پیشرفتته و هر وقت خواستی می‌تونی پاکش کنی.</p>
    </form>
  );
}
