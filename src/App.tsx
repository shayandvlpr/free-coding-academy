import { lazy, Suspense, useEffect, useState } from 'react';
import { Key } from './components/Key.tsx';
import { LESSONS, loadLesson, TRACKS } from './lessons/index.ts';
import type { Lesson } from './lessons/schema.ts';
import { getProgress, useProgress } from './lib/progress.ts';
import { connect, useRemote } from './lib/remote.ts';
import { useTheme } from './lib/theme.ts';
import { Fit } from './pages/Fit.tsx';
import { Home } from './pages/Home.tsx';
import { Join } from './pages/Join.tsx';
import { Landing } from './pages/Landing.tsx';
import { Licenses } from './pages/Licenses.tsx';
import { Map } from './pages/Map.tsx';
import { Road } from './pages/Road.tsx';
import { Settings } from './pages/Settings.tsx';

export const FIRST_LESSON = TRACKS[0].chapters[0].lessons[0];

// ویرایشگر کد سنگین‌ترین بخش سایت است: صفحه‌ی اصلی منتظرش نمی‌ماند و همان لحظه در پس‌زمینه می‌آید.
const loadLessonPage = () => import('./pages/LessonPage.tsx');
const LessonPage = lazy(() => loadLessonPage().then((m) => ({ default: m.LessonPage })));

function LessonRoute({ id }: { id: string }) {
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [failed, setFailed] = useState(false);
  const load = () => { setFailed(false); loadLesson(id).then(setLesson).catch(() => setFailed(true)); };
  useEffect(load, [id]);
  if (failed) return (
    <main className="mx-auto grid max-w-xl gap-4 px-4 pt-24 text-center">
      <p className="text-xl font-extrabold">این درس دانلود نشد. اینترنتت وصله؟</p>
      <Key big tone="crema" onClick={load}>دوباره امتحان کن</Key><a href="#/" className="min-h-11 font-bold text-muted">برگشت به کافه</a>
    </main>
  );
  return lesson && <Suspense><LessonPage lesson={lesson} /></Suspense>;
}

export function App() {
  const [path, setPath] = useState(location.hash.slice(1) || '/');
  const remote = useRemote();
  const progress = useProgress();
  useTheme(progress.theme);
  useEffect(() => {
    const change = () => { setPath(location.hash.slice(1) || '/'); scrollTo(0, 0); };
    addEventListener('hashchange', change);
    connect();
    loadLessonPage().catch(() => {});
    return () => removeEventListener('hashchange', change);
  }, []);

  const [, page, id] = path.split('/');
  const started = progress.last !== null || !!remote.me;
  if (page === 'lesson' && LESSONS[id]) return <Gate key={id} id={id} remote={remote} />;
  if (page === 'fit') return <Fit />;
  if (page === 'road') return <Road />;
  if (page === 'join' && !remote.me) return <Join />;
  if (page === 'settings') return <Settings remote={remote} />;
  if (page === 'licenses') return <Licenses />;
  if (page === 'map') return <Map track={TRACKS.find((t) => t.id === id) ?? TRACKS[0]} />;
  if (page === 'welcome' || !started) return <Landing remote={remote} started={started} />;
  return <Home remote={remote} />;
}

/** درس اول آزاد است. بعدش، اگر عضویت روشن باشد، اول ایمیل. درس‌های تمام‌شده همیشه بازند. */
function Gate({ id, remote }: { id: string; remote: ReturnType<typeof useRemote> }) {
  const [closed] = useState(() => {
    const { lessons } = getProgress();
    return Object.values(lessons).some((l) => l.done) && !lessons[id]?.done;
  });
  if (remote.ready && remote.members && remote.gate && !remote.me && closed) return <Join after={id} />;
  return <LessonRoute id={id} />;
}
