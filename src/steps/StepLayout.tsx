import type { ReactNode } from 'react';
import { Icon } from '../components/Icon.tsx';
import { Rich } from '../lib/text.tsx';

export type Feedback = { ok: boolean; title: string; text?: string } | null;

/** بدنه‌ی قدم بالا، دکمه‌ی اصلی همیشه پایین و در دسترس شست. */
export function StepLayout({ children, feedback, bar, above }: { children: ReactNode; feedback?: Feedback; bar: ReactNode; above?: ReactNode }) {
  return (
    <>
      <main className="scroll-slim min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto flex max-w-xl flex-col gap-4 px-4 pb-8 pt-2">{children}</div>
      </main>
      <div className={`shrink-0 border-t transition-colors ${feedback ? (feedback.ok ? 'border-transparent bg-ok-soft' : 'border-transparent bg-bad-soft') : 'glass border-line'}`}>
        <div className="mx-auto max-w-xl px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
          <div aria-live="polite">
            {feedback && (
              <div key={feedback.title + feedback.text} className="a-rise mb-3 flex items-start gap-3">
                <span className={`a-pop mt-1 grid size-9 shrink-0 place-items-center rounded-full ${feedback.ok ? 'bg-[#35c98a] text-[#04291a]' : 'bg-[#ff7f98] text-[#3b0412]'}`}>
                  <Icon name={feedback.ok ? 'check' : 'bulb'} className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className={`text-lg font-extrabold ${feedback.ok ? 'text-ok' : 'text-bad'}`}>{feedback.title}</p>
                  {feedback.text && <p><Rich text={feedback.text} /></p>}
                </div>
              </div>
            )}
          </div>
          {above}
          <div className="flex gap-3 pb-1">{bar}</div>
        </div>
      </div>
    </>
  );
}

export const Question = ({ children }: { children: string }) => (
  <h2 className="pt-1 text-xl font-extrabold"><Rich text={children} /></h2>
);

const PRAISE = ['آفرین!', 'دمت گرم!', 'خودشه!', 'ایول!', 'عالی بود!'];
export const praise = (seed: number) => PRAISE[seed % PRAISE.length];
