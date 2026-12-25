import { useState } from 'react';
import { CodeBlock } from '../components/Code.tsx';
import { Key } from '../components/Key.tsx';
import { Preview } from '../components/Preview.tsx';
import { Receipt } from '../components/Stage.tsx';
import { fillBlanks } from '../lessons/grade.ts';
import type { StepOf } from '../lessons/schema.ts';
import { play } from '../lib/sound.ts';
import type { StepProps } from './index.tsx';
import { praise, Question, StepLayout, type Feedback } from './StepLayout.tsx';
import { kindOf } from './useRunner.ts';

export function Fill({ step, lesson, index, onNext }: StepProps<StepOf<'fill'>>) {
  const [slots, setSlots] = useState<(number | null)[]>(step.answer.map(() => null));
  const [feedback, setFeedback] = useState<Feedback>(null);
  const done = feedback?.ok;
  const filled = fillBlanks(step.code, step.answer);
  const full = slots.every((s) => s !== null);

  function put(choice: number) {
    const empty = slots.indexOf(null);
    // فقط یک جای خالی داریم؟ کارت تازه جای قبلی را می‌گیرد
    const slot = empty >= 0 ? empty : slots.length === 1 ? 0 : -1;
    if (slot < 0) return;
    setSlots(slots.with(slot, choice));
    setFeedback(null);
  }

  function check() {
    const ok = slots.every((choice, i) => step.choices[choice!] === step.answer[i]);
    play(ok ? 'right' : 'wrong');
    setFeedback(ok ? { ok, title: praise(index), text: step.why } : { ok, title: 'این نشد، یه کارت دیگه امتحان کن' });
  }

  return (
    <StepLayout feedback={feedback}
      bar={done ? <Key big tone="ok" className="flex-1" onClick={onNext}>ادامه</Key>
        : <Key big tone="crema" className="flex-1" disabled={!full} onClick={check}>بررسی کن</Key>}>
      <Question>{step.question}</Question>
      <CodeBlock language={kindOf(lesson, step)} code={step.code} page={step.page} blank={(i) => (
        <button type="button" disabled={done} onClick={() => { setSlots(slots.with(i, null)); setFeedback(null); }}
          aria-label={slots[i] === null ? 'جای خالی' : `برداشتن ${step.choices[slots[i]]}`}
          className={`mx-0.5 inline-block min-h-8 min-w-14 rounded-lg border-2 px-2 align-middle font-bold leading-7 ${slots[i] === null ? 'border-dashed border-crema/70 bg-white/5' : `a-pop border-transparent ${done ? 'bg-[#35c98a] text-[#04291a]' : 'bg-crema text-[#2b1500]'}`}`}>
          {slots[i] === null ? ' ' : step.choices[slots[i]]}
        </button>
      )} />
      <div dir="ltr" className="flex flex-wrap justify-center gap-4 py-3">
        {step.choices.map((choice, i) => (
          <Key key={choice} tone="screen" className="min-h-14 min-w-16 px-5 font-mono text-lg" disabled={done || slots.includes(i)} onClick={() => put(i)}>{choice}</Key>
        ))}
      </div>
      {done && (lesson.track === 'html' ? <Preview html={step.page ?? filled} css={step.page && filled} wide={step.wide} /> : <Receipt text={step.output} />)}
    </StepLayout>
  );
}
