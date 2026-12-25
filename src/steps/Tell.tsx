import { useEffect, useState } from 'react';
import { Icon } from '../components/Icon.tsx';
import { Key } from '../components/Key.tsx';
import { Says } from '../components/Mascot.tsx';
import { Story } from '../components/Story.tsx';
import type { StepOf } from '../lessons/schema.ts';
import { Rich } from '../lib/text.tsx';
import type { StepProps } from './index.tsx';
import { readingTime } from './Learn.tsx';
import { StepLayout } from './StepLayout.tsx';

/** داستان بدون کد: تصویر جلو می‌رود و فنجون تعریف می‌کند. */
export function Tell({ step, onNext }: StepProps<StepOf<'tell'>>) {
  const [at, setAt] = useState(-1); // ‎-1 یعنی هنوز شروع نشده
  const count = step.scene.length;
  const over = at >= count;
  const frame = step.scene[Math.min(Math.max(at, 0), count - 1)];

  useEffect(() => {
    if (at < 0 || over) return;
    const timer = setTimeout(() => setAt(at + 1), readingTime(frame.say));
    return () => clearTimeout(timer);
  }, [at]);

  const says = at < 0 ? step.text : over ? step.after : frame.say;
  const mark = frame.show.kind === 'order' ? frame.show.mark : undefined;
  return (
    <StepLayout bar={at < 0 ? <Key big tone="crema" className="flex-1" onClick={() => setAt(0)}><Icon name="play" />نشونم بده</Key>
      : over ? <><Key big className="!px-4" onClick={() => setAt(0)} aria-label="دوباره ببین"><Icon name="reset" /></Key><Key big tone="crema" className="flex-1" onClick={onNext}>فهمیدم، بعدی</Key></>
        : <Key big className="flex-1" onClick={() => setAt(at + 1)}>بزن جلو</Key>}>
      <Says mood={over ? 'wow' : mark === 'bad' ? 'oops' : at < 0 ? 'happy' : 'think'}><p key={says} aria-live="polite" className="a-rise min-h-16 text-[17px]"><Rich text={says} /></p></Says>
      <div className="overflow-hidden rounded-[24px] bg-surface"><Story show={frame.show} /></div>
      <div className="flex justify-center gap-1.5" aria-hidden="true">{step.scene.map((_, i) => <i key={i} className={`h-2 rounded-full transition-all ${i === at ? 'w-6 bg-crema' : 'w-2 bg-line'}`} />)}</div>
    </StepLayout>
  );
}
