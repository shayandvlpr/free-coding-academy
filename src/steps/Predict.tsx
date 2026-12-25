import { useState } from 'react';
import { CodeBlock } from '../components/Code.tsx';
import { Bubble } from '../components/AiStory.tsx';
import { Key } from '../components/Key.tsx';
import { Preview } from '../components/Preview.tsx';
import type { StepOf } from '../lessons/schema.ts';
import { play } from '../lib/sound.ts';
import type { StepProps } from './index.tsx';
import { praise, Question, StepLayout } from './StepLayout.tsx';
import { kindOf } from './useRunner.ts';

export function Predict({ step, lesson, index, onNext }: StepProps<StepOf<'predict' | 'choose'>>) {
  const [picked, setPicked] = useState<number[]>([]);
  const chosen = step.options[picked.at(-1)!];
  const right = !!chosen?.correct;
  const web = step.type === 'predict' && lesson.track === 'html';
  const latin = !web && step.options.every((o) => !/[آ-ی]/.test(o.text));

  return (
    <StepLayout
      feedback={chosen ? { ok: right, title: right ? praise(index) : 'نزدیک بود، یکی دیگه رو بزن', text: chosen.why.replace(/^آفرین! /, '') } : null}
      bar={<Key big tone={right ? 'ok' : 'plain'} className="flex-1" disabled={!right} onClick={onNext}>{right ? 'ادامه' : 'یکی رو انتخاب کن'}</Key>}
    >
      <Question>{step.question}</Question>
      {step.type === 'predict' ? <CodeBlock language={kindOf(lesson, step)} code={step.code} page={step.page} /> : step.chat && <Bubble from="ai" text={step.chat} />}
      <div className="grid gap-4">
        {step.options.map((option, i) => {
          const tried = picked.includes(i);
          return (
            <Key key={option.text} tone={tried ? (option.correct ? 'ok' : 'bad') : 'plain'} disabled={right || tried}
              className={`min-h-14 min-w-0 whitespace-pre-line px-5 py-2 text-lg ${web ? '!flex-col !px-3 !py-3' : ''} !opacity-100 ${latin ? 'font-mono' : ''} ${tried && !option.correct ? 'a-shake' : ''}`}
              onClick={() => { setPicked([...picked, i]); play(option.correct ? 'right' : 'wrong'); }}>
              {web && <Preview bare html={step.page ?? option.view ?? step.code} css={step.page && (option.view ?? step.code)} />}
              <span dir={latin ? 'ltr' : 'rtl'} className={latin ? 'text-left' : 'text-pretty leading-relaxed'}>{option.text}</span>
            </Key>
          );
        })}
      </div>
    </StepLayout>
  );
}
