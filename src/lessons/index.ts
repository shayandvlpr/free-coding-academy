import type { Lesson } from './schema.ts';
import trackList from '../content/tracks.json';

export type Track = { id: Lesson['track']; short: string; name: string; about: string; chapters: { title: string; project: string; lessons: string[] }[] };
export const TRACKS = trackList as Track[];

// درستی فایل‌ها را check:lessons موقع build بررسی کرده است.
const files = import.meta.glob<Lesson>('../content/lessons/**/*.json', { eager: true, import: 'default' });
export const LESSONS: Record<string, Lesson> = Object.fromEntries(Object.values(files).map((lesson) => [lesson.id, lesson]));

export const lessonsOf = (track: Track) => track.chapters.flatMap((chapter) => chapter.lessons);

/** «چاپ: کامپیوتر رو به حرف بیار» ← [چاپ، کامپیوتر رو به حرف بیار] */
export function splitTitle(title: string): [string, string] {
  const at = title.search(/[:؟] /);
  return at < 0 ? [title, ''] : [title.slice(0, title[at] === '؟' ? at + 1 : at), title.slice(at + 2)];
}

/** درسی که دکمه‌ی «ادامه بده» باز می‌کند: همان که نصفه ماند، وگرنه درس نیمه‌تمام بعدی. */
export function nextLesson(done: (id: string) => boolean, last: string | null, visible: Track[]): Lesson | undefined {
  if (last && LESSONS[last] && !done(last)) return LESSONS[last];
  const current = visible.findIndex((t) => last && lessonsOf(t).includes(last));
  const ordered = current > 0 ? [...visible.slice(current), ...visible.slice(0, current)] : visible;
  const all = ordered.flatMap(lessonsOf);
  const from = last ? all.indexOf(last) + 1 : 0;
  const id = [...all.slice(from), ...all.slice(0, from)].find((x) => !done(x));
  return id ? LESSONS[id] : undefined;
}
