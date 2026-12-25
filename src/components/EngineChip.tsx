import type { Language } from '../engines/index.ts';
import { useEngineStatus } from '../lib/engineStatus.ts';
import { fa } from '../lib/text.tsx';

export const ENGINE_MB: Record<Language, number> = { cpp: __CPP_MB__, php: 6, html: 0 };
const NAMES: Record<Language, string> = { cpp: '++C', php: 'PHP', html: 'HTML' };

/** نوار باریک دانلود موتور؛ وقتی آماده شد ناپدید می‌شود. */
export function EngineChip({ language }: { language: Language }) {
  const { state, percent } = useEngineStatus(language);
  if (state === 'ready' || !ENGINE_MB[language]) return null;
  return (
    <div className="mx-auto w-full max-w-xl px-4 pb-2 text-xs text-muted">
      <p>
        {state === 'loading' ? `موتور ${NAMES[language]} داره میاد: ${fa(percent)}٪ از ${fa(ENGINE_MB[language])} مگابایت. تو ادامه بده.`
          : state === 'failed' ? 'موتور دانلود نشد. موقع اجرا دوباره امتحان می‌کنم.'
          : `برای اجرای کد خودت یه موتور ${fa(ENGINE_MB[language])} مگابایتی لازمه. فقط یک بار دانلود می‌شه.`}
      </p>
      {state === 'loading' && <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-crema transition-[width]" style={{ width: `${percent}%` }} /></div>}
    </div>
  );
}
