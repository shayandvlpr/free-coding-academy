import type { Lesson, Step } from '../lessons/schema.ts';
import { Fill } from './Fill.tsx';
import { Learn } from './Learn.tsx';
import { Order } from './Order.tsx';
import { Predict } from './Predict.tsx';
import { Write } from './Write.tsx';

export type StepProps<T extends Step> = { step: T; lesson: Lesson; index: number; onNext: () => void };

export function StepView(props: StepProps<Step>) {
  const { step, ...rest } = props;
  switch (step.type) {
    case 'learn': return <Learn step={step} {...rest} />;
    case 'predict': return <Predict step={step} {...rest} />;
    case 'fill': return <Fill step={step} {...rest} />;
    case 'order': return <Order step={step} {...rest} />;
    case 'fix':
    case 'write': return <Write step={step} {...rest} />;
  }
}
