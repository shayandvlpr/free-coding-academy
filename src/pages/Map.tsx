import { Icon } from '../components/Icon.tsx';
import { isFull } from '../components/StampCard.tsx';
import type { Track } from '../lessons/index.ts';
import { useProgress } from '../lib/progress.ts';
import { fa } from '../lib/text.tsx';
import { INK } from './Home.tsx';
import { Page } from './Page.tsx';

/** آلبوم کارت‌ها: هر مرحله یک کارت کوچک. هیچ‌کدام قفل نیست. */
export function Map({ track }: { track: Track }) {
  const progress = useProgress();
  const done = (id: string) => !!progress.lessons[id]?.done;
  const now = track.chapters.findIndex((c) => c.lessons.length > 0 && !isFull(c, done));
  return (
    <Page title={track.name}>
      <p className="text-muted">همه‌ی کارت‌ها بازن. اگه چیزی رو بلدی، بپر جلو.</p>
      <ol className="grid list-none grid-cols-2 gap-3">
        {track.chapters.map((stage, i) => {
          const count = stage.lessons.filter(done).length, full = isFull(stage, done);
          const first = stage.lessons.find((id) => !done(id)) ?? stage.lessons[0];
          const body = <>
            <span className="flex items-center justify-between text-sm font-bold opacity-75"><span>مرحله‌ی {fa(i + 1)}</span>{full && <Icon name="cup" className="size-6" />}</span>
            <span className="mt-1 block text-lg font-black leading-snug">{stage.title}</span>
            <span className="mt-3 flex gap-1.5" aria-label={stage.lessons.length ? `${fa(count)} از ${fa(stage.lessons.length)}` : undefined}>
              {stage.lessons.length ? stage.lessons.map((id) => <i key={id} className={`size-3.5 rounded-full border-2 ${done(id) ? 'border-(--ink) bg-(--ink)' : 'border-[#d3bb97]'}`} />)
                : <span className="text-sm font-bold">به‌زودی</span>}
            </span>
          </>;
          return (
            <li key={stage.title}>
              {first ? <a href={`#/lesson/${first}`} className={`stamp-card block h-full !rounded-3xl p-4 transition active:scale-[.97] ${i === now ? 'outline-3 outline-offset-2 outline-crema' : ''}`} style={{ ['--ink' as string]: INK[track.id] }}>{body}</a>
                : <div className="h-full rounded-3xl border-2 border-dashed border-line p-4 text-muted">{body}</div>}
            </li>
          );
        })}
      </ol>
    </Page>
  );
}
