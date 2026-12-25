import type { ReactNode } from 'react';
import { FIRST_LESSON } from '../App.tsx';
import { Robot } from '../components/AiStory.tsx';
import { FirstOrder } from '../components/FirstOrder.tsx';
import { FitIcon } from '../components/FitIcon.tsx';
import { Footer } from '../components/Footer.tsx';
import { Icon } from '../components/Icon.tsx';
import { JoinForm } from '../components/JoinForm.tsx';
import { Key } from '../components/Key.tsx';
import { Mascot } from '../components/Mascot.tsx';
import { Story } from '../components/Story.tsx';
import { SITE } from '../config.ts';
import type { Remote } from '../lib/remote.ts';
import { fa } from '../lib/text.tsx';
import { visibleTracks } from './Home.tsx';

/** سؤال‌های کسی که هیچی نمی‌داند. کلمه‌ی فنی فقط اگر همان‌جا معنی شود. */
const FAQ: [string, string][] = [
  ['من واقعاً هیچی بلد نیستم. می‌تونم؟', 'آره. از «یه سلام بنویس روی صفحه» شروع می‌کنیم و هر درس فقط یه چیز جدید داره. اگه گیر کنی راهنما داری، و جواب رو هم می‌تونی ببینی.'],
  ['کامپیوتر لازم دارم؟', 'نه، با گوشی هم می‌شه. چیزی هم نصب نمی‌کنی، همه‌چیز همین‌جا توی مرورگره.'],
  ['پولیه؟', 'نه، رایگانه.'],
  ['اینترنتم زیاد مصرف می‌شه؟', `فقط توی درس‌های برنامه‌نویسی، بار اول که کد خودت رو اجرا کنی حدود ${fa(__CPP_MB__)} مگابایت دانلود می‌شه. با وای‌فای بهتره. درس‌های هوش مصنوعی این رو لازم ندارن.`],
];

const Section = ({ title, about, children }: { title: string; about?: string; children: ReactNode }) => (
  <section className="mx-auto max-w-5xl px-4 pt-16 sm:pt-24">
    <h2 className="text-3xl font-black sm:text-4xl">{title}</h2>
    {about && <p className="mt-2 max-w-xl text-lg text-muted">{about}</p>}
    <div className="mt-7">{children}</div>
  </section>
);

function Door({ href, picture, title, about, action }: { href: string; picture: ReactNode; title: string; about: string; action: string }) {
  return (
    <a href={href} className="group flex items-center gap-4 rounded-[28px] bg-surface p-4 shadow-[0_5px_0_var(--line)] transition active:translate-y-1 active:shadow-none lg:flex-col lg:items-stretch lg:p-6">
      <span className="grid size-24 shrink-0 place-items-center rounded-3xl bg-bg lg:h-40 lg:w-full">{picture}</span>
      <span className="min-w-0 flex-1">
        <b className="block text-xl font-black leading-snug lg:text-2xl">{title}</b>
        <span className="mt-1 block leading-relaxed text-muted lg:min-h-20 lg:text-lg">{about}</span>
        <span className="mt-2 inline-flex items-center gap-1 font-extrabold text-crema-text">{action}<Icon name="forward" className="size-5 transition group-hover:-translate-x-1" /></span>
      </span>
    </a>
  );
}

const How = ({ picture, title, about }: { picture: ReactNode; title: string; about: string }) => (
  <li className="overflow-hidden rounded-[28px] bg-surface">
    <div className="grid h-44 place-items-center overflow-hidden bg-raised px-4">{picture}</div>
    <div className="px-5 pb-5 pt-4"><h3 className="text-xl font-extrabold">{title}</h3><p className="leading-relaxed text-muted">{about}</p></div>
  </li>
);

/** برای کسی که هیچی نمی‌داند: اول یک بازی چندثانیه‌ای، بعد فقط یک سؤال: از کجا شروع کنم؟ */
export function Landing({ remote, started }: { remote: Remote; started: boolean }) {
  const open = visibleTracks(remote).map((t) => t.id);
  const canJoin = !!remote.members && !remote.me;
  const go = () => { location.hash = started ? '#/' : `#/lesson/${FIRST_LESSON}`; };
  const cta = <Key big tone="crema" className="w-full !min-h-16 text-xl" onClick={go}><Icon name="play" />{started ? 'برو به کافه‌ت' : 'شروع درس اول'}</Key>;
  return (
    <main className="overflow-x-clip pb-28 lg:pb-[env(safe-area-inset-bottom)]">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 pb-1 pt-[max(.75rem,env(safe-area-inset-top))]">
        <span className="flex items-center gap-2 text-2xl font-black"><img src="./icon.svg" alt="" width="40" height="40" className="size-10" />{SITE.name}</span>
        {canJoin && <a href="#/join" className="inline-flex min-h-11 items-center rounded-2xl bg-surface px-4 font-bold transition active:scale-95">ورود</a>}
      </header>

      <section className="mx-auto grid max-w-5xl gap-5 px-4 pt-3 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-14 lg:pt-12">
        <div>
          <h1 className="text-[2rem] font-black !leading-[1.4] sm:text-5xl lg:text-[3.4rem]">برنامه‌نویسی رو از صفرِ صفر یاد بگیر</h1>
          <p className="mt-2 max-w-md text-lg leading-relaxed text-muted lg:mt-4 lg:text-xl">رایگان، فارسی، با گوشی. هر درس حدود ۴ دقیقه.</p>
          <div className="mt-7 hidden max-w-xs lg:block">{cta}</div>
        </div>
        <FirstOrder />
      </section>

      <Section title="کدومش حرف دل توئه؟" about="یکی رو بزن، بقیه‌ش با ما.">
        <div className="grid gap-4 lg:grid-cols-3">
          <Door href={`#/lesson/${FIRST_LESSON}`} picture={<Mascot mood="wow" className="size-20 lg:size-32" />} title="می‌خوام برنامه‌نویسی یاد بگیرم" about="از اولِ اول، با داستان یه کافه. آخرش صندوق کافه رو خودت می‌سازی." action="درس اول" />
          {open.includes('ai') && <Door href="#/road" picture={<Robot mark="ok" className="size-20 lg:size-32" />} title="با هوش مصنوعی یه چیزی ساختم" about="یا می‌خوام بسازم، ولی نمی‌دونم بعدش چیکار کنم. سه تا سؤال جواب بده تا راهت رو بگیم." action="راهم رو نشونم بده" />}
          <Door href="#/fit" picture={<span className="relative"><FitIcon name="puzzle" className="size-16 lg:size-28" /><FitIcon name="sparkle" className="a-sway absolute -end-3 -top-3 size-8 lg:size-12" /></span>} title="نمی‌دونم به چی می‌خورم" about="ده تا سؤال ساده جواب بده تا بگیم کدوم حوزه بیشتر بهت میاد." action="تست دو دقیقه‌ای" />
        </div>
        {open.includes('html') && <p className="mt-5 text-muted">می‌خوای مستقیم سایت بسازی؟ <a href="#/map/html" className="inline-flex min-h-11 items-center font-extrabold text-ink underline decoration-crema decoration-2 underline-offset-8 active:opacity-60">از HTML و CSS شروع کن</a></p>}
      </Section>

      <Section title="هر درس این شکلیه">
        <ol className="grid list-none gap-4 lg:grid-cols-3">
          <How title="یه داستان می‌بینی" about="هر چیز تازه، جلوی چشمت توی کافه اتفاق می‌افته." picture={<div className="w-full max-w-72"><Story show={{ kind: 'pour', level: 2, max: 3, question: 'جا داره؟', answer: true, pouring: true }} /></div>} />
          <How title="یه کار کوچیک می‌کنی" about="حدس می‌زنی، جابه‌جا می‌کنی، کامل می‌کنی. بیشترش فقط با زدن روی کارت." picture={(
            <div className="grid w-full max-w-64 gap-2.5 text-center font-bold" aria-hidden="true"><span className="rounded-2xl bg-surface py-2 shadow-[0_4px_0_var(--line)]">چای</span><span className="flex items-center justify-center gap-2 rounded-2xl bg-[#35c98a] py-2 text-[#04291a] shadow-[0_4px_0_#1c8f5f]"><Icon name="check" className="size-5" />قهوه</span><span className="rounded-2xl bg-surface py-2 shadow-[0_4px_0_var(--line)]">کیک</span></div>
          )} />
          <How title="یه مهر می‌گیری" about="کارتت که پر شد، یه چیز واقعی ساختی و کافه‌ت هم بزرگ‌تر شده." picture={(
            <div className="stamp-card flex gap-3 !rounded-3xl px-5 py-6" aria-hidden="true">{[-9, 6].map((turn) => <span key={turn} className="stamp stamp-done" style={{ ['--turn' as string]: `${turn}deg` }}><Icon name="cup" className="size-9" /></span>)}<span className="stamp stamp-now"><Icon name="play" className="size-8" /></span></div>
          )} />
        </ol>
      </Section>

      <Section title="شاید بپرسی">
        <div className="max-w-3xl divide-y divide-line rounded-[28px] bg-surface px-5">
          {FAQ.map(([question, answer]) => (
            <details key={question} className="faq"><summary>{question}<Icon name="forward" className="size-5 shrink-0 text-muted" /></summary><p className="pb-5 text-lg leading-relaxed text-muted">{answer}</p></details>
          ))}
        </div>
      </Section>

      {canJoin && (
        <section className="mx-auto max-w-5xl px-4 pt-16 sm:pt-24">
          <div className="grid gap-6 rounded-[32px] bg-[#1c1e42] p-6 text-[#f1f2ff] sm:p-10 lg:grid-cols-2 lg:items-center">
            <div><h2 className="text-3xl font-black">کافه‌ت رو نگه دار</h2><p className="mt-2 text-lg text-[#c9ccf2]">با ایمیلت عضو شو تا مهرهات روی هر گوشی و کامپیوتری همراهت باشه. رمز هم لازم نیست.</p></div>
            <div className="rounded-3xl bg-surface p-5 text-ink"><JoinForm onDone={() => { location.hash = '#/'; }} /></div>
          </div>
        </section>
      )}
      <div className="mx-auto max-w-5xl px-4"><Footer remote={remote} /></div>
      <div className="glass fixed inset-x-0 bottom-0 z-10 border-t border-line px-4 pb-[max(1.1rem,env(safe-area-inset-bottom))] pt-3 lg:hidden"><div className="mx-auto max-w-xl">{cta}</div></div>
    </main>
  );
}
