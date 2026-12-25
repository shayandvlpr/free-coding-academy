import { useState } from 'react';
import { play } from '../lib/sound.ts';
import { FitIcon } from './FitIcon.tsx';
import { Icon } from './Icon.tsx';
import { Key } from './Key.tsx';
import { Mascot } from './Mascot.tsx';

const COMMANDS = [['pour', 'قهوه بریز'], ['give', 'بده به مشتری'], ['cup', 'فنجون بذار']] as const;
type Command = (typeof COMMANDS)[number][0];

/**
 * بازی بالای لندینگ: برنامه‌نویسی بدون یک خط کد.
 * کافه هر دستور را همان لحظه اجرا می‌کند، حتی اگر ترتیبش اشتباه باشد؛ درس همین است.
 */
export function FirstOrder() {
  const [done, setDone] = useState<Command[]>([]);
  const [oops, setOops] = useState('');
  const [spill, setSpill] = useState(0); // شمارنده، تا هر بار دوباره بریزد
  const has = (c: Command) => done.includes(c);
  const served = has('give');

  function tell(command: Command) {
    const problem = command === 'pour' && !has('cup') ? 'وای، ریخت روی میز! هنوز فنجون نذاشته بودی.'
      : command === 'give' && !has('cup') ? 'چی رو بدم؟ دستم خالیه!'
        : command === 'give' && !has('pour') ? 'این که خالیه! اول باید قهوه بریزی.' : '';
    setOops(problem);
    if (problem) { play('wrong'); if (command === 'pour') setSpill(spill + 1); return; }
    setSpill(0); setDone([...done, command]);
    play(command === 'give' ? 'finish' : 'right');
  }
  const again = () => { setDone([]); setOops(''); setSpill(0); };

  const says = oops || (served ? 'همین الان یه برنامه نوشتی! دستور درست، به ترتیب درست. برنامه‌نویسی یعنی همین.'
    : done.length ? ['', 'خوبه! حالا چی؟', 'بوی قهوه میاد! فقط یه کار مونده.'][done.length] : 'مشتری قهوه می‌خواد. بگو اول چیکار کنم؟');

  return (
    <section aria-label="یه بازی کوتاه" className="overflow-hidden rounded-[32px] bg-surface shadow-[0_30px_60px_-34px_rgb(15_16_50/.8)]">
      <div className="relative aspect-[4/2.65] overflow-hidden bg-[#23264f]" dir="ltr">
        <svg viewBox="0 0 400 265" className="absolute inset-0 size-full" aria-hidden="true">
          <defs>
            <radialGradient id="lamp" cx=".5" cy="0" r="1"><stop stopColor="#ffd890" stopOpacity=".62" /><stop offset="1" stopColor="#ffd890" stopOpacity="0" /></radialGradient>
            <linearGradient id="night" x2="0" y2="1"><stop stopColor="#343975" /><stop offset="1" stopColor="#23264f" /></linearGradient>
          </defs>
          <path fill="url(#night)" d="M0 0h400v265H0z" />
          <rect x="196" y="38" width="84" height="84" rx="14" fill="#141735" stroke="#4d529a" strokeWidth="5" /><path d="M238 40v80M198 80h80" stroke="#4d529a" strokeWidth="4" /><circle cx="217" cy="60" r="9" fill="#ffe6a8" /><g fill="#fff" opacity=".8"><circle cx="252" cy="96" r="1.500" /><circle cx="228" cy="104" r="1.200" /><circle cx="216" cy="98" r="1.400" /><circle cx="254" cy="102" r="1.500" /></g>
          <path d="M150 0v22" stroke="#141735" strokeWidth="4" /><path d="M126 42a24 22 0 0 1 48 0z" fill="#ffa24a" /><path d="M130 42h40l70 170H60z" fill="url(#lamp)" />
          <path d="M14 62h70" stroke="#a96d3d" strokeWidth="7" strokeLinecap="round" /><path d="M22 38h14v10a7 7 0 0 1-14 0zM44 38h14v10a7 7 0 0 1-14 0z" fill="#7fb0ff" /><rect x="65" y="34" width="13" height="25" rx="4" fill="#35c98a" />
          {/* مشتری، پشت میز */}
          <g className={served ? 'a-hop' : ''}>
            <path d="M292 215v-28a38 38 0 0 1 76 0v28z" fill="#7450e0" />
            <circle cx="330" cy="124" r="29" fill="#ffd0a6" /><path d="M300 122a30 30 0 0 1 60 0q-14-15-34-14-16 1-26 14z" fill="#5c2f12" />
            {served ? <path d="M315 125q5-7 10 0M335 125q5-7 10 0" fill="none" stroke="#2b1500" strokeWidth="3" strokeLinecap="round" /> : <g className="a-blink" fill="#2b1500"><circle cx="320" cy="126" r="3.200" /><circle cx="340" cy="126" r="3.200" /></g>}
            <path d={served ? 'M319 135q11 13 22 0z' : oops ? 'M322 140q8-6 16 0' : 'M323 137q7 5 14 0'} fill={served ? '#8c2f10' : 'none'} stroke="#2b1500" strokeWidth="3" strokeLinecap="round" />
          </g>
          {/* میز و دستگاه قهوه */}
          <path d="M0 213h400v52H0z" fill="#8f5c38" /><path d="M0 209h400v11H0z" fill="#c98b57" /><path d="M0 240h400" stroke="#7a4c2c" strokeWidth="2" />
          <rect x="34" y="92" width="72" height="118" rx="13" fill="#e0355b" /><rect x="34" y="82" width="148" height="44" rx="14" fill="#ef4b70" /><rect x="46" y="93" width="58" height="20" rx="8" fill="#23264f" /><circle cx="126" cy="103" r="6" fill="#ffd25e" /><circle cx="146" cy="103" r="6" fill="#35c98a" />
          <path d="M138 126h28v9a5 5 0 0 1-5 5h-18a5 5 0 0 1-5-5z" fill="#a9add8" /><path d="M96 204h92" stroke="#a9add8" strokeWidth="9" strokeLinecap="round" />
          {has('pour') && !served && <path className="a-feed" d="M152 140v34" stroke="#6b3a1b" strokeWidth="7" strokeLinecap="round" />}
          {spill > 0 && <g key={spill}><path className="a-feed" d="M152 140v62" stroke="#6b3a1b" strokeWidth="7" strokeLinecap="round" /><path className="a-pop" d="M104 212q12-13 34-9 18-7 34 1 24-2 30 9-8 11-34 8-18 7-34 0-28 2-30-9z" fill="#6b3a1b" style={{ transformBox: 'fill-box', transformOrigin: 'center' }} /></g>}
        </svg>
        {/* فنجون، خودش فنجان قهوه است */}
        {has('cup') && (
          <div className="absolute w-[21%] transition-[left] duration-700 ease-in-out" style={{ left: served ? '57%' : '28.500%', top: '50.500%' }}>
            <div className="a-drop"><Mascot empty={!has('pour')} mood={served || has('pour') ? 'wow' : 'happy'} className="size-full" /></div>
          </div>
        )}
        <p key={String(served)} dir="rtl" className="a-pop absolute right-[5%] top-[6%] rounded-3xl rounded-ee-md bg-white px-4 py-2 text-[15px] font-extrabold text-[#1c1e42] sm:text-lg">{served ? 'به به، ممنون!' : 'یه قهوه لطفاً!'}</p>
      </div>
      <div className="p-4 sm:p-5">
        <p key={says} aria-live="polite" className={`a-rise min-h-[3.6rem] text-balance text-center text-[17px] font-bold leading-relaxed ${oops ? 'text-bad' : ''}`}>{says}</p>
        {served ? (
          <div className="mt-3 flex items-center gap-3">
            <ol className="flex flex-1 list-none flex-wrap items-center justify-center gap-2">{done.map((c, i) => <li key={c} className="a-pop flex items-center gap-2 rounded-2xl bg-ok-soft py-1.5 pe-3 ps-2 text-[15px] font-bold text-ok" style={{ animationDelay: `${i * 120}ms` }}><Icon name="check" className="size-4" />{COMMANDS.find(([id]) => id === c)![1]}</li>)}</ol>
            <button type="button" onClick={again} aria-label="دوباره بازی کن" className="grid size-11 shrink-0 place-items-center rounded-2xl bg-raised transition active:scale-95"><Icon name="reset" /></button>
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-3 gap-2.5 pb-1">
            {COMMANDS.map(([id, label]) => (
              <Key key={id} disabled={has(id)} className="min-h-24 flex-col !gap-1 !px-1 text-[15px] leading-snug" onClick={() => tell(id)}>
                {id === 'cup' ? <Mascot empty className="size-10" /> : id === 'pour' ? <PourIcon /> : <FitIcon name="heart" className="size-10 p-1" />}{label}
              </Key>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

const PourIcon = () => (
  <svg viewBox="0 0 48 48" className="size-10" aria-hidden="true"><path d="M10 7h28v12H10z" fill="#ef4b70" /><path d="M19 19h10v5H19z" fill="#a9add8" /><path d="M24 27c5 6 7 9 7 12a7 7 0 0 1-14 0c0-3 2-6 7-12z" fill="#6b3a1b" /></svg>
);
