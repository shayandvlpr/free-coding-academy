import { useEffect, useState } from 'react';
import { Cafe, inYard } from '../components/Cafe.tsx';
import { Icon } from '../components/Icon.tsx';
import { Key } from '../components/Key.tsx';
import { SITE } from '../config.ts';
import { LESSONS, nextLesson, splitTitle, TRACKS, type Track } from '../lessons/index.ts';
import { getProgress, update, useProgress } from '../lib/progress.ts';
import type { Remote } from '../lib/remote.ts';
import { fa } from '../lib/text.tsx';

const COLOR: Record<Track['id'], string> = { cpp: 'var(--cpp)', php: 'var(--php)', js: 'var(--js)' };
const SHORT: Record<Track['id'], string> = { cpp: '++C', php: 'PHP', js: 'React' };
const DAY = 86_400_000;

export function Home({ remote }: { remote: Remote }) {
  const progress = useProgress();
  const [away] = useState(() => (progress.lastVisit ? Date.now() - getProgress().lastVisit : 0));
  useEffect(() => update({ lastVisit: Date.now() }), []);

  const tracks = remote.tracks?.length ? TRACKS.filter((t) => remote.tracks!.includes(t.id)) : TRACKS;
  const done = (id: string) => !!progress.lessons[id]?.done;
  const next = nextLesson(done, progress.last, tracks);
  const started = progress.last !== null;
  const [open, setOpen] = useState<Track['id']>(next?.track ?? tracks[0].id);
  const track = tracks.find((t) => t.id === open) ?? tracks[0];
  const has = (item: string) => Object.values(LESSONS).some((l) => l.reward.item === item && done(l.id));
  const [yard, setYard] = useState(inYard(next?.reward.item));
  const hasYard = inYard(next?.reward.item) || Object.values(LESSONS).some((l) => inYard(l.reward.item) && done(l.id));
  const doneCount = Object.keys(LESSONS).filter(done).length;

  const greeting = !started ? 'این کافه مال توئه! با هر درس یه چیز بهش اضافه می‌شه.'
    : away > 3 * DAY ? 'خوش برگشتی! قهوه‌ت هنوز گرمه.'
    : next ? `بعد از این درس، ${next.reward.name} میاد توی کافه.` : 'همه‌ی درس‌های آماده رو تموم کردی. درس‌های تازه تو راهن!';

  return (
    <div className="mx-auto max-w-5xl px-4 pb-40 pt-[max(.75rem,env(safe-area-inset-top))] lg:grid lg:grid-cols-[1.05fr_1fr] lg:items-start lg:gap-10 lg:pb-12">
      <div className="lg:sticky lg:top-6">
        <header className="flex items-center justify-between py-2">
          <h1 className="flex items-center gap-2 text-2xl font-black"><img src="./icon.svg" alt="" width="40" height="40" className="size-10" />{SITE.name}</h1>
          <div className="flex items-center gap-2">
            <span className="flex h-11 items-center gap-1.5 rounded-2xl bg-surface px-3 font-extrabold tabular-nums" aria-label={`${fa(progress.beans)} دونه قهوه`}><Icon name="bean" className="size-5" />{fa(progress.beans)}</span>
            <a href="#/settings" aria-label="تنظیمات" className="grid size-11 place-items-center rounded-2xl bg-surface transition active:scale-95"><Icon name="gear" /></a>
          </div>
        </header>

        {remote.notice && <p className="a-rise mb-3 rounded-2xl bg-raised px-4 py-2 font-bold">{remote.notice}</p>}

        <section className="relative overflow-hidden rounded-[28px] bg-surface shadow-[0_18px_40px_-24px_rgb(15_16_50/.7)]">
          <Cafe key={String(yard)} has={has} next={next?.reward.item} yard={yard} className="block w-full" />
          {hasYard && <button type="button" onClick={() => setYard(!yard)} className="glass absolute start-3 top-3 min-h-11 rounded-2xl px-4 text-sm font-extrabold transition active:scale-95">{yard ? 'برو داخل' : 'برو حیاط'}</button>}
          <div className="flex items-center gap-3 px-5 py-4">
            <p className="min-w-0 flex-1 text-[17px] font-bold">{greeting}</p>
            <span className="shrink-0 text-sm text-muted">{fa(doneCount)} از {fa(Object.keys(LESSONS).length)}</span>
          </div>
        </section>

        {next && (
          <div className="glass fixed inset-x-0 bottom-0 z-10 border-t border-line px-4 pb-[max(1.1rem,env(safe-area-inset-bottom))] pt-3 lg:static lg:mt-5 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-filter-none">
            <Key big tone="crema" className="mx-auto flex w-full max-w-xl !min-h-16 lg:max-w-none" onClick={() => { location.hash = `#/lesson/${next.id}`; }}>
              <Icon name="play" />
              <span className="grid min-w-0 text-start leading-snug"><span className="text-xl font-black">{started ? 'ادامه بده' : 'شروع کن'}</span><span className="truncate text-sm font-bold opacity-80">{next.title}</span></span>
            </Key>
          </div>
        )}
      </div>

      <section className="mt-8 lg:mt-2">
        {/* سه بخش کاملاً جدا: مبانی، PHP و وردپرس، React */}
        <div className="grid grid-cols-3 gap-2.5" role="tablist" aria-label="بخش‌ها">
          {tracks.map((t) => (
            <Key key={t.id} role="tab" aria-selected={t.id === track.id} data-down={t.id === track.id} className="min-h-20 flex-col !gap-0.5 !px-1"
              style={t.id === track.id ? { ['--k' as string]: COLOR[t.id], ['--ke' as string]: COLOR[t.id], ['--kt' as string]: 'var(--surface)' } : undefined} onClick={() => setOpen(t.id)}>
              <span className="font-mono text-lg font-extrabold leading-tight">{SHORT[t.id]}</span>
              <span className="text-[13px] font-bold leading-tight opacity-85">{t.short}</span>
            </Key>
          ))}
        </div>
        <div key={track.id} role="tabpanel" className="a-rise pt-6">
          <h2 className="text-2xl font-black">{track.name}</h2>
          <p className="text-muted">{track.about}</p>
          {track.chapters.map((chapter, i) => (
            <Chapter key={chapter.title} number={i + 1} chapter={chapter} color={COLOR[track.id]} done={done} current={next?.id} />
          ))}
        </div>
        <Footer remote={remote} />
      </section>
    </div>
  );
}

/** جای هر کلید روی مسیر مارپیچ، به پیکسل از راست */
const BEND = [12, 52, 72, 52, 12, 0];
const ROW = 92;

function Chapter({ number, chapter, color, done, current }: {
  number: number; chapter: Track['chapters'][number]; color: string; done: (id: string) => boolean; current?: string;
}) {
  const soon = chapter.lessons.length === 0;
  const point = (i: number) => [140 - BEND[i % BEND.length], i * ROW + 34];
  const path = chapter.lessons.map((_, i) => {
    const [x, y] = point(i);
    if (i === 0) return `M${x} ${y}`;
    const [px, py] = point(i - 1);
    return `C${px} ${py + 46} ${x} ${y - 46} ${x} ${y}`;
  }).join('');

  return (
    <section className={`mt-6 ${soon ? 'rounded-3xl border-2 border-dashed border-line px-4 py-3' : ''}`}>
      <div className="flex items-center gap-3">
        <h3 className="min-w-0 flex-1 text-lg font-extrabold">{chapter.title}<span className="block text-sm font-medium text-muted">پروژه: {chapter.project}</span></h3>
        {soon && <span className="shrink-0 rounded-full bg-raised px-3 py-1 text-sm font-bold text-muted">به‌زودی</span>}
      </div>
      {!soon && (
        <ol className="relative mt-4 list-none">
          <svg className="pointer-events-none absolute end-auto start-0 top-0 h-full w-[172px]" viewBox={`0 0 172 ${chapter.lessons.length * ROW}`} preserveAspectRatio="xMaxYMin meet" aria-hidden="true">
            <path d={path} fill="none" stroke="var(--line)" strokeWidth="8" strokeLinecap="round" strokeDasharray="1 16" />
          </svg>
          {chapter.lessons.map((id, i) => {
            const lesson = LESSONS[id];
            const [name, about] = splitTitle(lesson.title);
            const isDone = done(id);
            const isCurrent = id === current;
            return (
              <li key={id} style={{ height: ROW, paddingInlineStart: BEND[i % BEND.length] }}>
                <a href={`#/lesson/${id}`} className="group flex w-full items-center gap-4 rounded-3xl py-1">
                  <span className={`key relative grid size-16 shrink-0 place-items-center !rounded-[22px] ${isDone ? 'key-ok' : isCurrent ? 'key-crema a-hop' : ''} group-active:translate-y-1`}>
                    {isDone ? <Icon name="check" className="size-8" /> : isCurrent ? <Icon name="play" className="size-7" /> : <span className="font-mono text-xl font-extrabold" style={{ color }}>{fa(i + 1)}</span>}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-extrabold leading-snug">{name}</span>
                    <span className="block text-sm leading-snug text-muted">{about || `فصل ${fa(number)}`}</span>
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

const Footer = ({ remote }: { remote: Remote }) => (
  <footer className="mt-10 flex flex-wrap gap-2 text-sm font-bold text-muted">
    {[remote.home && [remote.home, remote.homeName || 'سایت اصلی'], remote.support && [remote.support, 'پشتیبانی'], ['#/licenses', 'مجوزها'], [SITE.source, 'کد باز در گیت‌هاب']]
      .filter((x): x is string[] => !!x).map(([href, label]) => (
        <a key={href} href={href} className="inline-flex min-h-11 items-center rounded-2xl bg-surface px-4 transition active:scale-95">{label}</a>
      ))}
  </footer>
);
