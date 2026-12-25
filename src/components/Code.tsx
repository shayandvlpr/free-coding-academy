import { Fragment, useMemo, type ReactNode } from 'react';
import type { Language } from '../engines/index.ts';
import type { Lesson } from '../lessons/schema.ts';
import { Icon } from './Icon.tsx';
import { tokenize } from './highlight.ts';

/** یک تکه کد رنگی، بدون قاب. blank جای خالی‌ها (___) را می‌سازد. */
export function CodeText({ language, code, blank }: { language: Language; code: string; blank?: (index: number) => ReactNode }) {
  // جای خالی یک اسم معتبر است تا رنگ بقیه‌ی خط به هم نریزد
  const lines = useMemo(() => tokenize(language, code), [language, code]);
  let index = 0;
  return lines.map((tokens, i) => (
    <Fragment key={i}>
      {i > 0 && '\n'}
      {tokens.map((token, j) => {
        const parts = blank ? token.text.split('___') : [token.text];
        return <span key={j} className={token.className}>{parts.map((part, k) => <Fragment key={k}>{k > 0 && blank!(index++)}{part}</Fragment>)}</span>;
      })}
    </Fragment>
  ));
}

export function CodeBlock(props: Parameters<typeof CodeText>[0]) {
  return (
    <div className="screen">
      <WindowDots />
      <pre className="code scroll-slim overflow-x-auto px-4 pb-4 pt-1"><code><CodeText {...props} /></code></pre>
    </div>
  );
}

export const WindowDots = ({ children }: { children?: ReactNode }) => (
  <div className="flex h-9 items-center gap-1.5 px-4" aria-hidden={!children}>
    <i className="size-2.5 rounded-full bg-[#ff7f98]" /><i className="size-2.5 rounded-full bg-[#ffd25e]" /><i className="size-2.5 rounded-full bg-[#5fe0a5]" />
    <div className="ms-auto">{children}</div>
  </div>
);

/** خط‌های ثابت برنامه: کم‌رنگ و قفل */
export function FrameLines({ text, note }: { text: string; note?: string }) {
  if (!text) return null;
  return (
    <div className="flex items-start gap-2 px-4 py-1 text-[#8f94c6]">
      <pre className="code min-w-0 flex-1 overflow-hidden !text-[12px] !leading-5">{text.replace(/\n\n/g, '\n')}</pre>
      {note && <span dir="rtl" className="flex items-center gap-1 font-sans text-[11px]"><Icon name="lock" className="size-3.5" />{note}</span>}
    </div>
  );
}

/** بعد از فصل اول، خط‌های ثابت جمع می‌شوند تا جا برای کد خود کاربر باز شود. */
function shorten(before: string) {
  const lines = before.split('\n').filter(Boolean);
  if (lines.length < 2) return before;
  return lines.at(-1)!.endsWith('{') ? `… ${lines.at(-1)}` : `${lines[0]} …`;
}

export function Framed({ frame, compact, children }: { frame: Lesson['frame']; compact?: boolean; children: ReactNode }) {
  return <><FrameLines text={compact ? shorten(frame.before) : frame.before} note="فعلاً کاری به این نداشته باش" />{children}<FrameLines text={frame.after} note={frame.with === 'wordpress' ? 'این رو خود وردپرس اجرا می‌کنه' : undefined} /></>;
}
