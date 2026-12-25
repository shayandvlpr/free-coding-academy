import { lazy, Suspense, useEffect, useState } from 'react';
import { LESSONS } from './lessons/index.ts';
import { useProgress } from './lib/progress.ts';
import { useRemote } from './lib/remote.ts';
import { useTheme } from './lib/theme.ts';
import { Home } from './pages/Home.tsx';
import { Licenses } from './pages/Licenses.tsx';
import { Settings } from './pages/Settings.tsx';

// ویرایشگر کد سنگین‌ترین بخش سایت است: صفحه‌ی اصلی منتظرش نمی‌ماند و همان لحظه در پس‌زمینه می‌آید.
const loadLessonPage = () => import('./pages/LessonPage.tsx');
const LessonPage = lazy(() => loadLessonPage().then((m) => ({ default: m.LessonPage })));

export function App() {
  const [path, setPath] = useState(location.hash.slice(1) || '/');
  const remote = useRemote();
  useTheme(useProgress().theme);
  useEffect(() => {
    const change = () => { setPath(location.hash.slice(1) || '/'); scrollTo(0, 0); };
    addEventListener('hashchange', change);
    return () => removeEventListener('hashchange', change);
  }, []);

  useEffect(() => { loadLessonPage().catch(() => {}); }, []);

  const lesson = LESSONS[path.match(/^\/lesson\/(.+)$/)?.[1] ?? ''];
  if (lesson) return <Suspense><LessonPage key={lesson.id} lesson={lesson} /></Suspense>;
  if (path === '/settings') return <Settings remote={remote} />;
  if (path === '/licenses') return <Licenses />;
  return <Home remote={remote} />;
}
