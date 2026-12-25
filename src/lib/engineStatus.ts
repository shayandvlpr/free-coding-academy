import { useSyncExternalStore } from 'react';
import { getEngine, type Language } from '../engines/index.ts';

type Status = { state: 'off' | 'loading' | 'ready' | 'failed'; percent: number };
const OFF: Status = { state: 'off', percent: 0 };
const status: Partial<Record<Language, Status>> = {};
const listeners = new Set<() => void>();

function set(language: Language, next: Status) {
  status[language] = next;
  listeners.forEach((l) => l());
}

/** دانلود موتور در پس‌زمینه. چند بار صدا زدنش اشکالی ندارد. */
export async function startEngine(language: Language): Promise<void> {
  const current = status[language]?.state;
  if (current === 'ready') return;
  if (current !== 'loading') set(language, { state: 'loading', percent: 0 });
  try {
    await getEngine(language).prepare((percent) => {
      if (status[language]?.state === 'loading') set(language, { state: 'loading', percent });
    });
    set(language, { state: 'ready', percent: 100 });
  } catch (error) {
    set(language, { state: 'failed', percent: 0 });
    throw error;
  }
}

export function useEngineStatus(language: Language): Status {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => status[language] ?? OFF);
}
