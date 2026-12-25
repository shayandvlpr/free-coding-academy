import type { ReactNode } from 'react';
import type { SceneIcon } from '../lessons/schema.ts';

const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/** آیکون‌های رابط، همه خطی و ۲۴ در ۲۴ */
const UI = {
  play: <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />,
  close: <path d="M6 6l12 12M18 6L6 18" {...line} strokeWidth={2.4} />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" {...line} strokeWidth={3} />,
  bulb: <path d="M9.5 18h5M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z" {...line} />,
  gear: <g {...line}><path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2.2" /><circle cx="9" cy="17" r="2.2" /></g>,
  lock: <g {...line}><rect x="5.5" y="10.5" width="13" height="9" rx="2.5" /><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /></g>,
  back: <path d="M9 5l7 7-7 7" {...line} strokeWidth={2.4} />,
  forward: <path d="M15 5l-7 7 7 7" {...line} strokeWidth={2.4} />,
  reset: <path d="M5 12a7 7 0 1 0 2.3-5.2M5 4v4h4" {...line} />,
  save: <path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14" {...line} />,
  upload: <path d="M12 15V4m0 0L8 8m4-4l4 4M5 20h14" {...line} />,
  user: <g {...line}><circle cx="12" cy="8" r="4" /><path d="M4.500 20a7.500 7 0 0 1 15 0" /></g>,
  mail: <g {...line}><rect x="3.500" y="5.500" width="17" height="13" rx="3" /><path d="M4.500 8l7.500 5.500L19.500 8" /></g>,
  star: <path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1.100 5.900-5.300-2.900-5.300 2.900 1.100-5.900L3.500 9.700l5.900-.8z" fill="currentColor" stroke="currentColor" strokeWidth="1.500" strokeLinejoin="round" />,
  cards: <g {...line}><rect x="4" y="8" width="16" height="11" rx="2.500" /><path d="M6.500 5h11" /></g>,
  cup: <g><path d="M17 10h1.500a2.700 2.700 0 0 1 0 5.400H16" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M5 8.500h12.500v5a6 6 0 0 1-6 6h-.5a6 6 0 0 1-6-6z" fill="currentColor" /><path d="M9 5.500c-1-1.200 1-1.800 0-3M13 5.500c-1-1.200 1-1.800 0-3" fill="none" stroke="currentColor" strokeWidth="1.700" strokeLinecap="round" /></g>,
  copy: <g {...line}><rect x="8.500" y="8.500" width="11" height="11" rx="2.500" /><path d="M15.500 5.500a2 2 0 0 0-2-2H6.500a3 3 0 0 0-3 3v7a2 2 0 0 0 2 2" /></g>,
  grip: <g fill="currentColor"><circle cx="9" cy="7" r="1.6" /><circle cx="15" cy="7" r="1.6" /><circle cx="9" cy="12" r="1.6" /><circle cx="15" cy="12" r="1.6" /><circle cx="9" cy="17" r="1.6" /><circle cx="15" cy="17" r="1.6" /></g>,
  bean: <g><ellipse cx="12" cy="12" rx="6.5" ry="9" transform="rotate(35 12 12)" fill="#a0592b" /><path d="M16.5 5.5c-1.5 4-7.500 7-8.500 13" fill="none" stroke="#5c2f12" strokeWidth="1.8" strokeLinecap="round" /></g>,
} satisfies Record<string, ReactNode>;

/** چیزهای داخل ظرف‌ها در صحنه‌ی آموزش، ۳۲ در ۳۲ و رنگی */
const THINGS: Record<SceneIcon, ReactNode> = {
  coffee: <><path d="M22 13h2.500a3.500 3.500 0 0 1 0 7H22" fill="none" stroke="#ffa24a" strokeWidth="2.500" /><path d="M7 11h16v8a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z" fill="#ffa24a" /><path d="M7 11h16v3H7z" fill="#6b3a1b" /></>,
  tea: <><path d="M10 8h12l-1.500 6 1.500 5a6 6 0 0 1-12 0l1.500-5z" fill="#e5673f" /><path d="M10 8h12l-.7 3H10.700z" fill="#ffe2d2" /><path d="M7 27h18" stroke="#a9add8" strokeWidth="2.500" strokeLinecap="round" /></>,
  cake: <><path d="M5 17l18-7 4 7v8H5z" fill="#ffd9a8" /><path d="M5 17h22v3H5z" fill="#ff7f98" /><path d="M5 17l18-7 4 7z" fill="#fff3e2" /><circle cx="21" cy="9" r="2.500" fill="#e0355b" /></>,
  cookie: <><circle cx="16" cy="16" r="10" fill="#d9954f" /><g fill="#5c2f12"><circle cx="12" cy="13" r="1.800" /><circle cx="19" cy="12" r="1.600" /><circle cx="17" cy="19" r="2" /><circle cx="11" cy="19" r="1.300" /></g></>,
  money: <><rect x="4" y="9" width="24" height="14" rx="3" fill="#35c98a" /><circle cx="16" cy="16" r="4" fill="#d6f5e6" /></>,
  person: <><circle cx="16" cy="11" r="5" fill="#ffd0a6" /><path d="M6 27a10 9 0 0 1 20 0z" fill="#7450e0" /></>,
  text: <><rect x="4" y="7" width="24" height="18" rx="4" fill="#8fe3a8" /><path d="M9 13h14M9 18h9" stroke="#0c4a2c" strokeWidth="2.500" strokeLinecap="round" /></>,
  count: <><rect x="4" y="7" width="24" height="18" rx="4" fill="#7fb0ff" /><path d="M11 12v8M16 12v8M21 12v8" stroke="#0d2a63" strokeWidth="2.500" strokeLinecap="round" /></>,
  bill: <><path d="M8 4h16v23l-2.700-2-2.600 2-2.700-2-2.700 2-2.600-2L8 27z" fill="#fff8e6" /><path d="M12 10h8M12 14h8M12 18h5" stroke="#5a5e88" strokeWidth="2" strokeLinecap="round" /></>,
};

export const Icon = ({ name, className = 'size-6' }: { name: keyof typeof UI; className?: string }) => (
  <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden="true">{UI[name]}</svg>
);
export const Thing = ({ name, className = 'size-8' }: { name: SceneIcon; className?: string }) => (
  <svg viewBox="0 0 32 32" className={`shrink-0 ${className}`} aria-hidden="true">{THINGS[name]}</svg>
);
