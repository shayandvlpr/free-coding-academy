import type { ReactNode } from 'react';
import type { Show } from '../lessons/schema.ts';
import { Rich } from '../lib/text.tsx';
import { Icon, Thing } from './Icon.tsx';

type Of<K extends Show['kind']> = Extract<Show, { kind: K }>;
type Mark = 'ok' | 'bad' | undefined;

/** هوش مصنوعی در داستان کافه: یک شاگرد ربات با پیش‌بند */
export function Robot({ mark, className = 'size-20' }: { mark?: Mark; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={`shrink-0 ${className}`} aria-hidden="true">
      <ellipse cx="50" cy="95" rx="26" ry="4" fill="rgb(10 12 40 / .16)" />
      <path d="M50 20V9" stroke="#7d82b5" strokeWidth="4" strokeLinecap="round" /><circle cx="50" cy="8" r="5" fill="#ffa24a" />
      <rect x="14" y="34" width="8" height="18" rx="4" fill="#7d82b5" /><rect x="78" y="34" width="8" height="18" rx="4" fill="#7d82b5" />
      <rect x="20" y="20" width="60" height="44" rx="17" fill="#dfe5ff" /><rect x="27" y="29" width="46" height="25" rx="12" fill="#1c1e42" />
      {mark === 'ok' ? <path d="M34 44q5-8 10 0M56 44q5-8 10 0" fill="none" stroke="#5ff0b4" strokeWidth="3.500" strokeLinecap="round" />
        : mark === 'bad' ? <path d="M35 38l8 7M43 38l-8 7M57 38l8 7M65 38l-8 7" fill="none" stroke="#ff9db0" strokeWidth="3.200" strokeLinecap="round" />
          : <g className="a-blink" fill="#8fd0ff"><circle cx="39" cy="42" r="4.500" /><circle cx="61" cy="42" r="4.500" /></g>}
      <rect x="28" y="67" width="44" height="26" rx="11" fill="#dfe5ff" /><path d="M36 67h28v18a6 6 0 0 1-6 6H42a6 6 0 0 1-6-6z" fill="#0f8a6a" /><path d="M43 78h14" stroke="#bff2e0" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

const Badge = ({ mark }: { mark: 'ok' | 'bad' }) => (
  <span className={`a-pop grid size-8 shrink-0 place-items-center rounded-full ${mark === 'ok' ? 'bg-[#35c98a] text-[#04291a]' : 'bg-[#ff7f98] text-[#3b0412]'}`}><Icon name={mark === 'ok' ? 'check' : 'close'} className="size-5" /></span>
);

/** همه‌ی صحنه‌ها یک قد دارند تا بین فریم‌ها صفحه بالا و پایین نپرد. */
export const Scene = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`flex min-h-60 items-center justify-center gap-3 px-4 py-5 ${className}`}>{children}</div>
);

export function Order({ ticket, made, mark }: Of<'order'>) {
  return (
    <Scene className="sm:gap-8">
      <div key={ticket} className="a-drop w-28 rounded-lg bg-[#fff8e6] px-3 py-4 text-center font-bold leading-relaxed text-[#2b1500] shadow-md sm:w-32"><span className="mb-1 block border-b border-dashed border-[#c9b48e] pb-1 text-xs text-[#7a5a3a]">سفارش</span>{ticket}</div>
      <Robot mark={mark} className="size-24 sm:size-28" />
      <div className="relative grid h-28 w-20 place-items-end sm:w-24">
        <span className="absolute inset-x-0 bottom-2 h-3 rounded-full bg-[var(--wood)]" />
        {made ? <span key={made} className="a-drop relative z-10 mx-auto mb-3"><Thing name={made} className="size-16" /></span> : <span className="mx-auto mb-7 flex gap-1.5" aria-hidden="true">{[0, 1, 2].map((i) => <i key={i} className="size-2.5 rounded-full bg-line" />)}</span>}
        {mark && <span className="absolute end-0 top-0"><Badge mark={mark} /></span>}
      </div>
    </Scene>
  );
}

export function Bubble({ from, text, mark }: { from: 'me' | 'ai'; text: string; mark?: Mark }) {
  const me = from === 'me';
  return (
    <div className={`flex items-end gap-2 ${me ? '' : 'flex-row-reverse'}`}>
      {me ? <Thing name="person" className="size-10" /> : <Robot mark={mark} className="size-12" />}
      <p className={`a-rise min-w-0 max-w-[78%] whitespace-pre-line rounded-3xl px-4 py-2.5 text-[16px] font-medium leading-relaxed ${me ? 'rounded-es-md bg-raised' : 'rounded-ee-md bg-[#1c1e42] text-[#f1f2ff]'} ${mark === 'bad' ? 'ring-2 ring-[#ff7f98]' : mark === 'ok' ? 'ring-2 ring-[#35c98a]' : ''}`}><Rich text={text} /></p>
    </div>
  );
}

export const Chat = ({ messages }: Of<'chat'>) => (
  <Scene><div className="grid w-full max-w-md gap-3">{messages.map((m) => <Bubble key={m.from + m.text} {...m} />)}</div></Scene>
);

export const Brief = ({ rows, at }: Of<'brief'>) => (
  <Scene>
    <dl className="grid w-full max-w-sm gap-2 rounded-3xl bg-[#fffaf0] p-4 text-[#2b1500] shadow-md">
      {rows.map(([label, value], i) => (
        <div key={label} className={`grid grid-cols-[5.5rem_1fr] items-center gap-2 rounded-2xl px-3 py-2 transition-colors ${at === i ? 'bg-crema' : 'bg-[#f3e6d2]'}`}>
          <dt className="text-sm font-bold opacity-80">{label}</dt>
          <dd key={value} className={`min-h-7 font-extrabold leading-relaxed ${value ? 'a-pop' : ''}`}>{value || <span className="mt-3 block h-1 rounded-full bg-[#dcc6a6]" />}</dd>
        </div>
      ))}
    </dl>
  </Scene>
);

export const Grow = ({ items, at }: Of<'grow'>) => (
  <Scene className="!items-end">
    {items.map((item, i) => {
      const size = 48 + i * (72 / items.length);
      return (
        <div key={item} className={`flex min-w-0 flex-1 flex-col items-center gap-2 transition-opacity duration-500 ${i <= at ? '' : 'opacity-35'}`}>
          <span key={String(i <= at)} className={`grid place-items-center rounded-[30%] ${i <= at ? 'a-pop bg-crema text-[#2b1500]' : 'border-2 border-dashed border-muted text-muted'}`} style={{ width: size, height: size }}><Icon name="cup" className="size-3/5" /></span>
          <span className="min-h-12 text-balance text-center text-sm font-bold leading-snug">{item}</span>
        </div>
      );
    })}
  </Scene>
);
