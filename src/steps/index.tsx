import type { Lesson, Step } from '../lessons/schema.ts';
import { Build } from './Build.tsx';
import { Fill } from './Fill.tsx';
import { Learn } from './Learn.tsx';
import { Order } from './Order.tsx';
import { Predict } from './Predict.tsx';
import { Sort } from './Sort.tsx';
import { Tell } from './Tell.tsx';
import { Write } from './Write.tsx';

export type StepProps<T extends Step> = { step: T; lesson: Lesson; index: number; onNext: () => void };

export function StepView(props: StepProps<Step>) {
  const { step, ...rest } = props;
  switch (step.type) {
    case 'learn': return <Learn step={step} {...rest} />;
    case 'tell': return <Tell step={step} {...rest} />;
    case 'sort': return <Sort step={step} {...rest} />;
    case 'build': return <Build step={step} {...rest} />;
    case 'choose':
    case 'predict': return <Predict step={step} {...rest} />;
    case 'fill': return <Fill step={step} {...rest} />;
    case 'arrange':
    case 'order': return <Order step={step} {...rest} />;
    case 'fix':
    case 'write': return <Write step={step} {...rest} />;
  }
}
