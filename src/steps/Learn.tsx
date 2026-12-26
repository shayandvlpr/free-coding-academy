import { useEffect, useRef, useState } from 'react';
import { Framed, PageCode, WindowDots } from '../components/Code.tsx';
import { Editor, type EditorHandle } from '../components/Editor.tsx';
import { ErrorCard } from '../components/ErrorCard.tsx';
import { Icon } from '../components/Icon.tsx';
import { Key } from '../components/Key.tsx';
import { Preview } from '../components/Preview.tsx';
import { Says } from '../components/Mascot.tsx';
import { Chips, Receipt, Shelf } from '../components/Stage.tsx';
import { Story } from '../components/Story.tsx';
import { SymbolBar, useSymbols } from '../components/SymbolBar.tsx';
import { StdinField } from '../components/StdinField.tsx';
import { ENDLESS, explain } from '../engines/errors.ts';
import { frameLines, frameOf, wrap } from '../lessons/grade.ts';
import type { StepOf } from '../lessons/schema.ts';
import { play } from '../lib/sound.ts';
import { Rich } from '../lib/text.tsx';
import { StepLayout } from './StepLayout.tsx';
import type { StepProps } from './index.tsx';
import { kindOf, useRunner } from './useRunner.ts';

/** زمان خواندن هر جمله‌ی فنجون */
export const readingTime = (text: string) => Math.max(1700, 700 + text.length * 55);

export function Learn({ step, lesson, onNext }: StepProps<StepOf<'learn'>>) {
  const [code, setCode] = useState(step.code);
  const [stdin, setStdin] = useState(step.stdin ?? '');
  /** شماره‌ی فریم صحنه. ‎-1 یعنی هنوز اجرا نشده */
  const [at, setAt] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [seen, setSeen] = useState(false);
  const [own, setOwn] = useState(false); // آخرین اجرا کد خود کاربر بود، نه کد آماده
  const runner = useRunner(lesson, step);
  const kind = kindOf(lesson, step);
  const web = runner.language === 'html';
  const editor = useRef<EditorHandle>(null);
  const symbols = useSymbols();
  const untouched = code === step.code && stdin === (step.stdin ?? '');
  const frame = own ? undefined : step.scene[at];
  const story = step.scene.some((f) => f.show);
  const picture = (frame ?? step.scene[0]).show;
  const last = at >= step.scene.length - 1;

  useEffect(() => {
    if (!playing) return;
    if (step.scene[at]?.print) play('print');
    const timer = setTimeout(() => (last ? finishScene() : setAt(at + 1)), readingTime(step.scene[at].say));
    return () => clearTimeout(timer);
  }, [playing, at]);

  function finishScene() { setPlaying(false); setSeen(true); }

  async function run() {
    if (runner.busy) return;
    (document.activeElement as HTMLElement | null)?.blur(); // کیبورد بسته شود تا نتیجه دیده شود
    if (web) [...document.querySelectorAll('main')].find((m) => m.offsetParent)?.scrollTo({ top: 0, behavior: 'smooth' });
    if (untouched) { // خروجی آماده را فوری نشان بده، بدون موتور
      runner.clear();
      setOwn(false); setAt(0); setPlaying(true);
      return;
    }
    setPlaying(false); setOwn(true);
    const result = await runner.withEngine((engine) => engine.run(wrap(frameOf(lesson, step), code), { stdin }));
    if (result) { runner.show(result, code); play('print'); }
    setSeen(true);
  }

  const printed = own ? runner.output : step.broken ? '' : step.scene.slice(0, at + 1).map((f) => f.print ?? '').join('');
  const error = own ? runner.error : step.broken && last ? (step.output ? explain(runner.language, step.output, step.code, frameLines(lesson.frame)) : { message: ENDLESS, raw: '' }) : null;
  const mark = own ? (error?.line ? { line: error.line, kind: 'error' as const } : null)
    : frame && (playing || frame.error) ? { line: frame.line, kind: frame.error ? 'error' as const : 'active' as const } : null;

  /** صفحه خط به خط ساخته می‌شود؛ بعدش هم‌زمان با تایپ کاربر عوض می‌شود. */
  const page = playing ? step.code.split('\n').slice(0, frame!.line).join('\n') : seen || !untouched ? code : '';
  const says = playing || (seen && !own && frame?.error) ? frame!.say : seen ? step.try : step.text;
  const mood = frame?.error && !own ? 'oops' : own && !runner.error && seen ? 'wow' : playing ? 'think' : 'happy';

  /** در CSS بالای کد می‌آید تا عوض شدن ظاهر همیشه جلوی چشم باشد */
  const look = web && (step.page || page) && <Preview html={step.page ?? page} css={step.page && page} wide={step.wide} />;
  const editing = <Editor ref={editor} language={kind} initial={step.code} mark={mark} readOnly={playing} label="کد، قابل تغییر" onChange={setCode} onRun={run} onFocus={symbols.onFocus} />;

  return (
    <StepLayout
      above={symbols.visible && <SymbolBar kind={kind} onPick={(s) => editor.current?.insert(s)} />}
      bar={playing
        ? <Key big className="flex-1" onClick={() => (last ? finishScene() : setAt(at + 1))}>بزن جلو</Key>
        : <>
            {seen && <Key big className="!px-4" onClick={run} disabled={runner.busy} aria-label="اجرا"><Icon name="play" /></Key>}
            {seen ? <Key big tone="crema" className="flex-1" onClick={onNext} disabled={runner.busy}>فهمیدم، بعدی</Key>
              : <Key big tone="crema" className="flex-1" onClick={run} disabled={runner.busy}><Icon name="play" />اجرا کن</Key>}
          </>}
    >
      <Says mood={mood}><p key={says} className="a-rise text-[17px]"><Rich text={says} /></p></Says>
      {seen && !own && !playing && frame?.error && <p className="rounded-2xl bg-raised px-4 py-2"><Rich text={step.try} /></p>}
      {story && !own && picture && <div className="overflow-hidden rounded-[24px] bg-surface"><Story show={picture} />{!web && <Chips frame={frame} />}</div>}
      {step.page && look}
      <div className="screen">
        <WindowDots>
          {!untouched && <button type="button" onClick={() => { editor.current?.set(step.code); setStdin(step.stdin ?? ''); }} className="flex min-h-9 items-center gap-1 font-sans text-xs font-bold text-[#c9ccf2] active:opacity-60"><Icon name="reset" className="size-4" />کد اول</button>}
        </WindowDots>
        {step.page ? <PageCode page={step.page}>{editing}</PageCode> : <Framed frame={lesson.frame} compact={story}>{editing}</Framed>}
        <div className="h-3" />
      </div>
      {step.stdin !== undefined && <StdinField value={stdin} onChange={setStdin} />}
      {!step.page && look}
      {!web && !own && !story && <Shelf frame={frame} />}
      {!web && <Receipt text={printed} wait={own ? runner.wait ?? (seen && !printed && !error ? 'چیزی چاپ نشد.' : undefined) : undefined} />}
      {error && <ErrorCard error={error} />}
    </StepLayout>
  );
}
