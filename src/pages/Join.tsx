import { Key } from '../components/Key.tsx';
import { JoinForm } from '../components/JoinForm.tsx';
import { Mascot } from '../components/Mascot.tsx';
import { useProgress } from '../lib/progress.ts';
import { useRemote } from '../lib/remote.ts';
import { Page } from './Page.tsx';

/** صفحه‌ی عضویت و ورود. after یعنی کاربر می‌خواست به این درس برود. */
export function Join({ after }: { after?: string }) {
  const remote = useRemote();
  const started = Object.values(useProgress().lessons).some((l) => l.done);
  return (
    <Page title="عضویت یا ورود">
      <div className="flex items-end gap-3">
        <Mascot mood={started ? 'wow' : 'happy'} className="size-24" />
        <h2 className="mb-3 text-2xl font-black">{started ? 'مهرت خورد! کارتت رو به اسمت بزنم؟' : 'کارتت رو به اسمت بزنم؟'}</h2>
      </div>
      <p className="text-lg">با ایمیلت عضو شو تا کافه و مهرهات گم نشن و روی هر گوشی و کامپیوتری همراهت باشن.</p>
      <div className="rounded-[28px] bg-surface p-5"><JoinForm onDone={() => { location.hash = after ? `#/lesson/${after}` : '#/'; }} /></div>
      {after && !remote.gate && <Key big onClick={() => { location.hash = '#/'; location.replace(`#/lesson/${after}`); }}>فعلاً بدون عضویت ادامه بده</Key>}
    </Page>
  );
}
