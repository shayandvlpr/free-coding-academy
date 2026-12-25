import { useSyncExternalStore } from 'react';
import { z } from 'zod';
import { SITE } from '../config.ts';
import { mergeProgress, onProgress, getProgress, resetProgress, syncedPart } from './progress.ts';

/**
 * تنها جایی که پنل با وردپرس (افزونه‌ی fenjan-core) حرف می‌زند: تنظیمات و عضویت.
 * اگر افزونه نبود، سایت با همین پیش‌فرض‌ها و بدون عضویت کامل کار می‌کند.
 */
const settings = z.object({
  notice: z.string(),
  support: z.string(),
  home: z.string(),
  homeName: z.string(),
  tracks: z.array(z.string()),
  /** عضویت روشن است؟ (یعنی ایمیل سرور کار می‌کند) */
  members: z.boolean(),
  /** بعد از درس اول، عضویت لازم است؟ */
  gate: z.boolean(),
}).partial();
const member = z.object({ email: z.string(), progress: z.unknown() });
const live = settings.extend({
  /** فقط وقتی مدیر وردپرس وارد شده باشد پر است */
  admin: z.string().optional(),
  me: member.nullish(),
});
export type Remote = z.infer<typeof settings> & { admin?: string; me?: string; /** جواب سرور رسید؟ */ ready: boolean };

const KEY = 'fenjan-remote';
const safeLink = (url?: string) => (url && /^https?:\/\//.test(url) ? url : undefined);

function cached(): Remote {
  try { return { ...settings.parse(JSON.parse(localStorage.getItem(KEY) ?? '{}')), ready: false }; } catch { return { ready: false }; }
}
let state = cached();
const listeners = new Set<() => void>();
function set(change: Partial<Remote>) { state = { ...state, ...change }; listeners.forEach((l) => l()); }

export const useRemote = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => state);

const address = (action: string) => new URL(`${SITE.wordpress}wp-admin/admin-ajax.php?action=fenjan_${action}`, document.baseURI);

export async function connect() {
  try {
    const response = await fetch(address('config'), { credentials: 'same-origin' });
    const { me, admin, ...rest } = live.parse(await response.json());
    localStorage.setItem(KEY, JSON.stringify(rest));
    if (me) mergeProgress(me.progress);
    set({ ...rest, support: safeLink(rest.support), home: safeLink(rest.home), admin: safeLink(admin), me: me?.email, ready: true });
  } catch { /* افزونه نیست یا اینترنت قطع است */ }
}

type Answer = { ok: boolean; message?: string; /** ایمیل سرور خراب است؛ فعلاً بدون عضویت راه بده */ open?: boolean; me?: z.infer<typeof member> };

/** سرآیند X-Fenjan نمی‌گذارد سایت دیگری از طرف کاربر درخواست بفرستد. */
async function send(action: string, body: object = {}, keepalive = false): Promise<Answer> {
  try {
    const response = await fetch(address(action), {
      method: 'POST', credentials: 'same-origin', keepalive,
      headers: { 'Content-Type': 'application/json', 'X-Fenjan': '1' }, body: JSON.stringify(body),
    });
    return await response.json() as Answer;
  } catch {
    return { ok: false, message: 'اینترنت قطعه یا سایت جواب نداد. دوباره امتحان کن.' };
  }
}

export async function askCode(email: string) {
  const answer = await send('code', { email });
  if (answer.open) set({ gate: false });
  return answer;
}

export async function enter(email: string, code: string): Promise<Answer> {
  const answer = await send('enter', { email, code, progress: syncedPart(getProgress()) });
  if (answer.ok && answer.me) { mergeProgress(answer.me.progress); set({ me: answer.me.email }); }
  return answer;
}

/** خروج: پیشرفت روی سرور می‌ماند و از این دستگاه پاک می‌شود. */
export async function leave() {
  if (!await saveNow()) return { ok: false, message: 'پیشرفتت ذخیره نشد، پس خارجت نکردم. اینترنت رو نگاه کن.' };
  const answer = await send('leave');
  if (answer.ok) { set({ me: undefined }); resetProgress(); }
  return answer;
}
/** حذف کامل حساب از سرور. پیشرفت این دستگاه می‌ماند. */
export async function removeAccount() {
  const answer = await send('remove');
  if (answer.ok) set({ me: undefined });
  return answer;
}
export async function startOver() {
  resetProgress();
  if (state.me) await send('save', { reset: true, progress: syncedPart(getProgress()) });
}

// پیشرفت عضوها کمی بعد از هر تغییر، و موقع بستن صفحه، روی سرور می‌رود.
let timer = 0;
let saved = '';
async function saveNow(keepalive = false): Promise<boolean> {
  clearTimeout(timer);
  const progress = syncedPart(getProgress());
  const text = JSON.stringify(progress);
  if (!state.me || text === saved) return true;
  const { ok } = await send('save', { progress }, keepalive);
  if (ok) saved = text;
  return ok;
}
onProgress(() => { if (state.me) { clearTimeout(timer); timer = window.setTimeout(() => saveNow(), 1500); } });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveNow(true); });
