import { useEffect } from 'react';
import { Cafe, inYard, owns } from '../components/Cafe.tsx';
import { Icon } from '../components/Icon.tsx';
import { Key } from '../components/Key.tsx';
import { isFull, StampCard } from '../components/StampCard.tsx';
import { nextLesson, splitTitle, stageOf, TRACKS } from '../lessons/index.ts';
import type { Lesson } from '../lessons/schema.ts';
import { BEANS_PER_LESSON, BEANS_PER_STEP, useProgress } from '../lib/progress.ts';
import { play } from '../lib/sound.ts';
import { fa, Rich } from '../lib/text.tsx';
import { INK } from './Home.tsx';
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
  const done = (id: string) => !!progress.lessons[id]?.done;
  const next = nextLesson(done, lesson.id, TRACKS);
  const { track, stage, index } = stageOf(lesson.id);
  const full = earned && isFull(stage, done);
  const after = track.chapters[index + 1];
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
        <h1 className="a-pop pt-2 text-center text-3xl font-black">{full ? `کارت «${stage.title}» پر شد!` : earned ? 'یه مهر دیگه خورد!' : 'یه بار دیگه هم تمومش کردی!'}</h1>
        {full && <p className="text-center text-lg">حالا این رو بلدی: {stage.goal}.{after?.lessons.length ? ` کارت بعدی: ${after.title}` : ''}</p>}
        <div className="a-rise"><StampCard stage={stage} index={index} color={INK[track.id]} done={done} fresh={earned ? lesson.id : undefined} /></div>
        {earned && <p className="flex items-center justify-center gap-2 text-lg font-extrabold"><Icon name="bean" className="size-7" />{fa(lesson.steps.length * BEANS_PER_STEP + BEANS_PER_LESSON)} دونه قهوه گرفتی</p>}
        {earned && lesson.reward && (
          <div className="overflow-hidden rounded-[28px] bg-surface">
            <Cafe has={owns(done)} yard={inYard(lesson.reward.item)} className="block w-full" />
            <p className="px-5 py-3 text-lg font-extrabold">{lesson.reward.name} هم اومد توی کافه!</p>
          </div>
        )}
        <div className="rounded-3xl bg-surface p-5">
          <h2 className="mb-1 font-extrabold text-crema-text">اگه فقط یه چیز یادت بمونه</h2>
          <p className="text-lg"><Rich text={lesson.recap} /></p>
        </div>
      </StepLayout>
    </>
  );
}
