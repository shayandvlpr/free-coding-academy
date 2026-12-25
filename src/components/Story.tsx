import type { ReactNode } from 'react';
import type { Show } from '../lessons/schema.ts';
import { fa } from '../lib/text.tsx';
import { Brief, Chat, Grow, Order } from './AiStory.tsx';
import { Thing } from './Icon.tsx';
import { Box, RuleStory, Tag } from './PageStory.tsx';
import { Album, Plug, Route } from './WebStory.tsx';

type Of<K extends Show['kind']> = Extract<Show, { kind: K }>;

const GREEN = '#35c98a', RED = '#ff7f98', CREMA = '#ffa24a', NAVY = '#2a2d5c', INK = '#2b1500';
const MOVE = { transition: 'transform .7s cubic-bezier(.4, 0, .2, 1)' };
const FADE = { transition: 'opacity .35s, fill .35s, stroke .35s' };

/** نوشته‌ی کوچک داخل تصویر */
const Text = ({ x, y, size = 13, fill = 'var(--ink)', mono, children }: { x: number; y: number; size?: number; fill?: string; mono?: boolean; children: ReactNode }) => (
  <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="700" fill={fill} style={{ fontFamily: mono ? 'var(--font-mono)' : 'inherit', direction: mono ? 'ltr' : 'rtl', fontVariantLigatures: 'none' }}>{children}</text>
);

/** قرص سؤال: «cake > 0 ؟» با رنگ جواب */
function Ask({ x, y, text, answer }: { x: number; y: number; text: string; answer?: boolean }) {
  const width = text.length * 8 + 26;
  return (
    <g key={String(answer)} className={answer === undefined ? '' : 'a-pop'} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
      <rect x={x - width / 2} y={y - 14} width={width} height="28" rx="14" fill={answer === undefined ? NAVY : answer ? GREEN : RED} />
      <Text x={x} y={y + 5} mono fill={answer === undefined ? '#f1f2ff' : answer ? '#04291a' : '#3b0412'}>{text}</Text>
    </g>
  );
}
const verdict = (answer?: boolean) => (answer === undefined ? '' : answer ? 'درسته!' : 'نه!');

const Cup = ({ x, y, clean = true, scale = 1 }: { x: number; y: number; clean?: boolean; scale?: number }) => (
  <g style={{ ...MOVE, transform: `translate(${x}px, ${y}px) scale(${scale})` }}>
    <path d="M22 8h4a5 5 0 0 1 0 11h-5" fill="none" stroke={clean ? CREMA : '#a9a08f'} strokeWidth="3.500" />
    <path d="M0 3h23v10a10 10 0 0 1-10 10h-3A10 10 0 0 1 0 13z" fill={clean ? CREMA : '#c4bba9'} style={FADE} />
    {clean ? <path d="M5 8l2 5 5 2-5 2-2 5-2-5" fill="#fff" opacity=".85" transform="translate(9 -6) scale(.55)" /> : <g fill="#6b5a45"><circle cx="7" cy="9" r="2.200" /><circle cx="15" cy="14" r="2.600" /><circle cx="16" cy="7" r="1.500" /></g>}
  </g>
);

const Customer = ({ x, y }: { x: number; y: number }) => (
  <g style={{ ...MOVE, transform: `translate(${x}px, ${y}px)` }}>
    <g className="a-hop"><path d="M0 34a13 13 0 0 1 26 0v8H0z" fill="#7450e0" /><circle cx="13" cy="13" r="10" fill="#ffd0a6" /><path d="M3 11a10 10 0 0 1 20 0q-10-5-20 0z" fill="#5c2f12" /><g fill={INK}><circle cx="9.500" cy="14" r="1.500" /><circle cx="16.500" cy="14" r="1.500" /></g></g>
  </g>
);

function Fork({ question, yes, no, answer }: Of<'fork'>) {
  const door = (y: number, label: string, open: boolean, color: string, sign: string) => (
    <g opacity={answer !== undefined && !open ? 0.35 : 1} style={FADE}>
      <rect x="236" y={y} width="112" height="58" rx="10" fill={open ? color : 'var(--raised)'} style={FADE} />
      <rect x="242" y={y + 6} width="26" height="46" rx="5" fill="#8f5c38" style={{ ...MOVE, transformBox: 'fill-box', transformOrigin: 'left', transform: open ? 'scaleX(.25)' : 'none' }} />
      <Text x={308} y={y + 25} fill={open ? INK : 'var(--ink)'}>{sign}</Text>
      <Text x={308} y={y + 44} size={10} mono fill={open ? INK : 'var(--muted)'}>{label}</Text>
    </g>
  );
  return (
    <>
      <path d="M10 84h110M120 84C160 84 170 39 236 39M120 84c40 0 50 47 116 47" fill="none" stroke="var(--line)" strokeWidth="24" strokeLinecap="round" />
      <path d="M10 84h110M120 84C160 84 170 39 236 39M120 84c40 0 50 47 116 47" fill="none" stroke="var(--surface)" strokeWidth="2.500" strokeDasharray="8 9" />
      {door(10, yes, answer === true, GREEN, 'آره')}
      {door(102, no, answer === false, RED, 'نه')}
      <Customer x={answer === undefined ? 60 : 200} y={answer === undefined ? 44 : answer ? 2 : 94} />
      <Ask x={90} y={24} text={question} answer={answer} />
    </>
  );
}

function Scale({ left, right, question, answer }: Of<'scale'>) {
  const tilt = Math.sign(right - left) * 9;
  const pan = (x: number, value: number) => (
    <g style={{ ...MOVE, transformOrigin: `${x}px 52px`, transform: `rotate(${-tilt}deg)` }}>
      <path d={`M${x} 52l-28 46h56z`} fill="none" stroke="#a9add8" strokeWidth="2" />
      <path d={`M${x - 36} 98h72a36 18 0 0 1-72 0z`} fill={CREMA} />
      <rect x={x - 28} y="72" width="56" height="26" rx="8" fill={NAVY} /><Text x={x} y={90} mono fill="#fff">{value}</Text>
    </g>
  );
  return (
    <>
      <path d="M180 48v92M146 144h68" stroke="var(--wood)" strokeWidth="8" strokeLinecap="round" />
      <g style={{ ...MOVE, transformOrigin: '180px 52px', transform: `rotate(${tilt}deg)` }}>
        <path d="M84 52h192" stroke="var(--wood)" strokeWidth="7" strokeLinecap="round" />
        {pan(84, left)}{pan(276, right)}
      </g>
      <circle cx="180" cy="52" r="8" fill={CREMA} />
      <Ask x={180} y={18} text={question} answer={answer} />
      <Text x={276} y={24} size={16} fill={answer ? 'var(--ok)' : 'var(--bad)'}>{verdict(answer)}</Text>
    </>
  );
}

function Locks({ op, a, b, aOk, bOk, open }: Of<'locks'>) {
  const lock = (y: number, label: string, ok?: boolean) => (
    <g>
      <path d={ok ? `M36 ${y}v-9a9 9 0 0 1 18-2` : `M36 ${y}v-7a9 9 0 0 1 18 0v7`} fill="none" stroke="#a9add8" strokeWidth="4.500" strokeLinecap="round" />
      <rect x="28" y={y} width="34" height="27" rx="8" fill={ok === undefined ? '#7d82b5' : ok ? GREEN : RED} style={FADE} />
      <circle cx="45" cy={y + 13} r="4" fill="#fff" />
      <Ask x={144} y={y + 13} text={label} answer={ok} />
    </g>
  );
  return (
    <>
      {lock(28, a, aOk)}
      <Text x={45} y={82} size={17} mono fill="var(--crema-text)">{op}</Text>
      <Text x={124} y={82} fill="var(--muted)">{op === '&&' ? 'هر دو لازمه' : 'یکی کافیه'}</Text>
      {lock(104, b, bOk)}
      <rect x="252" y="14" width="86" height="126" rx="10" fill={open ? '#ffe6a8' : 'var(--line)'} style={FADE} />
      <g style={{ ...MOVE, transformOrigin: '258px 0', transform: open ? 'scaleX(.22)' : 'none' }}>
        <rect x="258" y="20" width="74" height="120" rx="6" fill="#8f5c38" /><rect x="268" y="32" width="54" height="40" rx="5" fill="#a96d3d" /><rect x="268" y="84" width="54" height="44" rx="5" fill="#a96d3d" /><circle cx="322" cy="80" r="4.500" fill="#ffd25e" />
      </g>
      {open !== undefined && <Text x={300} y={84} size={16} fill={open ? INK : '#fff'}>{open ? 'باز شد!' : 'بسته‌ست'}</Text>}
    </>
  );
}

/** مسیر گرد حلقه: هر دور از «سؤال» و «کار» و «یکی جلو» می‌گذرد. */
function Loop({ at, check, step, total, done, answer }: Of<'loop'>) {
  const stops = { start: [42, 34], check: [108, 34], work: [214, 34], step: [161, 96], end: [42, 96] } as const;
  const [x, y] = stops[at];
  const lit = (name: typeof at) => at === name;
  const station = (name: 'check' | 'work' | 'step', label: string, mono: boolean, width: number) => {
    const [sx, sy] = stops[name];
    return <g><rect x={sx - width / 2} y={sy - 15} width={width} height="30" rx="12" fill={lit(name) ? (name === 'check' && answer === false ? RED : name === 'check' && answer ? GREEN : CREMA) : 'var(--raised)'} stroke="var(--line)" strokeWidth={lit(name) ? 0 : 2} style={FADE} /><Text x={sx} y={sy + 5} size={12} mono={mono} fill={lit(name) ? INK : 'var(--muted)'}>{label}</Text></g>;
  };
  return (
    <>
      <path d="M42 34h172c44 0 44 62 0 62h-106c-40 0-40-62 0-62" fill="none" stroke="var(--line)" strokeWidth="9" />
      <path d="M108 40v56H42" fill="none" stroke={at === 'end' ? RED : 'var(--line)'} strokeWidth="5" strokeDasharray="3 8" strokeLinecap="round" style={FADE} />
      <circle cx="42" cy="34" r="16" fill={lit('start') ? CREMA : 'var(--raised)'} stroke="var(--line)" strokeWidth="2" /><Text x={42} y={39} size={11} fill={lit('start') ? INK : 'var(--muted)'}>شروع</Text>
      <circle cx="42" cy="96" r="16" fill={lit('end') ? GREEN : 'var(--raised)'} stroke="var(--line)" strokeWidth="2" /><Text x={42} y={101} size={11} fill={lit('end') ? INK : 'var(--muted)'}>تموم</Text>
      {station('check', check + ' ?', true, Math.max(76, check.length * 7.4 + 32))}
      {station('work', 'کار', false, 58)}
      {station('step', step, true, Math.max(52, step.length * 7.4 + 20))}
      <g style={{ ...MOVE, transform: `translate(${x}px, ${y - 24}px)` }}><path className="a-hop" d="M-7-7H7L0 5z" fill="var(--crema-text)" /></g>
      {/* ظرف‌شویی */}
      <rect x="284" y="76" width="66" height="26" rx="10" fill="#7fb0ff" /><path d="M317 76V50q0-9 10-9h6v9" fill="none" stroke="#a9add8" strokeWidth="5" strokeLinecap="round" />
      {at === 'work' && <g className="a-steam" fill="#dff0ff" stroke="#7fb0ff"><circle cx="298" cy="70" r="6" /><circle cx="336" cy="66" r="8" /></g>}
      {Array.from({ length: total }, (_, i) => {
        const washing = at === 'work' && i === done - 1;
        return washing ? <Cup key={i} x={303} y={52} /> : <Cup key={i} x={20 + i * 40} y={124} scale={0.95} clean={i < done} />;
      })}
      <Text x={290} y={139} size={15}>{`${fa(done)} از ${fa(total)}`}</Text>
    </>
  );
}

function Pour({ level, max, question, pouring, answer }: Of<'pour'>) {
  const height = 84 * Math.min(1, level / max);
  return (
    <>
      <defs><clipPath id="glass"><path d="M196 48h76l-9 92h-58z" /></clipPath></defs>
      <g clipPath="url(#glass)">
        <rect x="190" y="48" width="90" height="94" fill="#7fb0ff" opacity=".16" />
        <g style={{ transition: 'transform 1s ease-in-out', transform: `translateY(${140 - height}px)` }}>
          <path d="M180 4q14-8 28 0t28 0 28 0 28 0v110H180z" fill="#7fb0ff" />
        </g>
      </g>
      <path d="M196 48h76l-9 92h-58z" fill="none" stroke="#a9add8" strokeWidth="4" strokeLinejoin="round" />
      <path d="M188 56h90" stroke="var(--crema-text)" strokeWidth="2.500" strokeDasharray="5 5" /><Text x={304} y={61} mono fill="var(--crema-text)">{max}</Text>
      <Text x={234} y={118} size={17} mono fill="#0d2a63">{level}</Text>
      {pouring && <path className="a-feed" d="M206 30q8 4 8 18v88" fill="none" stroke="#7fb0ff" strokeWidth="9" strokeLinecap="round" />}
      <g style={{ ...MOVE, transformOrigin: '150px 40px', transform: pouring ? 'translate(20px, -10px) rotate(48deg)' : 'none' }}>
        <path d="M128 26h42l10 8-6 6v30a10 10 0 0 1-10 10h-26a10 10 0 0 1-10-10z" fill="#dfe8ff" stroke="#a9add8" strokeWidth="3" /><path d="M128 36h-8a7 7 0 0 0-7 7v14a7 7 0 0 0 7 7h8" fill="none" stroke="#a9add8" strokeWidth="5" /><path d="M130 48h42v21a8 8 0 0 1-8 8h-26a8 8 0 0 1-8-8z" fill="#7fb0ff" />
      </g>
      <Ask x={70} y={112} text={question} answer={answer} />
      <Text x={70} y={142} size={14} fill={answer ? 'var(--ok)' : 'var(--bad)'}>{answer === undefined ? '' : answer ? 'هنوز جا داره' : 'پر شد!'}</Text>
    </>
  );
}

function Tray({ items, icon, at, from = 0, to = 99, plain }: Of<'tray'>) {
  const width = Math.min(84, 336 / Math.max(items.length, 3));
  const span = Math.max(items.length, 3) * width;
  const start = 180 - (items.length || 3) * width / 2;
  const tall = icon ? 64 : 48;
  return (
    <>
      <rect x={180 - span / 2 - 8} y="106" width={span + 16} height="14" rx="7" fill="var(--wood)" />
      {items.length === 0 && <Text x={180} y={90} fill="var(--muted)">خالیه</Text>}
      {items.map((item, i) => (
        <g key={i} opacity={i < from || i > to ? 0.22 : at === undefined || at === i ? 1 : 0.55} style={FADE}>
          <g className="a-pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
            <rect x={start + i * width + 3} y={106 - tall} width={width - 6} height={tall} rx="11" fill={at === i ? CREMA : 'var(--raised)'} stroke="var(--line)" strokeWidth={at === i ? 0 : 2} style={FADE} />
            {icon && <svg x={start + i * width + width / 2 - 14} y="46" width="28" height="28"><Thing name={icon} className="" /></svg>}
            <Text x={start + i * width + width / 2} y={icon ? 95 : 88} size={icon ? Math.min(12, width / 6) : 17} mono fill={at === i ? INK : 'var(--ink)'}>{item}</Text>
          </g>
          {!plain && <><circle cx={start + i * width + width / 2} cy="134" r="11" fill={NAVY} /><Text x={start + i * width + width / 2} y={139} mono fill="#fff">{i}</Text></>}
        </g>
      ))}
      {at !== undefined && <g style={{ ...MOVE, transform: `translate(${start + at * width + width / 2}px, ${98 - tall}px)` }}><path className="a-hop" d="M-10-10H10L0 6z" fill="var(--crema-text)" /></g>}
    </>
  );
}

/** ردیف درها: مشتری از اولی می‌پرسد تا یکی باز شود. */
function Doors({ value, options, no, open }: Of<'doors'>) {
  const width = 344 / options.length;
  const at = open ?? Math.min(no, options.length - 1);
  return (
    <>
      <Ask x={180} y={20} text={value} />
      {options.map((option, i) => {
        const x = 8 + i * width + width / 2;
        const color = open === i ? GREEN : i < no ? RED : 'var(--raised)';
        return (
          <g key={option} opacity={open !== undefined && open !== i ? 0.45 : 1} style={FADE}>
            <rect x={x - 25} y="46" width="50" height="62" rx="7" fill={open === i ? '#ffe6a8' : 'var(--line)'} style={FADE} />
            <rect x={x - 21} y="50" width="42" height="58" rx="5" fill="#8f5c38" style={{ ...MOVE, transformBox: 'fill-box', transformOrigin: 'left', transform: open === i ? 'scaleX(.22)' : 'none' }} />
            <rect x={x - width / 2 + 4} y="116" width={width - 8} height="28" rx="10" fill={color} stroke="var(--line)" strokeWidth={color === 'var(--raised)' ? 2 : 0} style={FADE} />
            <Text x={x} y={134} size={option.length > 9 ? 10 : 12} mono fill={color === 'var(--raised)' ? 'var(--ink)' : INK}>{option}</Text>
          </g>
        );
      })}
      <Customer x={8 + at * width + width / 2 - 13} y={62} />
    </>
  );
}

function Grid({ rows, at }: Of<'grid'>) {
  const [w, h] = [46, 36];
  const left = 196 - (rows[0].length * w) / 2, top = 84 - (rows.length * h) / 2;
  return (
    <>
      {rows[0].map((_, c) => <Text key={c} x={left + c * w + w / 2} y={top - 8} mono fill={at?.[1] === c ? 'var(--crema-text)' : 'var(--muted)'}>{c}</Text>)}
      {rows.map((row, r) => (
        <g key={r}>
          <Text x={left - 16} y={top + r * h + 23} mono fill={at?.[0] === r ? 'var(--crema-text)' : 'var(--muted)'}>{r}</Text>
          {row.map((cell, c) => {
            const here = at?.[0] === r && at[1] === c;
            return (
              <g key={c}>
                <rect x={left + c * w + 2} y={top + r * h + 2} width={w - 4} height={h - 4} rx="9" fill={here ? CREMA : 'var(--raised)'} stroke={at && (at[0] === r || at[1] === c) && !here ? CREMA : 'var(--line)'} strokeWidth={here ? 0 : 2} style={FADE} />
                {cell && <g key={cell} className="a-pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><Text x={left + c * w + w / 2} y={top + r * h + 24} size={16} mono fill={here ? INK : 'var(--ink)'}>{cell}</Text></g>}
              </g>
            );
          })}
        </g>
      ))}
    </>
  );
}

/** میله‌ها با مقدارشان شناخته می‌شوند، پس جابه‌جایی‌شان دیده می‌شود. */
function Bars({ values, look, done = 0 }: Of<'bars'>) {
  const gap = Math.min(62, 330 / values.length), start = 180 - (values.length * gap) / 2, max = Math.max(...values);
  return (
    <>
      <path d="M20 134h320" stroke="var(--wood)" strokeWidth="8" strokeLinecap="round" />
      {[...values].sort((a, b) => a - b).map((value) => {
        const i = values.indexOf(value), height = 26 + (value / max) * 72;
        return (
          <g key={value} style={{ ...MOVE, transform: `translateX(${start + i * gap}px)` }}>
            <rect x="6" y={130 - height} width={gap - 12} height={height} rx="9" fill={look?.includes(i) ? CREMA : i >= values.length - done ? GREEN : '#7fb0ff'} style={FADE} />
            <Text x={gap / 2} y={122} size={16} mono fill={INK}>{value}</Text>
          </g>
        );
      })}
      {look && <g style={{ ...MOVE, transform: `translateX(${start + look[0] * gap + gap}px)` }}><path d="M-26 14q26-14 52 0M-26 14l3-9M-26 14l9 1M26 14l-3-9M26 14l-9 1" fill="none" stroke="var(--crema-text)" strokeWidth="3" strokeLinecap="round" /></g>}
    </>
  );
}

function Cards({ items, at, field }: Of<'cards'>) {
  const width = Math.min(150, 344 / items.length), start = 180 - (items.length * width) / 2;
  return items.map(({ title, fields }, i) => {
    const x = start + i * width, lit = at === i;
    return (
      <g key={i} opacity={at === undefined || lit ? 1 : 0.5} style={{ ...MOVE, transition: 'transform .5s, opacity .35s', transform: lit ? 'translateY(-4px)' : 'none' }}>
        <rect x={x + 5} y="20" width={width - 10} height={34 + fields.length * 31} rx="14" fill="#fffdf6" stroke={lit ? CREMA : '#d5d9ef'} strokeWidth={lit ? 3.500 : 2} style={FADE} />
        <Text x={x + width / 2} y={41} mono fill="#8a4a12">{title}</Text>
        {fields.map(([name, value], k) => {
          const here = lit && field === name;
          return (
            <g key={name}>
              <rect x={x + 12} y={50 + k * 31} width={width - 24} height="26" rx="8" fill={here ? CREMA : '#eceefa'} style={FADE} />
              <text x={x + 19} y={67 + k * 31} fontSize="10.500" fill="#4a4e78" style={{ fontFamily: 'var(--font-mono)', direction: 'ltr' }}>{name}</text>
              <text key={value} x={x + width - 19} y={68 + k * 31} textAnchor="end" fontSize="12.500" fontWeight="700" fill={INK} style={{ fontFamily: 'var(--font-mono)', direction: 'ltr' }}>{value}</text>
            </g>
          );
        })}
      </g>
    );
  });
}

function Stack({ plates, back }: Of<'stack'>) {
  return (
    <>
      <path d="M70 146h220" stroke="var(--wood)" strokeWidth="8" strokeLinecap="round" />
      {plates.map((plate, i) => {
        const top = i === plates.length - 1, y = 116 - i * 27;
        return (
          <g key={i + plate} className={top && !back ? 'a-drop' : ''}>
            <rect x="96" y={y} width="168" height="25" rx="11" fill={top ? (back ? GREEN : CREMA) : 'var(--raised)'} stroke="var(--line)" strokeWidth={top ? 0 : 2} style={FADE} />
            <Text x={180} y={y + 17} mono fill={top ? INK : 'var(--muted)'}>{plate}</Text>
          </g>
        );
      })}
      <Text x={312} y={126 - (plates.length - 1) * 27 + 8} size={12} fill="var(--muted)">{back ? 'برگشت' : plates.length > 1 ? 'رفت بالا' : ''}</Text>
    </>
  );
}

function Memory({ cells, arrow, at }: Of<'memory'>) {
  const width = 344 / cells.length, x = (i: number) => 8 + i * width + width / 2;
  return (
    <>
      {cells.map((cell, i) => (
        <g key={i}>
          <rect x={x(i) - 36} y="62" width="72" height="56" rx="12" fill={at === i ? CREMA : 'var(--raised)'} stroke="var(--line)" strokeWidth={at === i ? 0 : 2.500} style={FADE} />
          <g key={cell.value} className="a-pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><Text x={x(i)} y={96} size={cell.value.length > 5 ? 12 : 18} mono fill={at === i ? INK : 'var(--ink)'}>{cell.value}</Text></g>
          <Text x={x(i)} y={138} mono fill="var(--crema-text)">{cell.name}</Text>
          {cell.address && <Text x={x(i)} y={154} size={10.500} mono fill="var(--muted)">{cell.address}</Text>}
        </g>
      ))}
      {arrow && <g key={arrow.join()} className="a-pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }} fill="none" stroke="var(--crema-text)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <path d={`M${x(arrow[0])} 54C${x(arrow[0])} 12 ${x(arrow[1])} 12 ${x(arrow[1])} 52`} /><path d={`M${x(arrow[1]) - 8} 44l8 10 8-10`} />
      </g>}
    </>
  );
}

function Machine({ name, input, output, at }: Of<'machine'>) {
  const pill = (text: string, color: string) => <><rect x={-(text.length * 4.200 + 13)} y="-14" width={text.length * 8.400 + 26} height="28" rx="14" fill={color} /><Text x={0} y={5} mono fill={INK}>{text}</Text></>;
  return (
    <>
      <path d="M20 128h320" stroke="var(--wood)" strokeWidth="9" strokeLinecap="round" />
      <g className={at === 'work' ? 'a-shake' : ''} style={{ animationIterationCount: 3 }}>
        <path d="M150 22h60l-12 22h-36z" fill="#a9add8" />
        <rect x="120" y="40" width="120" height="84" rx="16" fill="#e0355b" /><rect x="132" y="52" width="96" height="28" rx="9" fill="#1c1e42" />
        <Text x={180} y={71} size={name.length > 10 ? 10 : 13} mono fill="#ffb770">{name}</Text>
        <circle cx="146" cy="101" r="8" fill={at === 'work' ? '#ffd25e' : '#8c1a36'} style={FADE} /><circle cx="172" cy="101" r="8" fill={at === 'out' ? GREEN : '#8c1a36'} style={FADE} />
        <path d="M240 92h22v14" fill="none" stroke="#a9add8" strokeWidth="9" strokeLinejoin="round" />
      </g>
      {at === 'work' && <g className="a-steam" fill="none" stroke="var(--muted)" strokeWidth="4" strokeLinecap="round"><path d="M226 34c-6-7 6-9 0-18" /><path d="M242 36c-6-7 6-9 0-18" /></g>}
      {input && <g style={{ ...MOVE, ...{ transition: 'transform .8s ease-in, opacity .3s .5s' }, transform: at === 'idle' ? 'translate(62px, 40px)' : at === 'in' ? 'translate(62px, 60px)' : 'translate(180px, 40px) scale(.2)' }} opacity={at === 'work' || at === 'out' ? 0 : 1}>{pill(input, '#7fb0ff')}</g>}
      {output && at === 'out' && <g transform="translate(296 104)"><g className="a-drop">{pill(output, GREEN)}</g></g>}
      <Text x={62} y={106} size={12} fill="var(--muted)">{input ? 'ورودی' : ''}</Text>
      <Text x={296} y={76} size={12} fill="var(--muted)">{output && at === 'out' ? 'خروجی' : ''}</Text>
    </>
  );
}

function Hooks({ stations, hung, at }: Of<'hooks'>) {
  const gap = 340 / stations.length;
  const x = (i: number) => 10 + gap * i + gap / 2;
  return (
    <>
      <path d="M12 34h336" stroke="var(--wood)" strokeWidth="9" strokeLinecap="round" />
      {stations.map((name, i) => (
        <g key={name}>
          <path d={`M${x(i)} 38v14a7 7 0 0 0 14 0`} fill="none" stroke={at === i ? CREMA : '#a9add8'} strokeWidth="5" strokeLinecap="round" style={FADE} />
          <Text x={x(i)} y={18} size={stations.length > 3 ? 10.500 : 13} mono fill={at === i ? 'var(--crema-text)' : 'var(--muted)'}>{name}</Text>
          {hung[name] && (
            <g key={hung[name]} className="a-drop"><g className={at === i ? 'a-shake' : 'a-sway'}>
              <path d={`M${x(i) + 7} 56v10`} stroke="#a9add8" strokeWidth="2.500" />
              <rect x={x(i) - 31} y="66" width="76" height="32" rx="9" fill={at === i ? GREEN : CREMA} style={FADE} />
              <Text x={x(i) + 7} y={86} size={hung[name].length > 8 ? 9.500 : 12} mono fill={INK}>{hung[name]}</Text>
            </g></g>
          )}
        </g>
      ))}
      {/* قطار وردپرس که صفحه را می‌سازد */}
      <path d="M12 142h336" stroke="var(--line)" strokeWidth="5" strokeDasharray="10 6" />
      <g style={{ ...MOVE, transform: `translate(${at === undefined ? 4 : x(at) - 24}px, 106px)` }}>
        <rect width="62" height="28" rx="9" fill={NAVY} /><Text x={31} y={18} size={10.500} fill="#fff">وردپرس</Text><g fill={CREMA}><circle cx="14" cy="31" r="6" /><circle cx="47" cy="31" r="6" /></g>
      </g>
    </>
  );
}

type Drawn = Exclude<Show['kind'], 'order' | 'chat' | 'brief' | 'grow' | 'route' | 'album' | 'plug' | 'tag' | 'rule' | 'box'>;
const DRAW: { [K in Drawn]: (show: Of<K>) => ReactNode } = { fork: Fork, scale: Scale, locks: Locks, loop: Loop, pour: Pour, tray: Tray, machine: Machine, hooks: Hooks, doors: Doors, grid: Grid, bars: Bars, cards: Cards, stack: Stack, memory: Memory };

/** تصویر داستانی یک فریم. بین فریم‌ها همان عنصرها می‌مانند، پس حرکت‌ها نرم است. */
export function Story({ show }: { show: Show }) {
  switch (show.kind) { // این‌ها متن فارسی بلند دارند، پس HTML هستند نه SVG
    case 'order': return <Order {...show} />;
    case 'chat': return <Chat {...show} />;
    case 'brief': return <Brief {...show} />;
    case 'grow': return <Grow {...show} />;
    case 'route': return <Route {...show} />;
    case 'album': return <Album {...show} />;
    case 'plug': return <Plug {...show} />;
    case 'tag': return <Tag {...show} />;
    case 'rule': return <RuleStory {...show} />;
    case 'box': return <Box {...show} />;
  }
  const Draw = DRAW[show.kind] as (show: Show) => ReactNode;
  return <svg viewBox="0 0 360 160" className="block w-full select-none px-2 pt-3" direction="ltr" aria-hidden="true"><Draw {...show} /></svg>;
}
