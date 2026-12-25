import { useState } from 'react';
import { Icon } from '../components/Icon.tsx';
import { Key } from '../components/Key.tsx';
import type { StepOf } from '../lessons/schema.ts';
import { play } from '../lib/sound.ts';
import { fa } from '../lib/text.tsx';
import type { StepProps } from './index.tsx';
import { praise, Question, StepLayout, type Feedback } from './StepLayout.tsx';

/** کارت‌ها یکی‌یکی می‌آیند و کاربر سبد هرکدام را می‌گوید. */
export function Sort({ step, index, onNext }: StepProps<StepOf<'sort'>>) {
  const [at, setAt] = useState(0);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const placed = feedback?.ok ? at + 1 : at;
  const item = step.items[at];
  const last = at === step.items.length - 1;

  function put(bucket: number) {
    const ok = item.to === bucket;
    play(ok ? 'right' : 'wrong');
    setFeedback({ ok, title: ok ? praise(index + at) : 'اون یکی سبد رو بزن', text: item.why });
  }
  const forward = () => { if (last) return onNext(); setAt(at + 1); setFeedback(null); };

  return (
    <StepLayout feedback={feedback}
      bar={feedback?.ok ? <Key big tone="ok" className="flex-1" onClick={forward}>{last ? 'ادامه' : 'کارت بعدی'}</Key>
        : step.buckets.map((name, i) => <Key key={name} big tone={i ? 'plain' : 'crema'} className="min-w-0 flex-1 !px-2 !text-base" onClick={() => put(i)}>{name}</Key>)}>
      <Question>{step.question}</Question>
      <div className="relative">
        {!last && <span className="absolute inset-x-5 -bottom-2 h-full rounded-3xl bg-raised" aria-hidden="true" />}
        <div key={at} className={`a-pop relative grid min-h-32 place-items-center rounded-3xl bg-surface px-5 py-6 text-center shadow-[0_12px_30px_-18px_rgb(15_16_50/.6)] ${feedback?.ok ? 'ring-3 ring-[#35c98a]' : ''}`}>
          <p className="text-balance text-xl font-extrabold leading-relaxed">{item.text}</p>
          <span className="absolute end-4 top-3 text-sm font-bold text-muted">{fa(at + 1)}/{fa(step.items.length)}</span>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {step.buckets.map((name, i) => (
          <div key={name} className="min-h-28 rounded-3xl border-2 border-dashed border-line p-3">
            <h3 className="mb-2 flex items-center gap-1.5 text-sm font-extrabold text-muted"><Icon name="cards" className="size-4" />{name}</h3>
            <ul className="grid list-none gap-1.5">{step.items.slice(0, placed).filter((x) => x.to === i).map((x) => <li key={x.text} className="a-rise rounded-xl bg-surface px-3 py-1.5 text-sm font-bold leading-relaxed">{x.text}</li>)}</ul>
          </div>
        ))}
      </div>
    </StepLayout>
  );
}
