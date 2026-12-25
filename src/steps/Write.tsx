import { useRef, useState } from 'react';
import { Framed, PageCode, WindowDots } from '../components/Code.tsx';
import { Editor, type EditorHandle } from '../components/Editor.tsx';
import { ErrorCard } from '../components/ErrorCard.tsx';
import { Icon } from '../components/Icon.tsx';
import { Key } from '../components/Key.tsx';
import { Preview } from '../components/Preview.tsx';
import { Says } from '../components/Mascot.tsx';
import { Receipt } from '../components/Stage.tsx';
import { StdinField } from '../components/StdinField.tsx';
import { SymbolBar, useSymbols } from '../components/SymbolBar.tsx';
import { frameOf, grade } from '../lessons/grade.ts';
import type { StepOf } from '../lessons/schema.ts';
import { play } from '../lib/sound.ts';
import { fa, Rich } from '../lib/text.tsx';
import type { StepProps } from './index.tsx';
import { praise, Question, StepLayout, type Feedback } from './StepLayout.tsx';
import { kindOf, useRunner } from './useRunner.ts';

/** قدم‌های fix و write: هر دو کد واقعی می‌نویسند و با تست خودکار بررسی می‌شوند. */
export function Write({ step, lesson, index, onNext }: StepProps<StepOf<'fix'> | StepOf<'write'>>) {
  const initial = step.type === 'fix' ? step.code : step.starter;
  const [code, setCode] = useState(initial);
  const [hints, setHints] = useState(0);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const runner = useRunner(lesson, step);
  const kind = kindOf(lesson, step);
  const web = runner.language === 'html';
  const editor = useRef<EditorHandle>(null);
  const symbols = useSymbols();
  const done = !!feedback?.ok;

  async function run() {
    if (runner.busy || done) return;
    (document.activeElement as HTMLElement | null)?.blur(); // کیبورد بسته شود تا نتیجه دیده شود
    setFeedback(null);
    const result = await runner.withEngine((engine) => grade(engine, frameOf(lesson, step), code, step.checks, step.stdin));
    if (!result) return;
    runner.show(result.result, code);
    play(result.ok ? 'right' : 'wrong');
    if (result.ok) return setFeedback({ ok: true, title: praise(index), text: web ? 'صفحه‌ت همون شد که می‌خواستیم.' : 'کدت درست کار کرد.' });
    if (result.message) return setFeedback({ ok: false, title: 'تقریباً!', text: result.message });
    if (result.hidden) return setFeedback({ ok: false, title: 'برای این مشتری درسته', text: 'ولی اگه مشتری عدد دیگه‌ای بگه، جواب اشتباه می‌شه. از ورودی استفاده کن.' });
    if (result.expected !== undefined) {
      setFeedback({ ok: false, title: 'اجرا شد، ولی جواب یه چیز دیگه‌ست', text: result.result.output.trim() ? `باید این چاپ بشه: ${result.expected.replace(/\n/g, ' ⏎ ')}` : 'هنوز چیزی چاپ نشده.' });
    }
  }

  function help() {
    if (hints < step.hints.length) return setHints(hints + 1);
    editor.current?.set(step.solution);
    setHints(hints + 1);
  }
  const helpLabel = hints < step.hints.length ? `راهنمایی ${fa(hints + 1)}` : 'جواب رو نشون بده';

  const editing = (
    <Editor ref={editor} language={kind} initial={initial} readOnly={done} label="کد تو"
            mark={runner.error?.line ? { line: runner.error.line, kind: 'error' } : null}
            onChange={(next) => { setCode(next); setFeedback(null); if (runner.error) runner.clear(); }} onRun={run} onFocus={symbols.onFocus} />
  );
  const look = (own: string) => (step.page ? { html: step.page, css: own } : { html: own });

  return (
    <StepLayout feedback={feedback}
      above={symbols.visible && <SymbolBar kind={kind} onPick={(s) => editor.current?.insert(s)} />}
      bar={done ? <Key big tone="ok" className="flex-1" onClick={onNext}>ادامه</Key>
        : <Key big tone="crema" className="flex-1" onClick={run} disabled={runner.busy}>{web ? 'بررسی کن' : <><Icon name="play" />اجرا و بررسی</>}</Key>}>
      <Question>{step.question}</Question>
      {web && <Preview {...look(code)} goal={done ? undefined : look(step.solution)} wide={step.wide} />}
      <div className={`screen ${feedback && !done ? 'a-shake' : ''}`}>
        <WindowDots>
          {code !== initial && !done && <button type="button" onClick={() => editor.current?.set(initial)} className="flex min-h-9 items-center gap-1 font-sans text-xs font-bold text-[#c9ccf2] active:opacity-60"><Icon name="reset" className="size-4" />از اول</button>}
        </WindowDots>
        {step.page ? <PageCode page={step.page}>{editing}</PageCode> : <Framed frame={lesson.frame} compact={!lesson.id.includes('-01-')}>{editing}</Framed>}
        <div className="h-3" />
      </div>
      {step.stdin !== undefined && <StdinField value={step.stdin} />}
      {runner.error && <ErrorCard error={runner.error} />}
      {!web && (runner.output || runner.wait) && <Receipt text={runner.output} wait={runner.wait} />}
      {hints > 0 && !done && (
        <Says mood="think" compact>
          <p key={hints} className="a-rise"><Rich text={step.hints[hints - 1] ?? 'جواب رو گذاشتم توی کد. یه بار خط به خط بخونش، بعد بررسی کن. هیچ اشکالی نداره!'} /></p>
        </Says>
      )}
      {!done && hints <= step.hints.length && (
        <div className="flex justify-center"><Key onClick={help} disabled={runner.busy}><Icon name="bulb" className="size-5" />{helpLabel}</Key></div>
      )}
    </StepLayout>
  );
}
