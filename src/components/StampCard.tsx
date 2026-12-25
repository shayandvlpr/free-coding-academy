import { LESSONS, splitTitle, type Stage } from '../lessons/index.ts';
import { fa } from '../lib/text.tsx';
import { Icon } from './Icon.tsx';

type Props = {
  stage: Stage; index: number; color: string; done: (id: string) => boolean;
  /** درسی که نوبتش است */
  current?: string;
  /** مُهری که همین الان خورد */
  fresh?: string;
};

export const isFull = (stage: Stage, done: (id: string) => boolean) => stage.lessons.length > 0 && stage.lessons.every(done);

/** کارت مهر کافه: هر مرحله یک کارت، هر درس یک مهر. */
export function StampCard({ stage, index, color, done, current, fresh }: Props) {
  const count = stage.lessons.filter(done).length;
  return (
    <section className="stamp-card" style={{ ['--ink' as string]: color }}>
      <header className="flex items-start justify-between gap-3 px-5 pt-5">
        <div className="min-w-0">
          <p className="text-sm font-bold text-[#7a5a3a]">مرحله‌ی {fa(index + 1)}</p>
          <h3 className="text-2xl font-black leading-tight">{stage.title}</h3>
          <p className="mt-1 text-[15px] leading-relaxed text-[#5b4a3a]">{stage.goal}</p>
        </div>
        <span className="shrink-0 rounded-full bg-[#f3e6d2] px-3 py-1 text-sm font-extrabold tabular-nums text-[#5b4a3a]">{fa(count)} از {fa(stage.lessons.length)}</span>
      </header>
      <div className="stamp-tear" aria-hidden="true" />
      <ol className="grid list-none grid-cols-3 gap-x-2 gap-y-4 px-4 pb-5">
        {stage.lessons.map((id, i) => {
          const [name] = splitTitle(LESSONS[id].title);
          const isDone = done(id), now = id === current;
          return (
            <li key={id} className="min-w-0">
              <a href={`#/lesson/${id}`} aria-label={`${name}${isDone ? '، تمام شده' : now ? '، نوبت این درسه' : ''}`} className="group flex flex-col items-center gap-1.5 rounded-2xl py-1">
                <span className={`stamp ${isDone ? 'stamp-done' : now ? 'stamp-now' : ''} ${fresh === id ? 'stamp-fresh' : ''} group-active:scale-95`} style={{ ['--turn' as string]: `${[-9, 6, -4, 8, -7, 5][i % 6]}deg` }}>
                  {isDone ? <Icon name="cup" className="size-9" /> : now ? <Icon name="play" className="size-8" /> : i === stage.lessons.length - 1 ? <Icon name="star" className="size-7" /> : fa(i + 1)}
                </span>
                <span className={`line-clamp-2 max-w-full text-balance px-0.5 text-center text-[13px] leading-snug ${now ? 'font-extrabold' : 'font-semibold text-[#5b4a3a]'}`}>{name}</span>
              </a>
            </li>
          );
        })}
      </ol>
      <p className="flex items-center gap-2 border-t border-dashed border-[#dcc6a6] px-5 py-3 text-sm font-bold text-[#5b4a3a]"><Icon name="star" className="size-4 shrink-0 text-[#b45a10]" />آخرش می‌سازی: {stage.project}</p>
    </section>
  );
}
