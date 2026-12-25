import { useRef, useState, type PointerEvent } from 'react';
import { CodeText } from '../components/Code.tsx';
import { Icon } from '../components/Icon.tsx';
import { Key } from '../components/Key.tsx';
import { Preview } from '../components/Preview.tsx';
import { Receipt } from '../components/Stage.tsx';
import { isRightOrder } from '../lessons/grade.ts';
import type { StepOf } from '../lessons/schema.ts';
import { play } from '../lib/sound.ts';
import { fa } from '../lib/text.tsx';
import type { StepProps } from './index.tsx';
import { praise, Question, StepLayout, type Feedback } from './StepLayout.tsx';
import { kindOf } from './useRunner.ts';

const move = (list: number[], from: number, to: number) => {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};

export function Order({ step, lesson, index, onNext }: StepProps<StepOf<'order' | 'arrange'>>) {
  const count = step.lines.length;
  const [order, setOrder] = useState(() => step.lines.map((_, i) => (i + count - 1) % count));
  // هنگام کشیدن، جای عنصرها در DOM عوض نمی‌شود (وگرنه لمس قطع می‌شود)؛ فقط order در CSS عوض می‌شود.
  const [domOrder, setDomOrder] = useState(order);
  const [selected, setSelected] = useState<number | null>(null); // جای خط انتخاب‌شده با کلیک
  const [dragging, setDragging] = useState<number | null>(null); // خود خطی که کشیده می‌شود
  const [feedback, setFeedback] = useState<Feedback>(null);
  const list = useRef<HTMLDivElement>(null);
  const done = !!feedback?.ok;
  const plain = step.type === 'arrange'; // جمله‌ی فارسی، نه کد

  function change(next: number[]) { setOrder(next); setFeedback(null); if (dragging === null) setDomOrder(next); }

  function drag(event: PointerEvent, line: number) {
    if (dragging !== line) return;
    const rows = order.map((n) => list.current!.children[domOrder.indexOf(n)].getBoundingClientRect());
    const from = order.indexOf(line);
    let to = from;
    rows.forEach((r, i) => {
      const middle = r.top + r.height / 2;
      if (i < from && event.clientY < middle) to = Math.min(to, i);
      if (i > from && event.clientY > middle) to = i;
    });
    if (to !== from) change(move(order, from, to));
  }
  const drop = () => { setDragging(null); setDomOrder(order); };

  function click(at: number) {
    if (done) return;
    if (selected === null) setSelected(at);
    else { if (selected !== at) change(move(order, selected, at)); setSelected(null); }
  }

  function check() {
    const ok = isRightOrder(step, order);
    play(ok ? 'right' : 'wrong');
    setSelected(null);
    const firstWrong = order.findIndex((line, i) => line !== i);
    setFeedback(ok ? { ok, title: praise(index), text: step.why } : { ok, title: 'هنوز یه کم قاطیه', text: `خط ${fa(firstWrong + 1)} جاش درست نیست.` });
  }

  return (
    <StepLayout feedback={feedback}
      bar={done ? <Key big tone="ok" className="flex-1" onClick={onNext}>ادامه</Key> : <Key big tone="crema" className="flex-1" onClick={check}>بررسی کن</Key>}>
      <Question>{step.question}</Question>
      <p className="-mt-2 text-sm text-muted">بکش، یا روی یکی بزن و بعد روی جایی که باید بره.</p>
      <div ref={list} dir={plain ? 'rtl' : 'ltr'} className="grid gap-3">
        {domOrder.map((line) => [line, order.indexOf(line)]).map(([line, at]) => (
          <div key={line} style={{ order: at }} className={`key ${plain ? '' : 'key-screen'} flex items-stretch ${dragging === line ? 'z-10 scale-[1.03] ring-3 ring-crema' : ''} ${selected === at ? 'ring-3 ring-crema' : ''} ${done ? 'ring-2 ring-[#35c98a]' : ''}`}>
            <span className="grid w-12 shrink-0 cursor-grab touch-none place-items-center opacity-60 active:cursor-grabbing"
              onPointerDown={(e) => { if (!done) { e.currentTarget.setPointerCapture(e.pointerId); setDragging(line); setSelected(null); } }}
              onPointerMove={(e) => drag(e, line)} onPointerUp={drop} onPointerCancel={drop}>
              <Icon name="grip" />
            </span>
            <button type="button" disabled={done} aria-pressed={selected === at} aria-label={`خط ${fa(at + 1)}: ${step.lines[line]}`}
              className={`min-h-14 min-w-0 flex-1 rounded-2xl py-2 pe-4 ${plain ? 'text-start text-[17px] font-bold leading-relaxed' : 'code scroll-slim overflow-x-auto whitespace-pre'}`}
              onClick={() => { play('tap'); click(at); }}
              onKeyDown={(e) => {
                const to = at + (e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0);
                if (to !== at && to >= 0 && to < count && !done) { e.preventDefault(); change(move(order, at, to)); }
              }}>
              {plain ? step.lines[line] : <CodeText language={kindOf(lesson, step)} code={step.lines[line]} />}
            </button>
          </div>
        ))}
      </div>
      {done && step.type === 'order' && (lesson.track === 'html' ? <Preview html={step.page ?? step.lines.join('\n')} css={step.page && step.lines.join('\n')} /> : <Receipt text={step.output} />)}
    </StepLayout>
  );
}
