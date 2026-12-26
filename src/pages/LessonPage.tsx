import { Activity, useEffect, useState } from 'react';
import { EngineChip } from '../components/EngineChip.tsx';
import { Icon } from '../components/Icon.tsx';
import type { Lesson } from '../lessons/schema.ts';
import { getProgress, finishStep, update } from '../lib/progress.ts';
import { startEngine } from '../lib/engineStatus.ts';
import { fa } from '../lib/text.tsx';
import { StepView } from '../steps/index.tsx';
import { languageOfLesson } from '../steps/useRunner.ts';
import { Finish } from './Finish.tsx';

/** روی اینترنت سیم‌کارت بی‌خبر دانلود نمی‌کنیم؛ موقع اولین اجرای لازم شروع می‌شود. */
function shouldWait() {
  const net = (navigator as { connection?: { saveData?: boolean; type?: string } }).connection;
  return !!net?.saveData || net?.type === 'cellular';
}

/** ارتفاع واقعی صفحه با کیبورد باز (برای iOS که dvh کیبورد را حساب نمی‌کند) */
function useKeyboardSafeHeight() {
  const [box, setBox] = useState<{ height: number; top: number } | null>(null);
  useEffect(() => {
    const view = window.visualViewport;
    if (!view) return;
    const measure = () => setBox({ height: view.height, top: view.offsetTop });
    measure();
    view.addEventListener('resize', measure);
    view.addEventListener('scroll', measure);
    return () => { view.removeEventListener('resize', measure); view.removeEventListener('scroll', measure); };
  }, []);
  return box ? { height: box.height, top: box.top } : { height: '100dvh', top: 0 };
}

export function LessonPage({ lesson }: { lesson: Lesson }) {
  const total = lesson.steps.length;
  const [index, setIndex] = useState(() => Math.min(getProgress().lessons[lesson.id]?.step ?? 0, total - 1));
  const [earned] = useState(() => !getProgress().lessons[lesson.id]?.done);
  /** دورترین قدمی که باز شده. درس تمام‌شده همه‌ی قدم‌هایش باز است. */
  const [reached, setReached] = useState(() => (earned ? index : total));
  const [visited] = useState(() => new Set<number>());
  visited.add(index);
  const finished = index >= total;
  const language = lesson.track === 'ai' ? null : languageOfLesson(lesson); // این دوره کد ندارد، پس موتور هم نمی‌خواهد
  const box = useKeyboardSafeHeight();

  useEffect(() => update({ last: lesson.id }), [lesson.id]);
  useEffect(() => {
    // قدم اول فقط حجم را می‌گوید؛ از قدم دوم دانلود در پس‌زمینه شروع می‌شود.
    if (language && !finished && index > 0 && !shouldWait()) startEngine(language).catch(() => {});
  }, [index, language, finished]);

  function next(step: number) {
    finishStep(lesson.id, step, step === total - 1);
    setIndex(step + 1);
    setReached(Math.max(reached, step + 1));
  }

  /** رفتن به یک قدم دیده‌شده، برای مرور */
  function open(step: number) {
    (document.activeElement as HTMLElement | null)?.blur(); // کیبورد بسته شود
    setIndex(step);
  }

  const square = 'grid size-11 shrink-0 place-items-center rounded-2xl transition active:scale-95';
  return (
    <div className="fixed inset-x-0 flex flex-col bg-bg" style={box}>
      <header className="mx-auto flex w-full max-w-xl shrink-0 items-center gap-2 px-4 pb-2 pt-[max(.75rem,env(safe-area-inset-top))]">
        <a href="#/" aria-label="برگشت به کافه" className={`${square} text-muted active:bg-line`}><Icon name="close" /></a>
        {index > 0 && <button type="button" aria-label="قدم قبلی" onClick={() => open(index - 1)} className={`${square} bg-surface`}><Icon name="back" /></button>}
        <nav className="flex min-w-0 flex-1" aria-label="قدم‌های درس">
          {lesson.steps.map((_, i) => (
            <button key={i} type="button" disabled={i > reached} aria-current={i === index ? 'step' : undefined} aria-label={`قدم ${fa(i + 1)}`} onClick={() => open(i)}
              className="grid h-11 min-w-0 flex-1 items-center px-[3px]">
              <span className="h-3 overflow-hidden rounded-full bg-line"><span className={`block h-full rounded-full transition-[width] duration-500 ${
                i < reached ? `w-full ${i === index ? 'bg-crema' : 'bg-[#35c98a]'}` : i === reached ? 'w-1/3 bg-crema' : 'w-0'}`} /></span>
            </button>
          ))}
        </nav>
        {index < reached ? <button type="button" aria-label="قدم بعدی" onClick={() => open(index + 1)} className={`${square} bg-surface`}><Icon name="forward" /></button>
          : <span className="min-w-7 text-end text-sm font-bold text-muted">{fa(Math.min(index + 1, total))}/{fa(total)}</span>}
      </header>
      {!finished && language && <EngineChip language={language} />}
      {/* قدم‌های دیده‌شده پنهان می‌مانند، نه بسته؛ پس جواب و کدی که کاربر نوشته با برگشتن گم نمی‌شود. */}
      {lesson.steps.map((step, i) => visited.has(i) && (
        <Activity key={i} mode={i === index ? 'visible' : 'hidden'}>
          <StepView step={step} lesson={lesson} index={i} onNext={() => next(i)} />
        </Activity>
      ))}
      {finished && <Finish lesson={lesson} earned={earned} />}
    </div>
  );
}
