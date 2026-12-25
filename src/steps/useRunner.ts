import { useState } from 'react';
import { ENDLESS, explain, type FriendlyError } from '../engines/errors.ts';
import { getEngine, type CodeKind, type Language } from '../engines/index.ts';
import type { RunResult } from '../engines/types.ts';
import { frameLines, frameOf, hasError } from '../lessons/grade.ts';
import type { Lesson, Step } from '../lessons/schema.ts';
import { startEngine, useEngineStatus } from '../lib/engineStatus.ts';
import { fa } from '../lib/text.tsx';

export const languageOfLesson = (lesson: Lesson): Language => (lesson.track === 'php' || lesson.track === 'html' ? lesson.track : 'cpp');
export const kindOf = (lesson: Lesson, step: Step): CodeKind => ('page' in step && step.page ? 'css' : languageOfLesson(lesson));

/** اجرای کد کاربر: منتظر موتور می‌ماند، خطا را ترجمه می‌کند و وضعیت را برای صفحه نگه می‌دارد. */
export function useRunner(lesson: Lesson, step: Step) {
  const language = languageOfLesson(lesson);
  const status = useEngineStatus(language);
  const [busy, setBusy] = useState(false);
  const [output, setOutput] = useState('');
  const [error, setError] = useState<FriendlyError | null>(null);

  function show(result: RunResult, code: string) {
    setOutput(result.output);
    setError(result.timedOut ? { message: ENDLESS, raw: '' }
      : hasError(result) ? explain(language, result.errors, code, frameLines(frameOf(lesson, step))) : null);
  }

  /** کار را با موتور آماده انجام می‌دهد. اگر موتور نیامد، null برمی‌گرداند. */
  async function withEngine<T>(job: (engine: ReturnType<typeof getEngine>) => Promise<T>): Promise<T | null> {
    setBusy(true);
    setError(null);
    setOutput('');
    try {
      await startEngine(language);
      return await job(getEngine(language));
    } catch {
      setError({ message: 'موتور اجرا آماده نشد. اینترنتت رو نگاه کن و دوباره بزن.', raw: '' });
      return null;
    } finally {
      setBusy(false);
    }
  }

  const wait = !busy ? undefined
    : status.state === 'loading' ? `موتور داره میاد… ${fa(status.percent)}٪` : 'یه لحظه…';

  return { language, busy, wait, output, error, show, withEngine, clear: () => { setOutput(''); setError(null); } };
}
