import type { ReactNode } from 'react';

export type Mood = 'happy' | 'wow' | 'oops' | 'think';

const EYES: Record<Mood, ReactNode> = {
  happy: <g className="a-blink"><circle cx="34" cy="50" r="4" /><circle cx="54" cy="50" r="4" /></g>,
  wow: <path d="M29 52q5-8 10 0M49 52q5-8 10 0" fill="none" stroke="#2b1500" strokeWidth="3.500" strokeLinecap="round" />,
  oops: <path d="M30 47l7 6M37 47l-7 6M51 47l7 6M58 47l-7 6" fill="none" stroke="#2b1500" strokeWidth="3" strokeLinecap="round" />,
  think: <g className="a-blink"><circle cx="36" cy="48" r="4" /><circle cx="56" cy="48" r="4" /></g>,
};
const MOUTH: Record<Mood, ReactNode> = {
  happy: <path d="M37 60q7 7 14 0" />,
  wow: <path d="M36 59q8 13 16 0z" fill="#8c2f10" />,
  oops: <path d="M38 64q6-6 12 0" />,
  think: <path d="M39 62h9" />,
};

/** فنجون: راهنمای بازی */
export function Mascot({ mood = 'happy', className = 'size-20', empty }: { mood?: Mood; className?: string; empty?: boolean }) {
  return (
    <svg viewBox="0 0 100 100" className={`shrink-0 ${className}`} aria-hidden="true">
      {!empty && <g className="a-steam" fill="none" stroke="var(--muted)" strokeWidth="3.500" strokeLinecap="round">
        <path d="M36 24c-5-6 5-8 0-15" /><path d="M52 24c-5-6 5-8 0-15" />
      </g>}
      <ellipse cx="45" cy="91" rx="30" ry="5" fill="rgb(10 12 40 / .16)" />
      <path d="M72 44h6a11 11 0 0 1 0 22h-9" fill="none" stroke="#e88a30" strokeWidth="7" />
      <path d="M14 34h60v26a27 27 0 0 1-27 27h-6a27 27 0 0 1-27-27z" fill="#ffa24a" />
      <path d="M14 34h60v26a27 27 0 0 1-27 27h-3c14-4 20-16 20-30V34z" fill="#e88a30" opacity=".55" />
      <ellipse cx="44" cy="34" rx="30" ry="6.500" fill="#ffc98f" /><ellipse cx="44" cy="34.500" rx="25" ry="4.300" fill={empty ? '#fff3e2' : '#6b3a1b'} />
      <g fill="#2b1500">{EYES[mood]}</g>
      <g fill="none" stroke="#2b1500" strokeWidth="3.200" strokeLinecap="round" strokeLinejoin="round">{MOUTH[mood]}</g>
      <g fill="#ff7f66" opacity=".55"><circle cx="26" cy="59" r="4" /><circle cx="62" cy="59" r="4" /></g>
    </svg>
  );
}

/** حباب حرف کنار فنجون */
export function Says({ mood, children, compact }: { mood?: Mood; children: ReactNode; compact?: boolean }) {
  return (
    <div className="flex items-end gap-2">
      <Mascot mood={mood} className={compact ? 'size-14' : 'size-18 sm:size-20'} />
      <div className="relative mb-3 min-w-0 flex-1 rounded-3xl rounded-es-md bg-surface px-4 py-3 shadow-[0_8px_24px_-16px_rgb(15_16_50/.5)]">
        {children}
      </div>
    </div>
  );
}
