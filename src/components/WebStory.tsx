import type { ReactNode } from 'react';
import type { PlaceIcon, Show } from '../lessons/schema.ts';
import { Robot, Scene } from './AiStory.tsx';
import { Icon } from './Icon.tsx';

type Of<K extends Show['kind']> = Extract<Show, { kind: K }>;

const [O, N, B, G, R, P, W, WOOD] = ['#ffa24a', '#1c1e42', '#7fb0ff', '#35c98a', '#ff7f98', '#9a7bf0', '#f4f6ff', '#c98b57'];
const pen = (color: string, width = 3) => ({ fill: 'none', stroke: color, strokeWidth: width, strokeLinecap: 'round', strokeLinejoin: 'round' }) as const;

/** جاها و ابزارها، ۴۸ در ۴۸ */
const PLACES: Record<Exclude<PlaceIcon, 'robot'>, ReactNode> = {
  phone: <><rect x="13" y="4" width="22" height="40" rx="6" fill={N} stroke="#7d82b5" strokeWidth="2" /><rect x="17" y="10" width="14" height="25" rx="2" fill={B} /><circle cx="24" cy="39.500" r="1.800" fill={W} /></>,
  laptop: <><rect x="9" y="9" width="30" height="22" rx="4" fill={N} stroke="#7d82b5" strokeWidth="2" /><rect x="13" y="13" width="22" height="14" rx="1.500" fill={B} /><path d="M4 35h40l-3 5H7z" fill="#a9add8" /></>,
  sign: <><path d="M12 4v8M36 4v8" {...pen('#7d82b5')} /><rect x="4" y="11" width="40" height="24" rx="6" fill={O} /><path d="M11 20h26M16 27h16" {...pen('#2b1500')} /></>,
  shop: <><path d="M8 20h32v23H8z" fill="#ffe0bb" /><path d="M6 8h36l3 11a6 6 0 0 1-10.500 2 6 6 0 0 1-10.500 0 6 6 0 0 1-10.500 0A6 6 0 0 1 3 19z" fill={R} /><path d="M17 8l-3 13M31 8l3 13" {...pen(W, 2.500)} /><rect x="20" y="28" width="9" height="15" rx="2" fill={WOOD} /></>,
  kitchen: <><rect x="6" y="18" width="36" height="25" rx="5" fill="#a9add8" /><rect x="12" y="26" width="24" height="12" rx="3" fill={N} /><path d="M18 34q3-7 6 0 3-7 6 0" {...pen(O, 2.500)} /><path d="M13 13h18v5H13zM31 14h8" {...pen('#7d82b5', 3)} fill="#7d82b5" /></>,
  book: <><rect x="8" y="5" width="32" height="38" rx="5" fill={P} /><rect x="14" y="10" width="21" height="28" rx="2" fill={W} /><path d="M18 17h13M18 24h13M18 31h8" {...pen('#7d82b5', 2.500)} /></>,
  waiter: <><circle cx="19" cy="13" r="8" fill="#ffd0a6" /><path d="M11 12a8 8 0 0 1 16 0q-8-5-16 0z" fill="#5c2f12" /><path d="M6 43c0-13 5-19 13-19s13 6 13 19z" fill={N} /><path d="M15 25l4 5 4-5" {...pen(W)} /><path d="M30 31l8-6" {...pen('#ffd0a6', 4)} /><path d="M31 21h15" {...pen('#a9add8', 3.500)} /><path d="M33 19a5.500 5.500 0 0 1 11 0z" fill={O} /></>,
  cloud: <path d="M14 38a10 10 0 0 1-1-20 13 13 0 0 1 24-1 10.500 10.500 0 0 1-1 21z" fill={B} />,
  app: <><rect x="4" y="8" width="40" height="32" rx="6" fill={W} stroke="#a9add8" strokeWidth="2" /><path d="M4 17V14a6 6 0 0 1 6-6h28a6 6 0 0 1 6 6v3z" fill={G} /><rect x="10" y="22" width="12" height="12" rx="3" fill={O} /><path d="M27 25h11M27 32h7" {...pen('#7d82b5')} /></>,
  lock: <><path d="M15 22v-6a9 9 0 0 1 18 0v6" {...pen('#a9add8', 5)} /><rect x="9" y="21" width="30" height="22" rx="6" fill={O} /><path d="M24 29v6" {...pen('#2b1500', 4)} /></>,
  bank: <><path d="M4 18L24 6l20 12z" fill={G} /><path d="M11 22v13M20 22v13M28 22v13M37 22v13" {...pen('#a9add8', 4)} /><path d="M5 41h38" {...pen(G, 5)} /></>,
  folder: <><path d="M4 14a5 5 0 0 1 5-5h10l5 6h15a5 5 0 0 1 5 5v16a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" fill="#ffd25e" /><path d="M4 22h40" {...pen('#e0a92e', 2.500)} /></>,
  map: <><path d="M5 11l13-5 12 5 13-5v31l-13 5-12-5-13 5z" fill="#d6f5e6" /><path d="M18 6v31M30 11v31" {...pen(G, 2)} /><path d="M24 31c-6-7-8-10-8-13a8 8 0 0 1 16 0c0 3-2 6-8 13z" fill={R} /><circle cx="24" cy="18" r="3" fill={W} /></>,
};
export const Place = ({ name, className = 'size-12' }: { name: PlaceIcon; className?: string }) => (
  name === 'robot' ? <Robot className={className} /> : <svg viewBox="0 0 48 48" className={`shrink-0 ${className}`} aria-hidden="true">{PLACES[name]}</svg>
);

/** پاکت از جایی به جای دیگر می‌رود. صفحه راست‌به‌چپ است، پس مسیر از راست شروع می‌شود. */
export function Route({ stops, at, carry, mark, off = [] }: Of<'route'>) {
  const width = 100 / stops.length;
  return (
    <Scene className="!px-2">
      <div className="relative w-full max-w-md">
        <div className="relative h-20">
          {/* پاکت لب‌به‌لب صفحه بیرون نمی‌زند، برای همین دم کوچکش جدا جای درست را نشان می‌دهد */}
          <div className="absolute inset-x-0 bottom-1 flex justify-start transition-[padding] duration-700 ease-in-out" style={{ paddingInlineStart: `calc(${(at + 0.5) * width}% - 7px)` }}>
            <span className={`size-3.5 rotate-45 rounded-[3px] ${mark === 'bad' ? 'bg-[#ff7f98]' : mark === 'ok' ? 'bg-[#35c98a]' : 'bg-crema'}`} />
          </div>
          <div className="absolute inset-x-0 bottom-2.5 flex transition-transform duration-700 ease-in-out" style={{ justifyContent: at === 0 ? 'flex-start' : at === stops.length - 1 ? 'flex-end' : 'center', transform: at === 0 || at === stops.length - 1 ? 'none' : `translateX(${((stops.length - 1) / 2 - at) * width}%)` }}>
            <span key={`${carry}${mark}`} className={`a-pop max-w-[62%] rounded-2xl px-3.5 py-2 text-center text-[15px] font-extrabold leading-snug ${mark === 'bad' ? 'bg-[#ff7f98] text-[#3b0412]' : mark === 'ok' ? 'bg-[#35c98a] text-[#04291a]' : 'bg-crema text-[#2b1500]'}`}>{carry ?? '…'}</span>
          </div>
        </div>
        <div className="relative flex">
          <span className="absolute top-9 h-0 border-t-4 border-dotted border-line" style={{ insetInline: `${width / 2}%` }} />
          {stops.map((stop, i) => (
            <div key={stop.label} className={`relative flex min-w-0 flex-col items-center gap-2 px-0.5 transition-opacity duration-500 ${off.includes(i) ? 'opacity-35 grayscale' : ''}`} style={{ width: `${width}%` }}>
              <span className={`grid size-18 place-items-center rounded-[22px] bg-raised transition-shadow duration-500 ${i === at ? 'shadow-[0_0_0_3px_#ffa24a]' : ''}`}><Place name={stop.icon} /></span>
              <span className="min-h-10 text-balance text-center text-sm font-bold leading-snug">{stop.label}</span>
            </div>
          ))}
        </div>
      </div>
    </Scene>
  );
}

/** یک عکس فوری از پروژه: هر نسخه یک تکه بیشتر دارد. */
function Photo({ label, size, bad, on, draft }: { label: string; size: number; bad?: boolean; on?: boolean; draft?: boolean }) {
  return (
    <figure className={`w-24 shrink rounded-xl p-1.5 pb-2 transition-shadow duration-300 ${draft ? 'border-2 border-dashed border-muted' : 'a-pop bg-[#fffaf0] text-[#2b1500] shadow-md'} ${on ? '!shadow-[0_0_0_3px_#ffa24a]' : ''}`}>
      <svg viewBox="0 0 80 56" className="block w-full rounded-lg" aria-hidden="true">
        <rect width="80" height="56" fill={bad ? '#ffd9e0' : '#dfe5ff'} />
        {bad ? <><path d="M14 14l20 8M44 40l22-10M20 42l10-6" {...pen(R, 7)} /><path d="M34 6l8 16-8 10 9 20" {...pen('#3b0412', 2)} /></>
          : <><rect x="8" y="7" width="64" height="9" rx="4" fill={O} />{size > 0 && <rect x="8" y="21" width="30" height="27" rx="5" fill={B} />}{size > 1 && <rect x="43" y="21" width="29" height="11" rx="4" fill={G} />}{size > 2 && <rect x="43" y="37" width="29" height="11" rx="4" fill={P} />}</>}
      </svg>
      <figcaption className="mt-1.5 text-balance text-center text-[13px] font-extrabold leading-tight">{label}</figcaption>
    </figure>
  );
}

export function Album({ shots, at, bad, draft, side, cloud }: Of<'album'>) {
  const row = (small?: boolean) => shots.map((label, i) => <Photo key={label} label={label} size={i + 1} bad={bad === i} on={!small && at === i} />);
  return (
    <Scene className="flex-col">
      {cloud && <div className="a-drop flex items-center gap-2 rounded-3xl bg-[#7fb0ff]/25 px-3 py-2"><Place name="cloud" className="size-9" /><span className="flex gap-1.5">{shots.map((s) => <i key={s} className="h-7 w-9 rounded-md border-2 border-[#fffaf0] bg-[#dfe5ff]" />)}</span><b className="text-sm">روی اینترنت</b></div>}
      {side && <div className="flex items-center gap-2 self-center"><span className="text-sm font-bold text-muted">شاخه‌ی آزمایشی</span><Photo label={side} size={3} on={at === -1} /></div>}
      <div className="flex w-full items-start justify-center gap-2.5">{row()}{draft && <Photo key={draft} label={draft} size={shots.length + 1} draft />}</div>
    </Scene>
  );
}

/** قبل از MCP هر ابزار سیم خودش را داشت (odd)؛ بعد از آن همه یک شکل دارند. */
export function Plug({ tools, odd, ask }: Of<'plug'>) {
  const color = { on: G, busy: O, no: R };
  return (
    <Scene className="flex-col">
      <p className={`min-h-11 max-w-sm rounded-2xl px-4 py-2 text-center font-bold leading-snug ${ask ? 'a-pop bg-raised' : 'invisible'}`} key={ask}>{ask ?? '…'}</p>
      <div className="flex w-full max-w-sm items-center">
        <Robot mark={tools.some((t) => t.state === 'no') ? undefined : tools.every((t) => t.state) ? 'ok' : undefined} className="size-24" />
        <svg viewBox="0 0 70 168" className="h-42 min-w-0 flex-1" preserveAspectRatio="none" aria-hidden="true">
          {tools.map((t, i) => {
            const y = 84 + (i - (tools.length - 1) / 2) * 60;
            return <path key={t.label} d={`M70 84C40 84 40 ${y} ${t.state ? 0 : 26} ${y}`} fill="none" stroke={t.state ? color[t.state] : 'var(--line)'} strokeWidth="5" strokeDasharray={t.state === 'busy' ? '8 7' : undefined} vectorEffect="non-scaling-stroke" style={{ transition: 'stroke .4s' }} />;
          })}
        </svg>
        <ul className="grid list-none gap-3">
          {tools.map((t, i) => (
            <li key={t.label} className="flex h-12 items-center gap-2">
              <span className={`grid size-7 shrink-0 place-items-center border-3 transition-colors ${odd ? ['rounded-full', 'rounded-none', 'rotate-45 rounded-md'][i] : 'rounded-lg'}`} style={{ borderColor: t.state ? color[t.state] : 'var(--muted)' }}>
                {t.state === 'on' && <Icon name="check" className="a-pop size-4" />}{t.state === 'no' && <Icon name="close" className="a-pop size-4" />}
              </span>
              <span className="grid size-12 place-items-center rounded-2xl bg-raised"><Place name={t.icon} className="size-8" /></span>
              <span className="w-20 text-sm font-bold leading-snug">{t.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </Scene>
  );
}
