import { useEffect, useState } from 'react';
import { FitIcon } from '../components/FitIcon.tsx';
import { Icon } from '../components/Icon.tsx';
import { Key } from '../components/Key.tsx';
import { Mascot, Says } from '../components/Mascot.tsx';
import content from '../content/fit.json';
import { LESSONS } from '../lessons/index.ts';
import type { Fit as FitContent } from '../lessons/schema.ts';
import { getProgress, update } from '../lib/progress.ts';
import { play } from '../lib/sound.ts';
import { fa } from '../lib/text.tsx';
import { StepLayout } from '../steps/StepLayout.tsx';

const { fields, questions } = content as FitContent;
type Field = FitContent['fields'][number];

/** بیشترین انتخاب جلوتر است. مساوی شد؟ آن که آخرین بار انتخاب شده. */
function rank(answers: number[]): Field[] {
  const picks = answers.map((option, q) => questions[q].options[option].field);
  const score = (f: Field) => picks.filter((p) => p === f.id).length * 100 + picks.lastIndexOf(f.id);
  return fields.toSorted((a, b) => score(b) - score(a));
}

/** تست «به کدوم حوزه می‌خوری؟»: ده انتخاب از زندگی توی کافه، آخرش دو حوزه و اولین قدم. */
export function Fit() {
  const [answers, setAnswers] = useState<number[]>([]);
  const [stage, setStage] = useState<'intro' | 'ask' | 'result'>(() => (getProgress().fit.length ? 'result' : 'intro'));
  const [picked, setPicked] = useState<number | null>(null);
  const at = answers.length;

  // کمی مکث، تا کاربر انتخابش را ببیند
  useEffect(() => {
    if (picked === null) return;
    const timer = setTimeout(() => {
      const next = [...answers, picked];
      setPicked(null); setAnswers(next);
      if (next.length === questions.length) { update({ fit: rank(next).slice(0, 2).map((f) => f.id) }); setStage('result'); play('finish'); }
    }, 380);
    return () => clearTimeout(timer);
  }, [picked]);

  const restart = () => { setAnswers([]); setStage('ask'); };
  return (
    <div className="fixed inset-0 flex h-dvh flex-col bg-bg">
      <header className="mx-auto flex w-full max-w-xl shrink-0 items-center gap-3 px-4 pb-2 pt-[max(.75rem,env(safe-area-inset-top))]">
        <a href="#/" aria-label="بستن" className="grid size-11 shrink-0 place-items-center rounded-2xl text-muted transition active:scale-95 active:bg-line"><Icon name="close" /></a>
        {stage === 'ask' && <>
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={at} aria-label="پیشرفت تست"><div className="h-full rounded-full bg-crema transition-[width] duration-500" style={{ width: `${((at + 0.4) / questions.length) * 100}%` }} /></div>
          <span className="text-sm font-bold text-muted">{fa(at + 1)}/{fa(questions.length)}</span>
        </>}
      </header>
      {stage === 'intro' && <Intro onStart={() => setStage('ask')} />}
      {stage === 'ask' && at < questions.length && (
        <main className="scroll-slim min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
          <div key={at} className="a-slide mx-auto flex max-w-xl flex-col gap-4 px-4 pb-8 pt-3">
            <h1 className="min-h-16 text-2xl font-black">{questions[at].question}</h1>
            {questions[at].options.map((option, i) => (
              <Key key={option.text} tone={picked === i ? 'crema' : 'plain'} data-down={picked === i} disabled={picked !== null} className="!justify-start !gap-4 px-4 py-4 text-start !opacity-100" onClick={() => setPicked(i)}>
                <span className="grid size-16 place-items-center rounded-2xl bg-bg"><FitIcon name={option.icon} /></span><span className="flex-1 text-balance text-lg leading-relaxed">{option.text}</span>
              </Key>
            ))}
            {at > 0 && <button type="button" onClick={() => setAnswers(answers.slice(0, -1))} className="mx-auto min-h-11 px-4 font-bold text-muted transition active:opacity-60">برگرد به سؤال قبل</button>}
          </div>
        </main>
      )}
      {stage === 'result' && <Result answers={answers} onAgain={restart} />}
    </div>
  );
}

const Intro = ({ onStart }: { onStart: () => void }) => (
  <StepLayout bar={<Key big tone="crema" className="flex-1" onClick={onStart}><Icon name="play" />شروع</Key>}>
    <div className="grid justify-items-center gap-4 pt-10 text-center">
      <div className="flex items-end" aria-hidden="true"><FitIcon name="palette" className="size-16 -rotate-12" /><Mascot mood="think" className="size-36" /><FitIcon name="gears" className="size-16 rotate-12" /></div>
      <h1 className="text-3xl font-black">به کدوم حوزه می‌خوری؟</h1>
      <p className="max-w-sm text-lg leading-relaxed text-muted">ده تا سؤال ساده درباره‌ی یه کافه. درست و غلط نداره، هرکدوم به دلت نزدیک‌تره رو بزن.</p>
    </div>
  </StepLayout>
);

function Result({ answers, onAgain }: { answers: number[]; onAgain: () => void }) {
  const [first, second] = answers.length ? rank(answers) : getProgress().fit.map((id) => fields.find((f) => f.id === id)!).filter(Boolean);
  if (!first) return <Intro onStart={onAgain} />;
  const said = answers.map((option, q) => questions[q].options[option]).filter((o) => o.field === first.id).slice(0, 2);
  return (
    <StepLayout bar={<>
      <Key big className="!px-4" onClick={onAgain} aria-label="دوباره تست بده"><Icon name="reset" /></Key>
      <Key big tone="crema" className="min-w-0 flex-1" onClick={() => { location.hash = `#/lesson/${first.start}`; }}><Icon name="play" /><span className="truncate">اولین قدم رو بردار</span></Key>
    </>}>
      <Says mood="wow"><p className="text-[17px]">توی کافه‌ی ما، تو <b>{first.nick}</b> هستی!</p></Says>
      <section className="stamp-card a-rise p-6">
        <p className="font-bold text-[#7a5a3a]">بیشتر از همه بهت می‌خوره</p>
        <h1 className="text-3xl font-black">{first.name}</h1>
        <p className="mt-2 text-lg leading-relaxed">{first.about}</p>
        <h2 className="mt-5 font-extrabold text-[#9a4a08]">یه روز کاریش</h2>
        <p className="leading-relaxed">{first.day}</p>
        <h2 className="mt-4 font-extrabold text-[#9a4a08]">چرا تو؟</h2>
        <p className="leading-relaxed">{first.sign}</p>
        {said.length > 0 && <ul className="mt-2 flex list-none flex-col gap-2">{said.map((o) => <li key={o.text} className="flex items-center gap-3 rounded-2xl bg-[#f3e6d2] px-3 py-2 font-bold leading-snug"><FitIcon name={o.icon} className="size-9" />{o.text}</li>)}</ul>}
        <div className="mt-5 border-t border-dashed border-[#dcc6a6] pt-4">
          <h2 className="font-extrabold text-[#9a4a08]">از کجا شروع کنم؟</h2>
          <p className="leading-relaxed">اولین درس: <b>{LESSONS[first.start].title}</b>. {first.then}</p>
        </div>
      </section>
      {second && (
        <section className="rounded-[28px] bg-surface p-5">
          <p className="text-sm font-bold text-muted">این هم بهت می‌خوره</p>
          <h2 className="text-xl font-black">{second.name}</h2>
          <p className="leading-relaxed text-muted">{second.about}</p>
          <a href={`#/lesson/${second.start}`} className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-2xl bg-raised px-4 font-bold transition active:scale-95">با این شروع می‌کنم<Icon name="forward" className="size-5" /></a>
        </section>
      )}
      <p className="text-center text-sm text-muted">این یه راهنماییه، نه یه تست علمی. هر وقت خواستی مسیرت رو عوض کن.</p>
    </StepLayout>
  );
}
