import { useEffect, useState } from 'react';
import { Cafe, inYard, owns } from '../components/Cafe.tsx';
import { FitIcon } from '../components/FitIcon.tsx';
import { Footer } from '../components/Footer.tsx';
import { Icon } from '../components/Icon.tsx';
import { Key } from '../components/Key.tsx';
import { isFull, StampCard } from '../components/StampCard.tsx';
import { Place } from '../components/WebStory.tsx';
import { SITE } from '../config.ts';
import fitContent from '../content/fit.json';
import { loadLesson, nextLesson, stageOf, TRACKS, type Track } from '../lessons/index.ts';
import { getProgress, update, useProgress } from '../lib/progress.ts';
import type { Remote } from '../lib/remote.ts';
import { fa } from '../lib/text.tsx';

/** جوهر مهر هر مسیر */
export const INK: Record<Track['id'], string> = { cpp: '#2f6fe8', html: '#c93f22', php: '#7450e0', js: '#9a6a00', ai: '#0f8a6a' };
export const COURSES = [
  { id: 'basics', name: 'مبانی', about: 'با ++C' },
  { id: 'web', name: 'طراحی سایت', about: 'از HTML تا PHP' },
  { id: 'ai', name: 'هوش مصنوعی', about: 'بدون کد' },
] as const;
const DAY = 86_400_000;

export const visibleTracks = (remote: Remote) => (remote.tracks?.length ? TRACKS.filter((t) => remote.tracks!.includes(t.id)) : TRACKS);

/** کافه‌ی کاربر: فقط مرحله‌ی الان دیده می‌شود، نه کل راه. */
export function Home({ remote }: { remote: Remote }) {
  const progress = useProgress();
  const [away] = useState(() => (progress.lastVisit ? Date.now() - getProgress().lastVisit : 0));
  useEffect(() => update({ lastVisit: Date.now() }), []);

  const tracks = visibleTracks(remote);
  const done = (id: string) => !!progress.lessons[id]?.done;
  const next = nextLesson(done, progress.last, tracks);
  useEffect(() => { if (next) loadLesson(next.id).catch(() => {}); }, [next?.id]);

  const here = next && stageOf(next.id);
  const [trackId, setTrackId] = useState(here?.track.id ?? tracks[0].id);
  const track = tracks.find((t) => t.id === trackId) ?? tracks[0];
  /** مرحله‌ای که باید نشان بدهیم: مرحله‌ی الان، وگرنه اولین کارت پرنشده‌ی این مسیر */
  const natural = (t: Track) => (here?.track.id === t.id ? here.index : Math.max(0, t.chapters.findIndex((c) => c.lessons.length > 0 && !isFull(c, done))));
  const [picked, setPicked] = useState<{ track: string; index: number; from: number } | null>(null);
  const index = picked?.track === track.id ? picked.index : natural(track);
  const stage = track.chapters[index];
  const ready = track.chapters.filter((c) => c.lessons.length).length;
  const move = (step: number) => setPicked({ track: track.id, index: index + step, from: step });

  const fit = fitContent.fields.find((f) => f.id === progress.fit[0])?.name;
  const [yard, setYard] = useState(inYard(next?.reward?.item));
  const has = owns(done);
  const inCourse = tracks.filter((t) => t.course === track.course);
  const target = isFull(stage, done) || !stage.lessons.length ? undefined : stage.lessons.includes(next?.id ?? '') ? next!.id : stage.lessons.find((id) => !done(id));

  const greeting = away > 3 * DAY ? 'خوش برگشتی! قهوه‌ت هنوز گرمه.'
    : next?.reward ? `بعد از این درس، ${next.reward.name} میاد توی کافه.`
      : next ? 'یه درس دیگه، یه مهر دیگه!' : 'همه‌ی درس‌های آماده رو تموم کردی. درس‌های تازه تو راهن!';

  return (
    <div className="mx-auto max-w-5xl overflow-x-clip px-4 pb-40 pt-[max(.75rem,env(safe-area-inset-top))] lg:grid lg:grid-cols-[1.05fr_1fr] lg:items-start lg:gap-10 lg:pb-12">
      <div className="lg:sticky lg:top-6">
        <header className="flex items-center justify-between py-2">
          <h1><a href="#/welcome" className="flex items-center gap-2 text-2xl font-black"><img src="./icon.svg" alt="" width="40" height="40" className="size-10" />{SITE.name}</a></h1>
          <div className="flex items-center gap-2">
            <span className="flex h-11 items-center gap-1.5 rounded-2xl bg-surface px-3 font-extrabold tabular-nums" aria-label={`${fa(progress.beans)} دونه قهوه`}><Icon name="bean" className="size-5" />{fa(progress.beans)}</span>
            <a href="#/settings" aria-label="حساب و تنظیمات" className="grid size-11 place-items-center rounded-2xl bg-surface transition active:scale-95"><Icon name={remote.me ? 'user' : 'gear'} /></a>
          </div>
        </header>

        {remote.notice && <p className="a-rise mb-3 rounded-2xl bg-raised px-4 py-2 font-bold">{remote.notice}</p>}

        <section className="relative overflow-hidden rounded-[28px] bg-surface shadow-[0_18px_40px_-24px_rgb(15_16_50/.7)]">
          <Cafe key={String(yard)} has={has} next={next?.reward?.item} yard={yard} className="block w-full" />
          <button type="button" onClick={() => setYard(!yard)} className="glass absolute start-3 top-3 min-h-11 rounded-2xl px-4 text-sm font-extrabold transition active:scale-95">{yard ? 'برو داخل' : 'برو حیاط'}</button>
          <p className="px-5 py-3 font-bold">{greeting}</p>
        </section>

        {next && (
          <div className="glass fixed inset-x-0 bottom-0 z-10 border-t border-line px-4 pb-[max(1.1rem,env(safe-area-inset-bottom))] pt-3 lg:static lg:mt-5 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-filter-none">
            <Key big tone="crema" className="mx-auto flex w-full max-w-xl !min-h-16 lg:max-w-none" onClick={() => { location.hash = `#/lesson/${next.id}`; }}>
              <Icon name="play" />
              <span className="grid min-w-0 text-start leading-snug"><span className="text-xl font-black">ادامه بده</span><span className="truncate text-sm font-bold opacity-80">{next.title}</span></span>
            </Key>
          </div>
        )}
      </div>

      <section className="mt-6 lg:mt-2">
        <div className="grid grid-cols-3 gap-2.5" role="tablist" aria-label="دوره‌ها">
          {COURSES.map((course) => {
            const first = tracks.find((t) => t.course === course.id);
            if (!first) return null;
            const on = track.course === course.id;
            return (
              <Key key={course.id} role="tab" aria-selected={on} data-down={on} tone={on ? 'screen' : 'plain'} className="min-h-16 flex-col !gap-0.5 !px-1" onClick={() => setTrackId(here && here.track.course === course.id ? here.track.id : first.id)}>
                <span className="text-[15px] font-extrabold leading-tight sm:text-lg">{course.name}</span>
                <span className="text-[13px] font-bold leading-tight opacity-80">{course.about}</span>
              </Key>
            );
          })}
        </div>
        {inCourse.length > 1 && (
          <div className="mt-4 flex rounded-2xl bg-surface p-1" role="tablist" aria-label="مسیرهای طراحی سایت">
            {inCourse.map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={t.id === track.id} onClick={() => setTrackId(t.id)}
                className={`min-h-11 flex-auto rounded-xl px-2 text-[15px] font-bold sm:text-base transition active:scale-95 ${t.id === track.id ? 'bg-raised shadow-[0_2px_8px_-3px_rgb(15_16_50/.4)]' : 'text-muted'}`}>{t.short}</button>
            ))}
          </div>
        )}

        <div key={track.id + index} className="a-slide mt-5" style={{ ['--from' as string]: `${(picked?.from ?? 1) * -28}px` }} role="tabpanel">
          {stage.lessons.length ? <StampCard stage={stage} index={index} color={INK[track.id]} done={done} current={target} />
            : <SoonCard track={track} from={index} />}
        </div>

        <nav className="mt-4 flex items-center gap-3" aria-label="جابه‌جایی بین مرحله‌ها">
          <button type="button" aria-label="مرحله‌ی قبل" disabled={index === 0} onClick={() => move(-1)} className="grid size-12 shrink-0 place-items-center rounded-2xl bg-surface transition active:scale-95 disabled:opacity-35"><Icon name="back" /></button>
          <a href={`#/map/${track.id}`} className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-surface px-4 font-bold transition active:scale-95"><Icon name="cards" className="size-5" />همه‌ی کارت‌ها</a>
          <button type="button" aria-label="مرحله‌ی بعد" disabled={index >= ready || index >= track.chapters.length - 1} onClick={() => move(1)} className="grid size-12 shrink-0 place-items-center rounded-2xl bg-surface transition active:scale-95 disabled:opacity-35"><Icon name="forward" /></button>
        </nav>
        {track.id === 'ai' && (
          <a href="#/road" className="mt-5 flex items-center gap-4 rounded-[28px] bg-surface p-4 transition active:scale-[.98]">
            <Place name="map" className="size-14" />
            <span className="min-w-0 flex-1"><b className="block text-lg font-extrabold leading-snug">{progress.road.at ? 'نقشه‌ی راه پروژه‌ت' : 'چی ساختی؟ بعدش چیکار کنی؟'}</b><span className="text-[15px] text-muted">{progress.road.at ? 'ببین قدم بعدیت چیه' : 'سه تا سؤال، یه راه مخصوص خودت'}</span></span>
            <Icon name="forward" className="size-5 text-muted" />
          </a>
        )}
        <a href="#/fit" className="mt-5 flex items-center gap-4 rounded-[28px] bg-surface p-4 transition active:scale-[.98]">
          <FitIcon name="puzzle" className="size-14" />
          <span className="min-w-0 flex-1"><b className="block text-lg font-extrabold leading-snug">{fit ? `تو به «${fit}» می‌خوری` : 'به کدوم حوزه می‌خوری؟'}</b><span className="text-[15px] text-muted">{fit ? 'دیدن نتیجه یا تست دوباره' : 'ده تا سؤال ساده، دو دقیقه'}</span></span>
          <Icon name="forward" className="size-5 text-muted" />
        </a>
        <Footer remote={remote} />
      </section>
    </div>
  );
}

/** مرحله‌هایی که هنوز درس ندارند */
const SoonCard = ({ track, from }: { track: Track; from: number }) => (
  <section className="rounded-[28px] border-2 border-dashed border-line px-5 py-5">
    <h3 className="text-xl font-black">این‌ها تو راهن</h3>
    <ul className="mt-3 flex list-none flex-wrap gap-2">
      {track.chapters.slice(from).filter((c) => !c.lessons.length).map((c) => <li key={c.title} className="rounded-full bg-surface px-4 py-1.5 font-bold text-muted">{c.title}</li>)}
    </ul>
  </section>
);
