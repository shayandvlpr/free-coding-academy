import { useEffect, useState } from 'react';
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
  const finished = index >= total;
  const language = lesson.track === 'ai' ? null : languageOfLesson(lesson); // این دوره کد ندارد، پس موتور هم نمی‌خواهد
  const box = useKeyboardSafeHeight();

  useEffect(() => update({ last: lesson.id }), [lesson.id]);
  useEffect(() => {
    // قدم اول فقط حجم را می‌گوید؛ از قدم دوم دانلود در پس‌زمینه شروع می‌شود.
    if (language && !finished && index > 0 && !shouldWait()) startEngine(language).catch(() => {});
  }, [index, language, finished]);

  function next() {
    finishStep(lesson.id, index, index === total - 1);
    setIndex(index + 1);
  }

  return (
    <div className="fixed inset-x-0 flex flex-col bg-bg" style={box}>
      <header className="mx-auto flex w-full max-w-xl shrink-0 items-center gap-3 px-4 pb-2 pt-[max(.75rem,env(safe-area-inset-top))]">
        <a href="#/" aria-label="برگشت به کافه" className="grid size-11 shrink-0 place-items-center rounded-2xl text-muted transition active:scale-95 active:bg-line"><Icon name="close" /></a>
        <div className="flex flex-1 gap-1.5" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={Math.min(index, total)} aria-label="پیشرفت درس">
          {lesson.steps.map((_, i) => (
            <span key={i} className="h-3 flex-1 overflow-hidden rounded-full bg-line"><span className={`block h-full rounded-full transition-[width] duration-500 ${i < index ? 'w-full bg-[#35c98a]' : i === index ? 'w-1/3 bg-crema' : 'w-0'}`} /></span>
          ))}
        </div>
        <span className="text-sm font-bold text-muted">{fa(Math.min(index + 1, total))}/{fa(total)}</span>
      </header>
      {finished ? <Finish lesson={lesson} earned={earned} /> : <>
        {language && <EngineChip language={language} />}
        <StepView key={index} step={lesson.steps[index]} lesson={lesson} index={index} onNext={next} />
      </>}
    </div>
  );
}
