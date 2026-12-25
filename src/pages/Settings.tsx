import { useRef, useState, type ReactNode } from 'react';
import { Icon } from '../components/Icon.tsx';
import { Key } from '../components/Key.tsx';
import { exportBackup, importBackup, update, useProgress } from '../lib/progress.ts';
import { leave, removeAccount, startOver, type Remote } from '../lib/remote.ts';
import { Page } from './Page.tsx';

const THEMES = [['auto', 'خودکار'], ['light', 'روشن'], ['dark', 'تاریک']] as const;

const Row = ({ title, note, children }: { title: string; note?: string; children: ReactNode }) => (
  <div className="flex min-h-16 flex-wrap items-center gap-x-4 gap-y-2 border-line px-5 py-3 not-last:border-b">
    <div className="min-w-40 flex-1"><p className="font-bold">{title}</p>{note && <p className="text-sm leading-relaxed text-muted">{note}</p>}</div>
    {children}
  </div>
);

export function Settings({ remote }: { remote: Remote }) {
  const progress = useProgress();
  const file = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');
  const [sure, setSure] = useState<'reset' | 'remove' | null>(null);

  async function act(work: Promise<{ ok: boolean; message?: string }>, success: string) {
    setSure(null);
    const answer = await work;
    setMessage(answer.ok ? success : answer.message ?? 'نشد. دوباره امتحان کن.');
  }

  return (
    <Page title="حساب و تنظیمات">
      {remote.members && (
        <section className="rounded-3xl bg-surface">
          {remote.me ? <>
            <Row title="عضو فنجان" note="پیشرفتت روی هر دستگاهی که وارد بشی همراهته."><bdi dir="ltr" className="font-mono text-sm font-bold">{remote.me}</bdi></Row>
            <Row title="خروج از این دستگاه"><Key onClick={() => act(leave(), 'خارج شدی. هر وقت برگردی، همه‌چی سر جاشه.')}>خروج</Key></Row>
            <Row title="حذف حساب" note="ایمیل و پیشرفتت برای همیشه از سایت پاک می‌شه.">
              {sure === 'remove' ? <div className="flex gap-3"><Key tone="bad" onClick={() => act(removeAccount(), 'حسابت پاک شد.')}>آره، حذف کن</Key><Key onClick={() => setSure(null)}>نه</Key></div>
                : <Key onClick={() => setSure('remove')}>حذف</Key>}
            </Row>
          </> : <Row title="هنوز عضو نیستی" note="با ایمیلت عضو شو تا مهرهات گم نشن."><Key tone="crema" onClick={() => { location.hash = '#/join'; }}>عضویت یا ورود</Key></Row>}
        </section>
      )}
      <section className="rounded-3xl bg-surface">
        <Row title="ظاهر">
          <div className="flex rounded-2xl bg-bg p-1" role="radiogroup" aria-label="ظاهر">
            {THEMES.map(([id, label]) => (
              <button key={id} type="button" role="radio" aria-checked={progress.theme === id} onClick={() => update({ theme: id })}
                className={`min-h-11 rounded-xl px-4 font-bold transition active:scale-95 ${progress.theme === id ? 'bg-crema text-[#2b1500]' : 'text-muted'}`}>{label}</button>
            ))}
          </div>
        </Row>
        <Row title="صدا">
          <button type="button" role="switch" aria-checked={progress.sound} aria-label="صدا" onClick={() => update({ sound: !progress.sound })}
            className={`h-8 w-14 rounded-full p-1 transition-colors ${progress.sound ? 'bg-[#35c98a]' : 'bg-line'}`}>
            <span className={`block size-6 rounded-full bg-white shadow transition-transform ${progress.sound ? '-translate-x-6' : ''}`} />
          </button>
        </Row>
      </section>

      <section className="rounded-3xl bg-surface">
        <Row title="نسخه‌ی پشتیبان" note={remote.me ? 'اگه دوست داری یه نسخه هم پیش خودت باشه.' : 'پیشرفتت توی همین مرورگره. برای گوشی یا مرورگر دیگه، فایلش رو ببر.'}>
          <div className="flex gap-3">
            <Key onClick={exportBackup}><Icon name="save" className="size-5" />بگیر</Key>
            <Key onClick={() => file.current?.click()}><Icon name="upload" className="size-5" />برگردون</Key>
          </div>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={async (event) => {
            const chosen = event.target.files?.[0];
            event.target.value = '';
            if (chosen) setMessage(await importBackup(chosen) ? 'پیشرفتت برگشت!' : 'این فایل نسخه‌ی پشتیبان فنجان نیست.');
          }} />
        </Row>
        <Row title="شروع از اول" note="همه‌ی درس‌ها و وسیله‌های کافه پاک می‌شن.">
          {sure === 'reset' ? <div className="flex gap-3"><Key tone="bad" onClick={() => { startOver(); setSure(null); setMessage('از اول شروع شد.'); }}>آره، پاک کن</Key><Key onClick={() => setSure(null)}>نه</Key></div>
            : <Key onClick={() => setSure('reset')}>پاک کن</Key>}
        </Row>
      </section>
      {message && <p role="status" className="a-rise rounded-2xl bg-raised px-5 py-3 font-bold">{message}</p>}

      {remote.admin && (
        <a href={remote.admin} className="key key-crema flex min-h-14 items-center justify-center gap-2 px-6 text-lg font-extrabold">تنظیمات مدیر در وردپرس</a>
      )}
    </Page>
  );
}
