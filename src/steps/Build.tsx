import { useRef, useState } from 'react';
import { Icon } from '../components/Icon.tsx';
import { Key } from '../components/Key.tsx';
import type { StepOf } from '../lessons/schema.ts';
import { getProgress, update } from '../lib/progress.ts';
import type { StepProps } from './index.tsx';
import { Question, StepLayout } from './StepLayout.tsx';

/** کاربر متن واقعی پروژه‌ی خودش را می‌سازد: ایده‌ی آماده، یا نوشتن خودش. جواب غلط ندارد. */
export function Build({ step, onNext }: StepProps<StepOf<'build'>>) {
  const [words, setWords] = useState<Record<string, string>>(() => Object.fromEntries(step.parts.map(({ key }) => [key, getProgress().project[key] ?? ''])));
  const [copied, setCopied] = useState(false);
  const result = useRef<HTMLParagraphElement>(null);
  const ready = step.parts.every(({ key }) => words[key].trim());
  const pieces = step.template.split(/\{([a-z]+)\}/); // تکه‌های فرد، اسم خانه هستند

  function set(key: string, value: string) {
    const next = { ...words, [key]: value };
    setWords(next); setCopied(false);
    update({ project: { ...getProgress().project, ...next } });
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(result.current!.textContent!);
      setCopied(true);
    } catch { // مرورگر اجازه نداد: متن را انتخاب کن تا خودش کپی کند
      getSelection()?.selectAllChildren(result.current!);
    }
  }

  return (
    <StepLayout bar={<>
      <Key big className="!px-4" disabled={!ready} onClick={copy}><Icon name={copied ? 'check' : 'copy'} />{copied ? 'کپی شد' : 'کپی'}</Key>
      <Key big tone="crema" className="flex-1" disabled={!ready} onClick={onNext}>{ready ? 'آماده‌ست، بعدی' : 'همه رو پر کن'}</Key>
    </>}>
      <Question>{step.question}</Question>
      {step.parts.map(({ key, label, ideas }) => (
        <div key={key} className="rounded-3xl bg-surface p-4">
          <label className="mb-2 block font-extrabold" htmlFor={`part-${key}`}>{label}</label>
          <div className="mb-3 flex flex-wrap gap-2">
            {ideas.map((idea) => <button key={idea} type="button" aria-pressed={words[key] === idea} onClick={() => set(key, idea)} className={`min-h-11 rounded-2xl px-3.5 py-1.5 text-start font-bold leading-snug transition active:scale-95 ${words[key] === idea ? 'bg-crema text-[#2b1500]' : 'bg-raised'}`}>{idea}</button>)}
          </div>
          <input id={`part-${key}`} className="field !text-start" dir="auto" maxLength={120} placeholder="یا خودت بنویس…" value={words[key]} onChange={(e) => set(key, e.target.value)} />
        </div>
      ))}
      <div className="rounded-3xl bg-[#fffaf0] p-5 text-[#2b1500] shadow-md">
        <p ref={result} className="whitespace-pre-line text-lg leading-loose">
          {pieces.map((piece, i) => (i % 2 ? <b key={i} className={words[piece].trim() ? 'rounded-lg bg-[#ffe0bb] px-1.5' : 'text-[#a98d66]'}>{words[piece].trim() || '…'}</b> : piece))}
        </p>
      </div>
      <p className="text-muted">{step.note}</p>
    </StepLayout>
  );
}
