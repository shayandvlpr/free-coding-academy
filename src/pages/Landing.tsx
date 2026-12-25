import { useEffect, useState, type ReactNode } from 'react';
import { Footer } from '../components/Footer.tsx';
import { Icon } from '../components/Icon.tsx';
import { JoinForm } from '../components/JoinForm.tsx';
import { Key } from '../components/Key.tsx';
import { Chips } from '../components/Stage.tsx';
import { Story } from '../components/Story.tsx';
import { SITE } from '../config.ts';
import { lessonsOf, loadLesson, TRACKS } from '../lessons/index.ts';
import type { SceneFrame, Show } from '../lessons/schema.ts';
import type { Remote } from '../lib/remote.ts';
import { fa } from '../lib/text.tsx';
import { FIRST_LESSON } from '../App.tsx';

const start = () => { location.hash = `#/lesson/${FIRST_LESSON}`; };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** حلقه‌ی واقعی بالای صفحه: عدد را عوض کن، همان تعداد فنجان شسته می‌شود. */
function Playground() {
  const [total, setTotal] = useState(3);
  const [tick, setTick] = useState(0);
  // هر دور سه ایستگاه دارد: سؤال، کار، یکی جلو. آخرش یک سؤال با جواب «نه» و پایان.
  const last = total * 3 + 1;
  useEffect(() => {
    if (tick >= last) return;
    if (calm()) { setTick(last); return; }
    const timer = setTimeout(() => setTick(tick + 1), tick === 0 ? 900 : 620);
    return () => clearTimeout(timer);
  }, [tick, last]);
  const change = (value: number) => { setTotal(value); setTick(0); };

  const round = Math.floor(tick / 3), part = tick % 3, out = round >= total;
  const show: Show = {
    kind: 'loop', check: `i <= ${total}`, step: 'i++', total,
    at: tick >= last ? 'end' : part === 0 || out ? 'check' : part === 1 ? 'work' : 'step',
    done: out ? total : round + (part > 0 ? 1 : 0), ...(part === 0 || out ? { answer: !out } : {}),
  };
  const line = show.at === 'work' ? 2 : tick >= last ? 3 : 1;
  const lit = (n: number) => (n === line ? 'bg-[rgb(255_162_74/.2)] shadow-[inset_3px_0_0_var(--crema)]' : '');

  return (
    <div className="overflow-hidden rounded-[30px] bg-surface shadow-[0_30px_60px_-34px_rgb(15_16_50/.8)]">
      <Story show={show} />
      <div className="screen !rounded-none pb-4 pt-3">
        <pre className="code !text-[14px] !leading-9 sm:!text-[16px]">
          <span className={`flex items-center px-4 ${lit(1)}`}><span className="tok-keyword">for</span> (<span className="tok-keyword">int</span> i = <span className="tok-number">1</span>; i &lt;= <b className="mx-1 inline-grid h-7 min-w-7 place-items-center rounded-lg bg-crema px-1.5 text-[#2b1500]">{total}</b>; i++) {'{'}</span>
          <span className={`block px-4 ${lit(2)}`}>    <span className="tok-function">beshoor</span>(<span className="tok-string">"fenjan"</span>);</span>
          <span className={`block px-4 ${lit(3)}`}>{'}'}</span>
        </pre>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
        <p className="font-bold">چند تا فنجون بشورم؟</p>
        <div className="flex gap-2" role="group" aria-label="تعداد فنجون">
          {[1, 2, 3, 4, 5].map((n) => <Key key={n} tone={n === total ? 'crema' : 'plain'} data-down={n === total} aria-pressed={n === total} className="!min-h-11 min-w-11 !px-0 font-mono text-lg" onClick={() => change(n)}>{fa(n)}</Key>)}
        </div>
      </div>
    </div>
  );
}

const SCENES = [
  ['if', 'cpp-02-01-if', 'تصمیم'], ['while', 'cpp-03-02-while', 'تکرار'], ['vector', 'cpp-04-04-push', 'لیست'], ['function', 'cpp-05-02-return', 'تابع'],
  ['sort', 'cpp-09-04-bubble', 'مرتب کردن'], ['recursion', 'cpp-09-06-recursion', 'بازگشتی'],
] as const;

/** صحنه‌های واقعی درس‌ها، خودشان پخش می‌شوند. */
function Theatre() {
  const [picked, setPicked] = useState(0);
  const [scene, setScene] = useState<SceneFrame[]>([]);
  const [at, setAt] = useState(0);
  useEffect(() => {
    let alive = true;
    loadLesson(SCENES[picked][1]).then((lesson) => {
      const step = lesson.steps[0];
      if (alive && step.type === 'learn') { setScene(step.scene); setAt(0); }
    }).catch(() => {});
    return () => { alive = false; };
  }, [picked]);
  useEffect(() => {
    if (!scene.length || calm()) return;
    const timer = setTimeout(() => setAt((at + 1) % scene.length), at === scene.length - 1 ? 3600 : 2300);
    return () => clearTimeout(timer);
  }, [scene, at]);
  const frame = scene[at];
  return (
    <div className="grid gap-4 lg:grid-cols-[220px_1fr] lg:items-start">
      <div className="grid grid-cols-3 gap-2 lg:grid-cols-1" role="tablist" aria-label="مفهوم‌ها">
        {SCENES.map(([code, id, name], i) => (
          <Key key={id} role="tab" aria-selected={i === picked} tone={i === picked ? 'screen' : 'plain'} data-down={i === picked} className="min-h-14 flex-col !gap-0 !px-1 lg:flex-row lg:justify-between lg:!px-4" onClick={() => setPicked(i)}>
            <span className="font-extrabold leading-tight">{name}</span><span dir="ltr" className="font-mono text-xs opacity-75">{code}</span>
          </Key>
        ))}
      </div>
      <div className="min-h-[20rem] overflow-hidden rounded-[30px] bg-surface pb-2">
        {frame?.show && <>
          <div className="mx-auto max-w-lg"><Story show={frame.show} /><Chips frame={frame} /></div>
          <p key={at} className="a-rise mx-4 mb-3 min-h-14 rounded-2xl bg-raised px-4 py-3 text-center text-lg font-bold">{frame.say}</p>
        </>}
      </div>
    </div>
  );
}

const MOVES: [string, string, string][] = [
  ['ببین', 'یه صحنه از کافه، خط‌به‌خط با کد.', 'cout << "Salam";'],
  ['حدس بزن', 'قبل از اجرا بگو چی چاپ می‌شه.', '2 + 3 = ?'],
  ['کامل کن', 'جای خالی رو با زدن روی کارت پر کن.', 'if (cake ▢ 0)'],
  ['درست کن', 'صندوق خرابه! اشتباهش رو پیدا کن.', 'int tea = 50'],
  ['بنویس', 'حالا خودت بنویس. گیر کردی، راهنما هست.', 'int total = …'],
];

const FAQ: [string, string][] = [
  ['من هیچی بلد نیستم. می‌تونم؟', 'آره، دقیقاً برای تو ساخته شده. از «چاپ کردن یه سلام» شروع می‌کنیم و هر درس فقط یه چیز جدید داره.'],
  ['باید چیزی نصب کنم؟', `نه. کدت داخل همین مرورگر اجرا می‌شه. فقط بار اول که کد خودت رو اجرا کنی، موتور ++C (حدود ${fa(__CPP_MB__)} مگابایت) یه بار دانلود می‌شه، پس با وای‌فای بهتره.`],
  ['چرا اول ++C؟', 'چون فکر برنامه‌نویسی رو درست یادت می‌ده، همون‌طور که توی دانشگاه شروع می‌کنن. بعدش هر زبان دیگه‌ای راحت‌تره.'],
  ['حتماً باید از اول برم؟', 'نه. هیچ مرحله‌ای قفل نیست. اگه مبانی رو بلدی، مستقیم برو سراغ طراحی سایت.'],
  ['پولیه؟', 'نه، رایگانه و کدش هم بازه.'],
];

const Section = ({ title, about, children }: { title: string; about?: string; children: ReactNode }) => (
  <section className="mx-auto max-w-5xl px-4 pt-16 sm:pt-24">
    <h2 className="text-3xl font-black sm:text-4xl">{title}</h2>
    {about && <p className="mt-2 max-w-xl text-lg text-muted">{about}</p>}
    <div className="mt-7">{children}</div>
  </section>
);

export function Landing({ remote, started }: { remote: Remote; started: boolean }) {
  const [basics, php, react] = TRACKS;
  const canJoin = !!remote.members && !remote.me;
  const go = started ? () => { location.hash = '#/'; } : start;
  const label = started ? 'برو به کافه‌ت' : 'شروع کن، رایگانه';
  return (
    <main className="overflow-x-clip pb-[env(safe-area-inset-bottom)]">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 pb-2 pt-[max(1rem,env(safe-area-inset-top))]">
        <span className="flex items-center gap-2 text-2xl font-black"><img src="./icon.svg" alt="" width="40" height="40" className="size-10" />{SITE.name}</span>
        {canJoin && <a href="#/join" className="inline-flex min-h-11 items-center rounded-2xl bg-surface px-4 font-bold transition active:scale-95">ورود</a>}
      </header>

      <section className="mx-auto grid max-w-5xl gap-8 px-4 pt-6 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-12 lg:pt-14">
        <div>
          <h1 className="text-[2.6rem] font-black !leading-[1.3] sm:text-6xl">کد بنویس،<br />کافه بچرخون.</h1>
          <p className="mt-4 max-w-md text-xl leading-relaxed text-muted">برنامه‌نویسی از صفر، به فارسی ساده. هر درس حدود ۴ دقیقه‌ست و همین‌جا توی مرورگر انجام می‌شه.</p>
          <Key big tone="crema" className="mt-6 w-full !min-h-16 text-xl sm:w-auto sm:px-12" onClick={go}><Icon name="play" />{label}</Key>
          {!started && <p className="mt-4 text-muted">درس اول همین الان بازه، بدون عضویت.</p>}
        </div>
        <Playground />
      </section>

      <Section title="چیزهای سخت، به زبون کافه" about="هر مفهوم یه صحنه‌ست که جلوی چشمت اتفاق می‌افته. این‌ها از خود درس‌هاست."><Theatre /></Section>

      <Section title="هر درس، پنج حرکت" about="هیچ‌وقت با صفحه‌ی خالی تنها نمی‌مونی. از نگاه کردن شروع می‌شه و به نوشتن می‌رسه.">
        <ol className="grid list-none gap-3 sm:grid-cols-5">
          {MOVES.map(([name, about, code], i) => (
            <li key={name} className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-1 rounded-3xl bg-surface p-4 sm:flex sm:flex-col sm:items-stretch">
              <span className="row-span-2 grid size-12 place-items-center rounded-2xl bg-raised text-xl font-black text-crema-text">{fa(i + 1)}</span>
              <h3 className="text-xl font-extrabold">{name}</h3>
              <p className="leading-relaxed text-muted sm:flex-1">{about}</p>
              <code dir="ltr" className="screen col-span-2 mt-2 block overflow-hidden whitespace-nowrap !rounded-xl px-3 py-2 font-mono text-[13px]">{code}</code>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="اول مبانی، بعد طراحی سایت" about="دو تا دوره‌ی جدا. هر مرحله یه کارت مهره: چند تا درس، چند تا مهر، و آخرش یه چیز واقعی که خودت ساختی.">
        <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
          <div className="stamp-card p-6" style={{ ['--ink' as string]: '#2f6fe8' }}>
            <p className="font-bold text-[#7a5a3a]">دوره‌ی اول، فقط با ++C</p>
            <h3 className="text-3xl font-black">مبانی برنامه‌نویسی</h3>
            <p className="mt-1 text-lg text-[#5b4a3a]">{fa(basics.chapters.length)} مرحله و {fa(lessonsOf(basics).length)} درس کوتاه. مثل دانشگاه، ولی شیرین.</p>
            <ol className="mt-5 flex list-none flex-wrap gap-2">
              {basics.chapters.map((c, i) => <li key={c.title} className="flex items-center gap-2 rounded-full border-2 border-[#ead9bd] py-1 pe-4 ps-1.5 font-bold"><span className="grid size-7 place-items-center rounded-full bg-[#2f6fe8] text-sm text-white">{fa(i + 1)}</span>{c.title}</li>)}
            </ol>
            <p className="mt-5 flex items-center gap-2 border-t border-dashed border-[#dcc6a6] pt-4 font-bold"><Icon name="star" className="size-5 text-[#b45a10]" />آخرش: صندوق کامل یه کافه رو خودت می‌نویسی</p>
          </div>
          <div className="flex flex-col gap-5">
            <div className="stamp-card flex-1 p-6">
              <p className="font-bold text-[#7a5a3a]">دوره‌ی دوم</p>
              <h3 className="text-3xl font-black">طراحی سایت</h3>
              <h4 className="mt-4 text-xl font-extrabold text-[#5a37c4]">{php.name}</h4>
              <p className="text-[#5b4a3a]">پشت‌صحنه‌ی سایت‌ها و هوک‌های وردپرس. {fa(lessonsOf(php).length)} درسش آماده‌ست و بقیه تو راهه.</p>
              <h4 className="mt-4 text-xl font-extrabold text-[#7d5600]">{react.name}</h4>
              <p className="text-[#5b4a3a]">چیزی که مشتری می‌بینه و لمس می‌کنه. به‌زودی.</p>
            </div>
          </div>
        </div>
      </Section>

      <Section title="شاید بپرسی">
        <div className="max-w-3xl divide-y divide-line rounded-[28px] bg-surface px-5">
          {FAQ.map(([question, answer]) => (
            <details key={question} className="faq"><summary>{question}<Icon name="forward" className="size-5 shrink-0 text-muted" /></summary><p className="pb-5 text-lg leading-relaxed text-muted">{answer}</p></details>
          ))}
        </div>
      </Section>

      <section className="mx-auto max-w-5xl px-4 pt-16 sm:pt-24">
        <div className="grid gap-6 rounded-[32px] bg-[#1c1e42] p-6 text-[#f1f2ff] sm:p-10 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-3xl font-black sm:text-4xl">اولین فنجون با تو</h2>
            <p className="mt-2 text-lg text-[#c9ccf2]">{canJoin ? 'با ایمیلت عضو شو تا کافه‌ت روی هر دستگاهی همراهت باشه. یا اول یه درس رو امتحان کن.' : 'چهار دقیقه وقت داری؟ همین کافیه.'}</p>
            {canJoin && <Key big tone="screen" className="mt-5" onClick={go}>{started ? label : 'اول امتحان می‌کنم'}</Key>}
          </div>
          {canJoin ? <div className="rounded-3xl bg-surface p-5 text-ink"><JoinForm onDone={() => { location.hash = '#/'; }} /></div>
            : <Key big tone="crema" className="!min-h-16 text-xl" onClick={go}><Icon name="play" />{label}</Key>}
        </div>
      </section>
      <div className="mx-auto max-w-5xl px-4"><Footer remote={remote} /></div>
    </main>
  );
}
