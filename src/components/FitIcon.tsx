import type { ReactNode } from 'react';

const [O, N, B, G, R, P, Y, W] = ['#ffa24a', '#2a2d5c', '#7fb0ff', '#35c98a', '#ff7f98', '#9a7bf0', '#ffd25e', '#f4f6ff'];
const pen = (color: string, width = 3) => ({ fill: 'none', stroke: color, strokeWidth: width, strokeLinecap: 'round', strokeLinejoin: 'round' }) as const;
const face = <><circle cx="24" cy="24" r="17" fill={Y} /><g fill={N}><circle cx="18" cy="21" r="2.500" /><circle cx="30" cy="21" r="2.500" /></g></>;
const head = (x: number, y: number, body: string, r = 6) => <><path d={`M${x - r - 4} ${y + 20}a${r + 4} ${r + 5} 0 0 1 ${2 * r + 8} 0z`} fill={body} /><circle cx={x} cy={y} r={r} fill="#ffd0a6" /></>;

/** تصویر گزینه‌های تست، ۴۸ در ۴۸ */
const ICONS: Record<string, ReactNode> = {
  brush: <><path d="M30 6l11 11-16 14-9-9z" fill={O} /><path d="M16 22l9 9c-2 9-9 11-18 10 4-4 1-14 9-19z" fill={R} /></>,
  gears: <><circle cx="19" cy="20" r="9" {...pen(B, 6)} strokeLinecap="butt" strokeDasharray="5 4.425" /><circle cx="19" cy="20" r="8" fill={B} /><circle cx="19" cy="20" r="3" fill={N} /><circle cx="34" cy="34" r="6" {...pen(O, 5)} strokeLinecap="butt" strokeDasharray="3.600 2.680" /><circle cx="34" cy="34" r="5.500" fill={O} /><circle cx="34" cy="34" r="2" fill={N} /></>,
  chart: <><path d="M6 41h36" {...pen(N)} className="dark:stroke-[#a9add8]" /><rect x="9" y="26" width="8" height="13" rx="2.500" fill={B} /><rect x="20" y="18" width="8" height="21" rx="2.500" fill={O} /><rect x="31" y="8" width="8" height="31" rx="2.500" fill={G} /></>,
  talk: <><path d="M6 8h24a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H17l-8 7v-7H6a4 4 0 0 1-3-4V12a4 4 0 0 1 3-4z" fill={P} /><path d="M10 15h16M10 20h10" {...pen(W)} /><path d="M38 20h3a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4v6l-7-6H24a4 4 0 0 1-4-4v-3h12a6 6 0 0 0 6-6z" fill={O} /></>,
  rocket: <><path d="M24 4c9 6 11 16 9 27H15C13 20 15 10 24 4z" fill={W} stroke="#a9add8" strokeWidth="2" /><circle cx="24" cy="18" r="4.500" fill={B} /><path d="M15 22l-7 10 8 1zM33 22l7 10-8 1z" fill={R} /><path d="M19 33h10l-5 12z" fill={O} /></>,
  palette: <><path d="M24 6a18 18 0 1 0 0 36c4 0 4-3 3-6-1-4 2-6 6-6h4c4 0 5-3 5-6C42 14 34 6 24 6z" fill="#e6b98a" /><circle cx="15" cy="20" r="3.500" fill={R} /><circle cx="24" cy="14" r="3.500" fill={B} /><circle cx="33" cy="19" r="3.500" fill={G} /><circle cx="15" cy="30" r="3.500" fill={P} /></>,
  search: <><circle cx="20" cy="20" r="12" fill={B} opacity=".35" /><circle cx="20" cy="20" r="12" {...pen(B, 4)} /><path d="M29.500 29.500L41 41" {...pen(O, 6)} /></>,
  person: <g transform="translate(24 16) scale(1.500) translate(-24 -16)">{head(24, 14, P)}</g>,
  pipe: <><path d="M5 14h14a8 8 0 0 1 8 8v4a8 8 0 0 0 8 8h8" {...pen(B, 9)} strokeLinecap="butt" /><path d="M5 7v14M43 27v14" {...pen(O, 5)} /></>,
  count: <><rect x="9" y="5" width="30" height="38" rx="6" fill={N} /><rect x="14" y="10" width="20" height="8" rx="2.500" fill={G} /><g fill={W}><circle cx="17" cy="25" r="2.500" /><circle cx="24" cy="25" r="2.500" /><circle cx="31" cy="25" r="2.500" /><circle cx="17" cy="34" r="2.500" /><circle cx="24" cy="34" r="2.500" /></g><circle cx="31" cy="34" r="2.500" fill={O} /></>,
  table: <><path d="M5 22h38v5H5z" fill="#c98b57" /><path d="M11 27l-3 16M37 27l3 16" {...pen('#a96d3d', 4)} /><path d="M16 11h13v4a6.500 6.500 0 0 1-13 0z" fill={O} /><path d="M29 12h2a2.500 2.500 0 0 1 0 5h-2" {...pen(O, 2.500)} /></>,
  heart: <path d="M24 41C10 31 5 24 5 17a9.500 9.500 0 0 1 19-3 9.500 9.500 0 0 1 19 3c0 7-5 14-19 24z" fill={R} />,
  eye: <><path d="M3 24c10-16 32-16 42 0-10 16-32 16-42 0z" fill={W} stroke="#a9add8" strokeWidth="2" /><circle cx="24" cy="24" r="8.500" fill={B} /><circle cx="24" cy="24" r="4" fill={N} /></>,
  people: <>{head(12, 18, B)}{head(36, 18, G)}{head(24, 22, O, 7)}</>,
  photo: <><rect x="5" y="7" width="38" height="34" rx="6" fill={W} stroke="#a9add8" strokeWidth="2" /><rect x="10" y="12" width="28" height="24" rx="2" fill={B} /><circle cx="30" cy="19" r="4" fill={Y} /><path d="M10 34l9-11 7 7 4-4 8 8v2H10z" fill={G} /></>,
  tool: <><path d="M31 6a11 11 0 0 0-10 14L6 35l7 7 15-15A11 11 0 0 0 42 15l-7 5-6-6z" fill="#a9add8" /><circle cx="12" cy="36" r="2" fill={N} /></>,
  shield: <><path d="M24 4l16 6v12c0 11-7 18-16 22C15 40 8 33 8 22V10z" fill={G} /><path d="M16 23l6 6 11-12" {...pen(W, 4.500)} /></>,
  play: <><circle cx="24" cy="24" r="19" fill={G} /><path d="M19 15v18l15-9z" fill={W} /></>,
  gift: <><rect x="8" y="20" width="32" height="22" rx="4" fill={P} /><rect x="5" y="14" width="38" height="9" rx="3" fill="#b8a1ff" /><path d="M24 14v28" {...pen(Y, 5)} strokeLinecap="butt" /><path d="M24 14C16 14 12 4 18 4s6 10 6 10 0-10 6-10 2 10-6 10z" {...pen(Y)} /></>,
  sparkle: <><path d="M20 6l4.500 13L38 24l-13.500 5L20 42l-4.500-13L2 24l13.500-5z" fill={Y} /><path d="M37 5l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill={O} /></>,
  trophy: <><path d="M13 6h22v12a11 11 0 0 1-22 0z" fill={Y} /><path d="M13 10H6c0 8 3 11 8 11M35 10h7c0 8-3 11-8 11" {...pen(O)} /><path d="M24 29v7M15 41h18" {...pen(O, 5)} /></>,
  smile: <>{face}<path d="M16 28q8 9 16 0" {...pen(N)} /></>,
  lock: <><path d="M15 22v-6a9 9 0 0 1 18 0v6" {...pen('#a9add8', 5)} /><rect x="9" y="21" width="30" height="22" rx="6" fill={O} /><circle cx="24" cy="31" r="3.500" fill={N} /></>,
  puzzle: <><path d="M6 14h11a5 5 0 1 1 8 0h9v11a5 5 0 1 1 0 8v9H6z" fill={P} /><circle cx="13" cy="33" r="2.500" fill={W} opacity=".6" /></>,
  bulb: <><path d="M24 4a14 14 0 0 0-8 25c2 2 3 3 3 5h10c0-2 1-3 3-5a14 14 0 0 0-8-25z" fill={Y} /><path d="M19 38h10M21 43h6" {...pen('#a9add8', 3.500)} /></>,
};

export const FitIcon = ({ name, className = 'size-12' }: { name: string; className?: string }) => (
  <svg viewBox="0 0 48 48" className={`shrink-0 ${className}`} aria-hidden="true">{ICONS[name]}</svg>
);
