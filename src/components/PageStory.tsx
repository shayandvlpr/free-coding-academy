import type { Show } from '../lessons/schema.ts';
import { Scene } from './AiStory.tsx';

type Of<K extends Show['kind']> = Extract<Show, { kind: K }>;

/** یک تکه‌ی کد با اسمش زیر آن؛ وقتی نوبتش است نارنجی می‌شود. */
const Piece = ({ code, name, on, seen = true }: { code: string; name: string; on: boolean; seen?: boolean }) => (
  <span className={`flex flex-col items-center gap-1.5 transition duration-500 ${seen ? '' : 'translate-y-3 opacity-0'}`}>
    <b dir="auto" className={`grid min-h-12 place-items-center rounded-2xl px-2.5 font-mono text-[15px] transition-colors duration-300 sm:px-4 sm:text-lg ${on ? 'bg-crema text-[#2b1500]' : 'bg-raised'}`}>{code}</b>
    <small className={`text-[13px] font-bold ${on ? 'text-crema-text' : 'text-muted'}`}>{name}</small>
  </span>
);

export function Tag({ tag, text, at, attr }: Of<'tag'>) {
  return (
    <Scene className="!min-h-36 flex-wrap !gap-1.5" >
      <div dir="ltr" className="flex flex-wrap items-start justify-center gap-1.5">
        <Piece code={attr ? `<${tag}` : `<${tag}>`} name={attr ? 'برچسب' : 'باز می‌شه'} on={at === 0} />
        {attr && <><Piece code={`${attr[0]}="${attr[1]}"`} name="مشخصات" on={at === 1} seen={at >= 1} /><Piece code=">" name="" on={at === 0} /></>}
        <Piece code={text} name="متن" on={at === (attr ? 2 : 1)} seen={at >= (attr ? 2 : 1)} />
        <Piece code={`</${tag}>`} name="بسته می‌شه" on={at === (attr ? 3 : 2)} seen={at >= (attr ? 3 : 2)} />
      </div>
    </Scene>
  );
}

export function RuleStory({ who, what, how, at }: Of<'rule'>) {
  return (
    <Scene className="!min-h-36">
      <div dir="ltr" className="flex flex-wrap items-start justify-center gap-1.5">
        <Piece code={who} name="کی؟" on={at === 0} /><Piece code="{" name="" on={false} />
        <Piece code={`${what}:`} name="چیش؟" on={at === 1} seen={at >= 1} /><Piece code={`${how};`} name="چه‌جوری؟" on={at === 2} seen={at >= 2} />
        <Piece code="}" name="" on={false} />
      </div>
    </Scene>
  );
}

const LAYERS = { padding: ['#ffe1bd', 'padding: جای نفس کشیدن داخل'], border: ['#a34f00', 'border: دیوار دور جعبه'], margin: ['#cfe0ff', 'margin: فاصله از بقیه'] } as const;

/** مثل بسته‌بندی کیک: خود کیک، پوشال، جعبه و فاصله تا جعبه‌ی بعدی */
export function Box({ text, at, layers = ['padding', 'border', 'margin'] }: Of<'box'>) {
  const on = (name: keyof typeof LAYERS) => layers.includes(name) && at > layers.indexOf(name);
  return (
    <Scene className="flex-col">
      <div className="rounded-2xl transition-all duration-500" style={{ background: LAYERS.margin[0], padding: on('margin') ? 22 : 0 }}>
        <div className="rounded-xl transition-all duration-500" style={{ background: LAYERS.border[0], padding: on('border') ? 5 : 0 }}>
          <div className="rounded-lg transition-all duration-500" style={{ background: LAYERS.padding[0], padding: on('padding') ? 24 : 0 }}>
            <p className="rounded-md bg-[#fffdf6] px-3 py-1 text-lg font-extrabold text-[#2b1500]">{text}</p>
          </div>
        </div>
      </div>
      <ul className="flex list-none flex-wrap justify-center gap-x-4 gap-y-1">
        {layers.map((name, i) => <li key={name} className={`flex items-center gap-1.5 text-sm font-bold transition-opacity duration-300 ${at > i ? '' : 'opacity-0'}`}><i className="size-4 rounded-md border border-line" style={{ background: LAYERS[name][0] }} />{LAYERS[name][1]}</li>)}
      </ul>
    </Scene>
  );
}
