import { useState } from 'react';
import { FitIcon } from '../components/FitIcon.tsx';
import { Icon } from '../components/Icon.tsx';
import { Key } from '../components/Key.tsx';
import { Says } from '../components/Mascot.tsx';
import content from '../content/road.json';
import { fits } from '../lessons/grade.ts';
import { LESSONS, splitTitle } from '../lessons/index.ts';
import type { Road as RoadContent } from '../lessons/schema.ts';
import { update, useProgress } from '../lib/progress.ts';
import { fa } from '../lib/text.tsx';
import { StepLayout } from '../steps/StepLayout.tsx';

const { questions, stops, notes } = content as unknown as RoadContent;

/** «چی ساختی؟»: سه سؤال، بعد فقط قدم‌هایی که همین آدم لازم دارد. */
export function Road() {
  const progress = useProgress();
  const [answers, setAnswers] = useState<Record<string, string>>(progress.road);
  const at = questions.findIndex((q) => !answers[q.id]);
  const asking = at >= 0;

  function choose(id: string) {
    const next = { ...answers, [questions[at].id]: id };
    setAnswers(next);
    if (questions.every((q) => next[q.id])) update({ road: next });
  }
  const back = () => { const { [questions[at - 1].id]: _, ...rest } = answers; setAnswers(rest); };

  return (
    <div className="fixed inset-0 flex h-dvh flex-col bg-bg">
      <header className="mx-auto flex w-full max-w-xl items-center gap-3 px-3 pt-[max(.5rem,env(safe-area-inset-top))]">
        <a href="#/" aria-label="بستن" className="grid size-11 shrink-0 place-items-center rounded-2xl transition active:scale-90"><Icon name="close" /></a>
        {asking && <>
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={at} aria-label="پیشرفت سؤال‌ها"><div className="h-full rounded-full bg-crema transition-[width] duration-500" style={{ width: `${((at + 0.4) / questions.length) * 100}%` }} /></div>
          <span className="text-sm font-bold text-muted">{fa(at + 1)}/{fa(questions.length)}</span>
        </>}
      </header>
      {asking ? (
        <main className="scroll-slim min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
          <div key={at} className="a-slide mx-auto flex max-w-xl flex-col gap-4 px-4 pb-8 pt-3">
            <h1 className="text-balance text-2xl font-black">{questions[at].question}</h1>
            {questions[at].options.map((o) => (
              <Key key={o.id} className="!justify-start !gap-4 px-4 py-3 text-start" onClick={() => choose(o.id)}>
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-bg"><FitIcon name={o.icon} className="size-10" /></span><span className="flex-1 text-balance text-lg leading-relaxed">{o.text}</span>
              </Key>
            ))}
            {at > 0 && <button type="button" onClick={back} className="mx-auto min-h-11 px-4 font-bold text-muted transition active:opacity-60">برگرد به سؤال قبل</button>}
          </div>
        </main>
      ) : <Result answers={answers} done={(id) => !!progress.lessons[id]?.done} onAgain={() => setAnswers({})} />}
    </div>
  );
}

function Result({ answers, done, onAgain }: { answers: Record<string, string>; done: (id: string) => boolean; onAgain: () => void }) {
  const road = stops.filter((s) => fits(s.when, answers));
  const now = road.findIndex((s) => !done(s.lesson));
  const note = notes.find((n) => fits(n.when, answers));
  return (
    <StepLayout bar={<>
      <Key big className="!px-4" onClick={onAgain} aria-label="از اول جواب بده"><Icon name="reset" /></Key>
      <Key big tone="crema" className="min-w-0 flex-1" onClick={() => { location.hash = now < 0 ? '#/' : `#/lesson/${road[now].lesson}`; }}><Icon name="play" /><span className="truncate">{now < 0 ? 'برو به کافه‌ت' : now === 0 ? 'قدم اول رو بردار' : 'قدم بعدی'}</span></Key>
    </>}>
      <Says mood={now < 0 ? 'wow' : 'happy'}><p className="text-[17px]">{now < 0 ? 'همه‌ی راه رو رفتی! پروژه‌ت رو به یکی نشون بده.' : 'این راه مخصوص پروژه‌ی توئه. فقط به قدم نارنجی فکر کن.'}</p></Says>
      <section className="stamp-card a-rise p-5">
        <h1 className="text-2xl font-black">نقشه‌ی راه تو</h1>
        <ol className="mt-4 list-none">
          {road.map((stop, i) => {
            const isDone = done(stop.lesson), isNow = i === now;
            return (
              <li key={stop.title} className="relative pb-2 ps-14 last:pb-0">
                {i < road.length - 1 && <span className="absolute bottom-0 start-[19px] top-5 w-1 rounded-full bg-[#e8d5b5]" />}
                <span className={`absolute start-0 top-1.5 grid size-10.5 place-items-center rounded-full font-black ${isDone ? 'bg-[#0f8a6a] text-white' : isNow ? 'bg-crema' : 'bg-[#f3e6d2]'}`}>{isDone ? <Icon name="check" className="size-5" /> : fa(i + 1)}</span>
                <a href={`#/lesson/${stop.lesson}`} className={`block min-h-11 rounded-2xl px-3 py-2 transition active:scale-[.98] ${isNow ? 'bg-[#ffe0bb]' : ''}`}>
                  <b className="block text-lg font-extrabold leading-snug">{stop.title}</b>
                  <span className="block leading-relaxed text-[#5b4a3a]">{stop.why}</span>
                  {isNow && <span className="mt-1 block text-sm font-bold text-[#9a4a08]">درس «{splitTitle(LESSONS[stop.lesson].title)[0]}»، حدود {fa(LESSONS[stop.lesson].minutes)} دقیقه</span>}
                </a>
              </li>
            );
          })}
        </ol>
      </section>
      {note && <p className="flex items-start gap-3 rounded-[28px] bg-surface p-4 text-lg leading-relaxed"><FitIcon name="bulb" className="size-10" /><span>{note.text}</span></p>}
    </StepLayout>
  );
}
