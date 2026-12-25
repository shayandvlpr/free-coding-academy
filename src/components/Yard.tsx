import type { ReactNode } from 'react';

/** وسیله‌های حیاط: جایزه‌ی درس‌های فصل ۲ تا ۵ مبانی. ترتیب = ترتیب کشیدن. */
export const YARD_ITEMS: Record<string, ReactNode> = {
  streetlamp: <g><path d="M34 98l-22 114h52L42 98z" fill="#ffd98a" opacity="calc(.12 + var(--glow) * .12)" /><path d="M38 212V96" stroke="#3b3f73" strokeWidth="6" strokeLinecap="round" /><path d="M26 212h24" stroke="#3b3f73" strokeWidth="7" strokeLinecap="round" /><path d="M28 72h20l5 24H23z" fill="#fff0c2" stroke="#3b3f73" strokeWidth="3.500" strokeLinejoin="round" /><path d="M25 72l13-11 13 11z" fill="#3b3f73" /></g>,
  door: <g><rect x="180" y="120" width="42" height="82" rx="5" fill="#ffe6a8" /><path d="M180 120l-17 7v82l17-7z" fill="#e5673f" /><circle cx="168" cy="166" r="2.500" fill="#ffd25e" /><rect x="188" y="131" width="26" height="15" rx="4" fill="#35c98a" /><path d="M194 138.500l4 4 8-8" fill="none" stroke="#fff" strokeWidth="2.800" strokeLinecap="round" strokeLinejoin="round" /></g>,
  awning: <g>{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M${120 + i * 20} 86h20l${(i - 3) * 0.8} 20a10 8 0 0 1-20 0z`} fill={i % 2 ? '#fffdf6' : '#e0355b'} />)}<path d="M116 86h168" stroke="#8c1a36" strokeWidth="5" strokeLinecap="round" /></g>,
  cat: <g><path d="M160 58c16 2 14-18 6-16" fill="none" stroke="#e88a30" strokeWidth="5" strokeLinecap="round" /><path d="M132 60c0-17 8-21 16-21s14 8 14 21z" fill="#ffa24a" /><path d="M127 40l-1-13 7 5h8l7-5-1 13a10 9 0 0 1-20 0z" fill="#ffa24a" /><g fill="#2b1500" className="a-blink"><circle cx="133" cy="38" r="1.800" /><circle cx="141" cy="38" r="1.800" /></g><path d="M135 42l2 1.500 2-1.500" fill="none" stroke="#2b1500" strokeWidth="1.500" strokeLinecap="round" /></g>,
  flags: <g><path d="M0 22q60 26 118 30M282 52q60-4 118-30" fill="none" stroke="#7d82b5" strokeWidth="2" />{[[14, 27], [40, 36], [66, 43], [92, 48], [296, 50], [322, 46], [348, 40], [374, 31]].map(([x, y], i) => <path key={x} d={`M${x - 8} ${y}l17 2-10 16z`} fill={['#ff7f98', '#ffd25e', '#7fb0ff', '#8fe3a8'][i % 4]} />)}</g>,
  tray: <g><path d="M232 156h42" stroke="#a9add8" strokeWidth="4" strokeLinecap="round" /><path d="M236 154v-9l14-6 3 15z" fill="#fff3e2" stroke="#ff7f98" strokeWidth="1.800" strokeLinejoin="round" /><circle cx="263" cy="148" r="6" fill="#d9954f" /><g fill="#6b3a1b"><circle cx="261" cy="146" r="1.200" /><circle cx="265" cy="150" r="1.200" /></g></g>,
  flowers: <g><rect x="228" y="190" width="56" height="13" rx="4" fill="#a96d3d" />{[236, 249, 262, 275].map((x, i) => <g key={x}><path d={`M${x} 190v-9`} stroke="#35a873" strokeWidth="3" /><circle cx={x} cy="178" r="5.500" fill={['#ff7f98', '#ffd25e', '#b8a1ff', '#ff9db3'][i]} /><circle cx={x} cy="178" r="2" fill="#fffdf6" /></g>)}</g>,
  fountain: <g><path d="M98 214v-20" stroke="#a9add8" strokeWidth="5" /><g className="a-steam" fill="none" stroke="#7fb0ff" strokeWidth="3" strokeLinecap="round"><path d="M98 192c-4-14-16-12-18 4" /><path d="M98 192c4-14 16-12 18 4" /></g><ellipse cx="98" cy="216" rx="40" ry="11" fill="#cfd6f5" /><ellipse cx="98" cy="215" rx="33" ry="7.500" fill="#5b9bf5" /><path d="M58 217v9a40 11 0 0 0 80 0v-9a40 11 0 0 1-80 0z" fill="#a9b2dd" /></g>,
  umbrella: <g><path d="M338 210V122" stroke="#8f5c38" strokeWidth="4.500" /><path d="M288 146a50 34 0 0 1 100 0z" fill="#2f6fe8" /><path d="M318 146c0-20 8-31 20-34 12 3 20 14 20 34z" fill="#fffdf6" /><circle cx="338" cy="110" r="3.500" fill="#ffd25e" /></g>,
  table: <g><path d="M338 204v30M322 236h32" stroke="#8f5c38" strokeWidth="5" strokeLinecap="round" /><ellipse cx="338" cy="203" rx="32" ry="7" fill="#c98a55" /></g>,
  chairs: <g fill="none" stroke="#e0355b" strokeWidth="4.500" strokeLinecap="round" strokeLinejoin="round"><path d="M292 184v30h17v22M292 214v22" /><path d="M384 184v30h-17v22M384 214v22" /></g>,
  pitcher: <g><path d="M326 180h15l-2 21h-11z" fill="#ffb86b" stroke="#fffdf6" strokeWidth="2" /><path d="M341 184h5v11h-6" fill="none" stroke="#fffdf6" strokeWidth="2.500" /><path d="M350 191h9l-1.500 10h-6z" fill="#ffb86b" stroke="#fffdf6" strokeWidth="1.800" /></g>,
  bicycle: <g fill="none" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round"><g stroke="#1c1e42"><circle cx="180" cy="238" r="13" /><circle cx="226" cy="238" r="13" /></g><path d="M180 238l12-21h24l10 21M192 217l10 21h-22M202 238l14-21-2-8h7M187 212h9" stroke="#0fa396" /><path d="M214 206h16v10h-14z" fill="#c98a55" stroke="#8f5c38" strokeWidth="2" /></g>,
};

/** آسمان، زمین و ساختمان کافه که همیشه هستند */
export const YardBase = () => (
  <>
    <rect width="400" height="262" fill="var(--sky)" />
    <circle cx="352" cy="66" r="13" fill="#fff3c9" />
    <path d="M0 176l50-36 46 30 60-44 74 46 60-38 60 34 50-22v80H0z" fill="var(--floor)" opacity=".5" />
    <path d="M0 196h400v66H0z" fill="var(--wall-2)" />
    <path d="M150 202h104l46 60H104z" fill="var(--wall)" />
    <rect x="122" y="60" width="156" height="142" rx="8" fill="var(--wood-2)" />
    <path d="M114 62h172" stroke="var(--wood)" strokeWidth="9" strokeLinecap="round" />
    <rect x="132" y="116" width="28" height="42" rx="5" fill="#ffe6a8" stroke="var(--wood)" strokeWidth="4" />
    <rect x="234" y="116" width="38" height="38" rx="5" fill="#ffe6a8" stroke="var(--wood)" strokeWidth="4" />
    <path d="M253 118v34M146 118v38" stroke="var(--wood)" strokeWidth="3" />
    <rect x="180" y="120" width="42" height="82" rx="5" fill="var(--wood)" />
    <circle cx="214" cy="164" r="3" fill="#ffd25e" />
  </>
);
