import type { ReactNode } from 'react';
import { LESSONS } from '../lessons/index.ts';
import { SITE } from '../config.ts';
import { YARD_ITEMS, YardBase } from './Yard.tsx';

/** هر وسیله جایزه‌ی یک درس است (reward.item در فایل درس). ترتیب = ترتیب کشیدن. */
const ITEMS: Record<string, ReactNode> = {
  scooter: <g><path d="M34 131h14l8 14H34z" fill="#7450e0" /><path d="M56 145l7-26h7" fill="none" stroke="#b8a1ff" strokeWidth="4" strokeLinecap="round" /><rect x="22" y="112" width="20" height="17" rx="3" fill="#ffa24a" /><path d="M36 130h16" stroke="#1c1e42" strokeWidth="4" strokeLinecap="round" /><g fill="#1c1e42" stroke="#a9add8" strokeWidth="3"><circle cx="36" cy="147" r="7" /><circle cx="66" cy="147" r="7" /></g></g>,
  sign: <g><rect x="133" y="38" width="134" height="46" rx="16" fill="#1c1e42" /><rect x="138" y="43" width="124" height="36" rx="12" fill="none" stroke="#ff7fb0" strokeWidth="2.500" /><text x="200" y="70" textAnchor="middle" fontSize="25" fontWeight="800" fill="#ffb770" style={{ filter: 'drop-shadow(0 0 5px rgb(255 162 74 / .75))' }}>{SITE.name}</text></g>,
  board: <g><rect x="292" y="44" width="88" height="84" rx="8" fill="#8f5c38" /><rect x="298" y="50" width="76" height="72" rx="4" fill="#21433d" /><g stroke="#d6f5e6" strokeWidth="3" strokeLinecap="round"><path d="M322 62h28" stroke="#ffd25e" /><path d="M338 78h26M306 78h14M338 92h26M306 92h14M338 106h26M306 106h14" /></g></g>,
  shelf: <g><rect x="142" y="132" width="116" height="7" rx="3.500" fill="var(--wood)" /><g><rect x="150" y="108" width="20" height="24" rx="5" fill="#7fb0ff" /><rect x="152" y="103" width="16" height="6" rx="3" fill="#2f6fe8" /><rect x="178" y="112" width="18" height="20" rx="5" fill="#8fe3a8" /><rect x="180" y="107" width="14" height="6" rx="3" fill="#0f7a50" /><rect x="204" y="106" width="20" height="26" rx="5" fill="#ffb86b" /><rect x="206" y="101" width="16" height="6" rx="3" fill="#d9771d" /><rect x="232" y="114" width="16" height="18" rx="5" fill="#ff9db3" /></g></g>,
  clock: <g><circle cx="118" cy="104" r="13" fill="#fffdf6" stroke="#e5673f" strokeWidth="4" /><path d="M118 97v7l5 3" fill="none" stroke="#1c1e42" strokeWidth="2.500" strokeLinecap="round" /></g>,
  hooks: <g><rect x="296" y="136" width="66" height="6" rx="3" fill="#8f5c38" /><path d="M308 142v5a4 4 0 0 0 8 0M329 142v5a4 4 0 0 0 8 0M350 142v5a4 4 0 0 0 8 0" fill="none" stroke="#ffd25e" strokeWidth="2.500" strokeLinecap="round" /></g>,
  garland: <g><path d="M0 14q50 26 100 4t100 4 100-4 100-4" fill="none" stroke="#5a5e88" strokeWidth="2" /><g>{[[22, 23], [58, 26], [95, 20], [132, 17], [170, 22], [208, 23], [246, 25], [284, 21], [322, 13], [360, 13], [388, 13]].map(([x, y], i) => <circle key={x} cx={x} cy={y + 5} r="5" fill={['#ff7f98', '#ffd25e', '#7fb0ff', '#8fe3a8'][i % 4]} />)}</g></g>,
  lamps: <g>{[112, 288].map((x) => <g key={x} className="a-sway"><path d={`M${x} 0v26`} stroke="#5a5e88" strokeWidth="2.500" /><path d={`M${x - 15} 42a15 16 0 0 1 30 0z`} fill="#ffa24a" /><circle cx={x} cy="44" r="5" fill="#fff0c2" /><path d={`M${x - 14} 44l-24 74h76l-24-74z`} fill="#ffd98a" opacity="calc(.1 + var(--glow) * .1)" /></g>)}</g>,
  plant: <g><path d="M372 172c-16-6-16-24-12-34 10 6 14 16 14 26 0-14 4-26 14-32 6 14 2 32-10 40z" fill="#35a873" /><path d="M362 172h24l-4 22h-16z" fill="#e5673f" /></g>,
  pastry: <g><path d="M24 196v-24a18 14 0 0 1 18-14h44a18 14 0 0 1 18 14v24z" fill="#bfe0ff" opacity=".45" /><path d="M24 196v-24a18 14 0 0 1 18-14h44a18 14 0 0 1 18 14v24" fill="none" stroke="#a9add8" strokeWidth="2.500" /><path d="M34 194l20-8 4 8zM34 194" fill="#fff3e2" stroke="#ff7f98" strokeWidth="2" /><circle cx="74" cy="187" r="7.500" fill="#d9954f" /><circle cx="90" cy="188" r="6" fill="#ff9db3" /><path d="M20 196h88" stroke="#8f5c38" strokeWidth="5" strokeLinecap="round" /></g>,
  dripper: <g><path d="M155 170h22l-7 11h-8z" fill="#fffdf6" stroke="#d9771d" strokeWidth="1.500" /><path d="M157 183h18v7a4 4 0 0 1-4 4h-10a4 4 0 0 1-4-4z" fill="#6b3a1b" stroke="#bfe0ff" strokeWidth="1.500" /></g>,
  radio: <g><path d="M70 143l14-14" stroke="#a9add8" strokeWidth="2" strokeLinecap="round" /><rect x="42" y="141" width="42" height="17" rx="5" fill="#e0355b" /><circle cx="53" cy="149.500" r="5" fill="#ffd9a8" /><path d="M64 147h14M64 152h9" stroke="#ffd9a8" strokeWidth="2" strokeLinecap="round" /></g>,
  bell: <g><path d="M126 192a13 13 0 0 1 26 0z" fill="#ffd25e" /><circle cx="139" cy="177" r="3" fill="#d9771d" /><path d="M123 194h32" stroke="#8f5c38" strokeWidth="5" strokeLinecap="round" /></g>,
  tablet: <g><path d="M250 196l5-34h32l5 34z" fill="#1c1e42" /><path d="M258 190l3.500-23h19l3.500 23z" fill="#9b7bff" /><path d="M268 173l-4 5 4 5M275 173l4 5-4 5" fill="none" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" /></g>,
  register: <g><path d="M304 170h44l6 26h-56z" fill="#4c78d8" /><rect x="311" y="154" width="30" height="16" rx="4" fill="#1c1e42" /><path d="M317 162h18" stroke="#5fe0a5" strokeWidth="3" strokeLinecap="round" /><g fill="#dfe8ff"><circle cx="314" cy="179" r="2.500" /><circle cx="323" cy="179" r="2.500" /><circle cx="332" cy="179" r="2.500" /><circle cx="341" cy="179" r="2.500" /></g><path d="M302 189h48" stroke="#2a4b96" strokeWidth="3" /></g>,
};

type Props = { has: (item: string) => boolean; next?: string; yard?: boolean; className?: string };
/** کدام وسیله‌ها جمع شده‌اند؟ */
export const owns = (done: (id: string) => boolean) => (item: string) => Object.values(LESSONS).some((l) => l.reward?.item === item && done(l.id));
export const inYard = (item?: string) => !!item && item in YARD_ITEMS;

/** کافه‌ی کاربر: با هر درس یک وسیله اضافه می‌شود و وسیله‌ی بعدی نقطه‌چین دیده می‌شود. */
export function Cafe({ has, next, yard, className = '' }: Props) {
  const items = yard ? YARD_ITEMS : ITEMS;
  const names = Object.fromEntries(Object.values(LESSONS).flatMap((l) => (l.reward ? [[l.reward.item, l.reward.name]] : [])));
  const owned = Object.keys(items).filter(has);
  const placed = Object.entries(items).map(([item, drawing]) => (has(item)
    ? <g key={item} className={item === 'lamps' ? '' : 'a-pop'} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>{drawing}</g>
    : item === next && <g key={item} className="cafe-ghost">{drawing}</g>));
  const label = owned.length ? `کافه‌ی تو: ${owned.map((i) => names[i]).join('، ')}` : 'کافه‌ی تو، هنوز خالی';
  if (yard) return <svg viewBox="0 0 400 262" className={className} role="img" aria-label={label}><YardBase />{placed}</svg>;
  return (
    <svg viewBox="0 0 400 262" className={className} role="img" aria-label={label}>
      <rect width="400" height="262" fill="var(--wall)" />
      <path d="M0 150h400v60H0z" fill="var(--wall-2)" />
      <g stroke="var(--wall)" strokeWidth="2">{Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${16 + i * 32} 152v50`} />)}</g>
      <rect y="232" width="400" height="30" fill="var(--floor)" />
      {/* پنجره */}
      <rect x="12" y="50" width="90" height="106" rx="10" fill="var(--wood)" />
      <rect x="18" y="56" width="78" height="94" rx="6" fill="var(--sky)" />
      <circle cx="78" cy="74" r="8" fill="#fff3c9" />
      <path d="M18 128l14-16 14 12 16-22 18 20 16-10v38H18z" fill="var(--floor)" opacity=".75" />
      {!has('scooter') && next !== 'scooter' && <path d="M57 56v94M18 103h78" stroke="var(--wood)" strokeWidth="4" />}
      {placed}
      {/* فنجون پشت پیشخوان */}
      <g transform="translate(178 140) scale(.62)">
        <g className="a-steam" fill="none" stroke="var(--muted)" strokeWidth="4" strokeLinecap="round"><path d="M36 24c-5-6 5-8 0-15" /><path d="M52 24c-5-6 5-8 0-15" /></g>
        <path d="M72 44h6a11 11 0 0 1 0 22h-9" fill="none" stroke="#e88a30" strokeWidth="7" />
        <path d="M14 34h60v26a27 27 0 0 1-27 27h-6a27 27 0 0 1-27-27z" fill="#ffa24a" />
        <ellipse cx="44" cy="34" rx="30" ry="6.500" fill="#ffc98f" /><ellipse cx="44" cy="34.500" rx="25" ry="4.300" fill="#6b3a1b" />
        <g fill="#2b1500" className="a-blink"><circle cx="34" cy="50" r="4" /><circle cx="54" cy="50" r="4" /></g>
        <path d="M37 60q7 7 14 0" fill="none" stroke="#2b1500" strokeWidth="3.200" strokeLinecap="round" />
      </g>
      {/* پیشخوان */}
      <rect y="194" width="400" height="10" fill="var(--wood)" />
      <rect x="8" y="204" width="384" height="40" fill="var(--wood-2)" />
      <g stroke="var(--wood)" strokeWidth="2" opacity=".5">{[72, 136, 200, 264, 328].map((x) => <path key={x} d={`M${x} 210v28`} />)}</g>
    </svg>
  );
}
