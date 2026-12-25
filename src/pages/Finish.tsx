import { useEffect } from 'react';
import { Cafe, inYard } from '../components/Cafe.tsx';
import { Icon } from '../components/Icon.tsx';
import { Key } from '../components/Key.tsx';
import { LESSONS, nextLesson, splitTitle, TRACKS } from '../lessons/index.ts';
import type { Lesson } from '../lessons/schema.ts';
import { BEANS_PER_LESSON, BEANS_PER_STEP, useProgress } from '../lib/progress.ts';
import { play } from '../lib/sound.ts';
import { fa, Rich } from '../lib/text.tsx';
import { StepLayout } from '../steps/StepLayout.tsx';

/** باران دانه‌ی قهوه */
const Rain = () => (
  <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden motion-reduce:hidden" aria-hidden="true">
    {Array.from({ length: 22 }, (_, i) => (
      <span key={i} className="absolute top-0" style={{ left: `${(i * 37) % 100}%`, animation: `fall ${2 + (i % 5) * 0.35}s ${(i % 7) * 0.13}s ease-in both`, ['--spin' as string]: `${i % 2 ? 420 : -420}deg` }}>
        <Icon name="bean" className={i % 3 ? 'size-6' : 'size-8'} />
      </span>
    ))}
  </div>
);

export function Finish({ lesson, earned }: { lesson: Lesson; earned: boolean }) {
  const progress = useProgress();
  const next = nextLesson((id) => !!progress.lessons[id]?.done, lesson.id, TRACKS);
  useEffect(() => play('finish'), []);

  return (
    <>
      {earned && <Rain />}
      <StepLayout bar={<>
        <Key big className={next ? '' : 'flex-1'} onClick={() => { location.hash = '#/'; }}>کافه</Key>
        {next && <Key big tone="crema" className="min-w-0 flex-1" onClick={() => { location.hash = `#/lesson/${next.id}`; }}>
          <span className="truncate">بعدی: {splitTitle(next.title)[0]}</span>
        </Key>}
      </>}>
        <h1 className="a-pop pt-2 text-center text-3xl font-black">{earned ? `${lesson.reward.name} مال تو شد!` : 'یه بار دیگه هم تمومش کردی!'}</h1>
        <div className="a-rise overflow-hidden rounded-[28px] shadow-[0_18px_40px_-24px_rgb(15_16_50/.7)]">
          <Cafe has={(item) => Object.values(LESSONS).some((l) => l.reward.item === item && progress.lessons[l.id]?.done)} yard={inYard(lesson.reward.item)} className="block w-full" />
        </div>
        {earned && <p className="flex items-center justify-center gap-2 text-lg font-extrabold"><Icon name="bean" className="size-7" />{fa(lesson.steps.length * BEANS_PER_STEP + BEANS_PER_LESSON)} دونه قهوه گرفتی</p>}
        <div className="rounded-3xl bg-surface p-5">
          <h2 className="mb-1 font-extrabold text-crema-text">اگه فقط یه چیز یادت بمونه</h2>
          <p className="text-lg"><Rich text={lesson.recap} /></p>
        </div>
      </StepLayout>
    </>
  );
}
