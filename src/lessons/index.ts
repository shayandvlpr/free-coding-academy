import list from 'virtual:lesson-list';
import trackList from '../content/tracks.json';
import type { Lesson } from './schema.ts';

export type LessonInfo = Pick<Lesson, 'id' | 'track' | 'title' | 'minutes' | 'reward'>;
export type Stage = { title: string; project: string; goal: string; lessons: string[] };
export type Track = { id: Lesson['track']; course: 'basics' | 'web' | 'ai'; short: string; name: string; about: string; chapters: Stage[] };

export const TRACKS = trackList as Track[];
export const LESSONS: Record<string, LessonInfo> = list;

// درستی فایل‌ها را check:lessons موقع build بررسی کرده است.
const files = import.meta.glob<Omit<Lesson, 'frame'> & Partial<Pick<Lesson, 'frame'>>>('../content/lessons/**/*.json', { import: 'default' });
export const loadLesson = async (id: string): Promise<Lesson> => ({ frame: { before: '', after: '' }, ...await files[`../content/lessons/${LESSONS[id].track}/${id}.json`]() });

export const lessonsOf = (track: Track) => track.chapters.flatMap((chapter) => chapter.lessons);

/** «چاپ: کامپیوتر رو به حرف بیار» ← [چاپ، کامپیوتر رو به حرف بیار] */
export function splitTitle(title: string): [string, string] {
  const at = title.search(/[:؟] /);
  return at < 0 ? [title, ''] : [title.slice(0, title[at] === '؟' ? at + 1 : at), title.slice(at + 2)];
}

/** این درس در کدام مسیر و کدام مرحله است؟ */
export function stageOf(id: string): { track: Track; stage: Stage; index: number } {
  const track = TRACKS.find((t) => lessonsOf(t).includes(id))!;
  const index = track.chapters.findIndex((c) => c.lessons.includes(id));
  return { track, stage: track.chapters[index], index };
}

/** درسی که دکمه‌ی «ادامه بده» باز می‌کند: همان که نصفه ماند، وگرنه درس نیمه‌تمام بعدی. */
export function nextLesson(done: (id: string) => boolean, last: string | null, visible: Track[]): LessonInfo | undefined {
  if (last && LESSONS[last] && !done(last)) return LESSONS[last];
  const current = visible.findIndex((t) => last && lessonsOf(t).includes(last));
  const ordered = current > 0 ? [...visible.slice(current), ...visible.slice(0, current)] : visible;
  const all = ordered.flatMap(lessonsOf);
  const from = last ? all.indexOf(last) + 1 : 0;
  const id = [...all.slice(from), ...all.slice(0, from)].find((x) => !done(x));
  return id ? LESSONS[id] : undefined;
}
