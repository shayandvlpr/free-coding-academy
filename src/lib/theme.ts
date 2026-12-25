import { useEffect } from 'react';
import type { Progress } from './progress.ts';

/** حالت روشن/تاریک را روی <html data-dark> می‌گذارد. */
export function useTheme(theme: Progress['theme']) {
  useEffect(() => {
    const system = matchMedia('(prefers-color-scheme: dark)');
    const apply = () => document.documentElement.toggleAttribute('data-dark', theme === 'dark' || (theme === 'auto' && system.matches));
    apply();
    system.addEventListener('change', apply);
    return () => system.removeEventListener('change', apply);
  }, [theme]);
}
