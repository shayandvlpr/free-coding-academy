import { Fragment, useMemo, type ReactNode } from 'react';
import type { CodeKind } from '../engines/index.ts';
import type { Lesson } from '../lessons/schema.ts';
import { Icon } from './Icon.tsx';
import { tokenize } from './highlight.ts';

/** یک تکه کد رنگی، بدون قاب. blank جای خالی‌ها (___) را می‌سازد. */
export function CodeText({ language, code, blank }: { language: CodeKind; code: string; blank?: (index: number) => ReactNode }) {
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

export function CodeBlock({ page, ...props }: Parameters<typeof CodeText>[0] & { page?: string }) {
  const code = <pre className="code scroll-slim overflow-x-auto px-4 pb-4 pt-1"><code><CodeText {...props} /></code></pre>;
  return <div className="screen"><WindowDots />{page ? <PageCode page={page}>{code}</PageCode> : code}</div>;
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

/** در درس‌های CSS: صفحه‌ی آماده بالا، CSS کاربر پایین */
export function PageCode({ page, children }: { page: string; children: ReactNode }) {
  const label = (name: string, note: string) => <p dir="rtl" className="flex items-center justify-between px-4 pb-1 pt-2 font-sans text-xs font-bold text-[#a9add8]"><span>{note}</span><bdi className="rounded-md bg-white/10 px-2 font-mono leading-5 text-[#e9eaff]">{name}</bdi></p>;
  return <>
    {label('HTML', 'صفحه، آماده‌ست')}
    <pre className="code scroll-slim overflow-x-auto px-4 pb-3 !text-[13px] !leading-6 opacity-80"><code><CodeText language="html" code={page} /></code></pre>
    <div className="border-t border-white/10">{label('CSS', 'ظاهرش با تو')}{children}</div>
  </>;
}

export function Framed({ frame, compact, children }: { frame: Lesson['frame']; compact?: boolean; children: ReactNode }) {
  return <><FrameLines text={compact ? shorten(frame.before) : frame.before} note="فعلاً کاری به این نداشته باش" />{children}<FrameLines text={frame.after} note={frame.with === 'wordpress' ? 'این رو خود وردپرس اجرا می‌کنه' : undefined} /></>;
}
