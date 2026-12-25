import type { SceneFrame } from '../lessons/schema.ts';
import { Thing } from './Icon.tsx';

/** قفسه‌ی ظرف‌ها: هر متغیر یک ظرف با برچسب اسم */
export function Shelf({ frame }: { frame?: SceneFrame }) {
  const boxes = frame?.boxes ?? [];
  return (
    <div className="relative">
      <div className="flex min-h-[104px] items-end justify-center gap-3 px-2" dir="ltr">
        {!boxes.length && <p dir="rtl" className="self-center text-sm text-muted">{frame ? 'این برنامه هنوز ظرفی نساخته.' : 'ظرف‌ها اینجا میان. اجرا کن تا ببینی!'}</p>}
        {boxes.map((box) => (
          <div key={box.name} className="a-drop flex min-w-0 flex-col items-center">
            {/* با عوض شدن مقدار، دوباره می‌افتد توی ظرف */}
            <div key={box.value} className="a-drop z-10 -mb-2 flex max-w-full items-center gap-1 rounded-full bg-surface py-0.5 pe-3 ps-1 shadow-md">
              <Thing name={box.icon} className="size-7" />
              <span className="truncate font-mono text-sm font-bold">{box.value}</span>
            </div>
            <div className="h-11 w-24 rounded-b-3xl rounded-t-md border-2 border-t-0 border-[#7fb0ff]/70 bg-[#7fb0ff]/20" />
            <span className="z-10 -mt-5 rounded-md bg-crema px-2 font-mono text-xs font-bold leading-5 text-[#2b1500]">{box.name}</span>
          </div>
        ))}
      </div>
      <div className="mt-2 h-2.5 rounded-full bg-[var(--wood)] shadow-[0_4px_0_var(--wood-2)]" />
      {frame?.ask && (
        <div className="a-pop absolute end-0 top-0 flex items-center gap-1 rounded-2xl rounded-ee-sm bg-php px-3 py-1 font-bold text-surface">
          <Thing name="person" className="size-6" /><span className="font-mono">{frame.ask}</span>
        </div>
      )}
    </div>
  );
}

/** ظرف‌ها به شکل جمع‌وجور، وقتی بالای آن یک تصویر داستانی هست */
export function Chips({ frame }: { frame?: SceneFrame }) {
  return (
    <div dir="ltr" className="flex min-h-12 flex-wrap items-center justify-center gap-2 px-3 pb-3">
      {frame?.ask && <span key={frame.ask} className="a-pop inline-flex h-9 items-center gap-1.5 rounded-xl bg-raised px-2.5 font-mono text-sm font-bold"><Thing name="person" className="size-6" />{frame.ask}</span>}
      {frame?.boxes?.map((box) => (
        <span key={box.name} className="a-pop inline-flex h-9 items-center overflow-hidden rounded-xl bg-raised font-mono text-sm font-bold">
          <span className="grid h-full place-items-center bg-crema px-2 text-[#2b1500]">{box.name}</span>
          <span key={box.value} className="a-drop px-2.5">{box.value}</span>
        </span>
      ))}
    </div>
  );
}

/** خروجی برنامه روی رسید صندوق */
export function Receipt({ text, wait }: { text: string; wait?: string }) {
  return (
    <div className="mx-auto w-full max-w-80">
      <div className="relative z-10 h-3 rounded-full bg-[#2a2d5c] shadow-inner" />
      {(text || wait) && (
        <div key={wait ? 'wait' : 'out'} className="a-feed mx-3 -mt-1.5">
          <div className="receipt" aria-live="polite">
            {wait ? <p dir="rtl" className="text-center font-sans font-bold">{wait}</p> : <pre className="scroll-slim max-h-48 overflow-auto font-mono">{text}</pre>}
          </div>
        </div>
      )}
    </div>
  );
}
