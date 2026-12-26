import { useSyncExternalStore } from 'react';
import { z } from 'zod';

const KEY = 'fenjan';

const schema = z.object({
  version: z.literal(1),
  /** برای هر درس: قدم فعلی و اینکه تمام شده یا نه */
  lessons: z.record(z.string(), z.object({ step: z.number().int().min(0), done: z.boolean() })),
  last: z.string().nullable(),
  beans: z.number().int().min(0),
  lastVisit: z.number(),
  theme: z.enum(['auto', 'light', 'dark']),
  sound: z.boolean(),
  /** کارت پروژه‌ی کاربر در دوره‌ی هوش مصنوعی؛ فقط روی همین دستگاه می‌ماند */
  project: z.record(z.string(), z.string()).default({}),
  /** جواب تست حوزه: دو حوزه‌ی اول */
  fit: z.array(z.string()).default([]),
  /** جواب‌های نقشه‌ی راه «چی ساختی؟» */
  road: z.record(z.string(), z.string()).default({}),
});
const synced = schema.pick({ lessons: true, last: true, beans: true });
export type Progress = z.infer<typeof schema>;

const fresh = (): Progress => ({ version: 1, lessons: {}, last: null, beans: 0, lastVisit: 0, theme: 'auto', sound: true, project: {}, fit: [], road: {} });

function read(): Progress {
  try {
    const saved = schema.safeParse(JSON.parse(localStorage.getItem(KEY)!));
    return saved.success ? saved.data : fresh();
  } catch {
    return fresh();
  }
}

let state = read();
const listeners = new Set<() => void>();

export const getProgress = () => state;

export function update(change: Partial<Progress>) {
  state = { ...state, ...change };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* حافظه بسته است؛ فقط در همین بازدید می‌ماند */ }
  listeners.forEach((l) => l());
}

export function useProgress(): Progress {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, getProgress);
}

export const BEANS_PER_STEP = 2;
export const BEANS_PER_LESSON = 5;

/** یک قدم تمام شد. دانه‌ی قهوه فقط بار اول داده می‌شود. */
export function finishStep(lesson: string, step: number, isLast: boolean) {
  const before = state.lessons[lesson] ?? { step: 0, done: false };
  const isNew = !before.done && step >= before.step;
  update({
    last: lesson,
    beans: state.beans + (isNew ? BEANS_PER_STEP + (isLast ? BEANS_PER_LESSON : 0) : 0),
    lessons: { ...state.lessons, [lesson]: {
      // مرور یک قدم قبلی، جای کاربر را عقب نمی‌برد.
      step: isLast ? 0 : before.done ? step + 1 : Math.max(before.step, step + 1),
      done: before.done || isLast,
    } },
  });
}

/** پیشرفت روی سرور را به پیشرفت همین دستگاه اضافه می‌کند. هیچ درس تمام‌شده‌ای گم نمی‌شود. */
export function mergeProgress(other: unknown) {
  const saved = synced.safeParse(other);
  if (!saved.success) return;
  const { lessons, last, beans } = saved.data;
  const merged = { ...lessons };
  for (const [id, mine] of Object.entries(state.lessons)) {
    const theirs = merged[id];
    merged[id] = theirs ? { step: Math.max(mine.step, theirs.step), done: mine.done || theirs.done } : mine;
  }
  update({ lessons: merged, last: state.last ?? last, beans: Math.max(state.beans, beans) });
}
/** چیزی که برای عضوها روی سرور می‌رود: فقط پیشرفت، نه تنظیمات دستگاه */
export const syncedPart = ({ lessons, last, beans }: Progress) => ({ lessons, last, beans });
export const onProgress = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

export function exportBackup() {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
  link.download = `fenjan-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export async function importBackup(file: File): Promise<boolean> {
  try {
    const saved = schema.safeParse(JSON.parse(await file.text()));
    if (saved.success) update(saved.data);
    return saved.success;
  } catch {
    return false;
  }
}

export const resetProgress = () => update({ lessons: {}, last: null, beans: 0, project: {}, fit: [], road: {} });
