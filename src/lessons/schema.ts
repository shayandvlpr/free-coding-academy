import { z } from 'zod';

const text = z.string().min(1);
/** قانون پروژه: توضیح هر قدم کوتاه است (نمونه‌ی طلایی خودش ۶ تکه‌ی خیلی کوتاه دارد). */
const shortText = text.refine((t) => t.split(/[.؟!:]\s/).length <= 6, 'توضیح طولانی است، کوتاه‌ترش کن');

const check = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('output'), equals: z.string(), stdin: z.string().optional() }),
  z.strictObject({ type: z.literal('source'), matches: text, message: text }),
]);

/** صحنه‌ی متحرک قدم learn: هر فریم یک خط از کد را اجرا می‌کند. */
const icon = z.enum(['coffee', 'tea', 'cake', 'cookie', 'money', 'person', 'text', 'count', 'bill']);

/** تصویر داستانی هر مفهوم؛ در src/components/Story.tsx کشیده می‌شود. */
const show = z.discriminatedUnion('kind', [
  /** if: مشتری سر دوراهی، دو تا در */
  z.strictObject({ kind: z.literal('fork'), question: text, yes: text, no: text, answer: z.boolean().optional() }),
  /** مقایسه: ترازو */
  z.strictObject({ kind: z.literal('scale'), left: z.number(), right: z.number(), question: text, answer: z.boolean().optional() }),
  /** && و ||: در با دو قفل */
  z.strictObject({ kind: z.literal('locks'), op: z.enum(['&&', '||']), a: text, b: text, aOk: z.boolean().optional(), bOk: z.boolean().optional(), open: z.boolean().optional() }),
  /** for: مسیر گرد حلقه و ظرف‌های کثیف */
  z.strictObject({ kind: z.literal('loop'), at: z.enum(['start', 'check', 'work', 'step', 'end']), check: text, step: text, total: z.number().int().max(5), done: z.number().int(), answer: z.boolean().optional() }),
  /** while: پر کردن لیوان */
  z.strictObject({ kind: z.literal('pour'), level: z.number(), max: z.number(), question: text, pouring: z.boolean().optional(), answer: z.boolean().optional() }),
  /** لیست: سینی با خانه‌های شماره‌دار */
  z.strictObject({ kind: z.literal('tray'), items: z.array(text).min(1).max(4), icon, at: z.number().int().optional() }),
  /** تابع و filter: دستگاه */
  z.strictObject({ kind: z.literal('machine'), name: text, input: text.optional(), output: text.optional(), at: z.enum(['idle', 'in', 'work', 'out']) }),
  /** هوک‌های وردپرس: ایستگاه‌های ساخته شدن صفحه */
  z.strictObject({ kind: z.literal('hooks'), stations: z.array(text).min(1).max(4), hung: z.record(text, text), at: z.number().int().optional() }),
]);

const frame = z.strictObject({
  line: z.number().int().positive(),
  say: text,
  boxes: z.array(z.strictObject({ name: text, value: text, icon })).max(3).optional(),
  print: z.string().optional(),
  ask: z.string().optional(),
  error: z.boolean().optional(),
  show: show.optional(),
});

const step = z.discriminatedUnion('type', [
  z.strictObject({
    type: z.literal('learn'), text: shortText, code: text, output: z.string(), try: text,
    scene: z.array(frame).min(1), stdin: z.string().optional(),
    /** کد عمداً خراب است. output همان پیام خطاست، یا خالی اگر حلقه‌ی بی‌پایان است */
    broken: z.boolean().optional(),
  }),
  z.strictObject({
    type: z.literal('predict'), question: text, code: text, stdin: z.string().optional(),
    options: z.array(z.strictObject({ text, why: text, correct: z.literal(true).optional() })).min(2).max(4)
      .refine((o) => o.filter((x) => x.correct).length === 1, 'دقیقاً یک گزینه‌ی درست لازم است'),
    broken: z.boolean().optional(),
  }),
  z.strictObject({
    type: z.literal('fill'), question: text, code: text.includes('___'), choices: z.array(text).min(2).max(6),
    answer: z.array(text).min(1), output: z.string(), stdin: z.string().optional(), why: text.optional(),
  }),
  z.strictObject({
    type: z.literal('order'), question: text, lines: z.array(text).min(3).max(6), output: z.string(),
    /** خط‌هایی که جابه‌جا شدنشان با هم اشکالی ندارد؛ شماره از صفر */
    free: z.array(z.array(z.number().int())).optional(), stdin: z.string().optional(), why: text.optional(),
  }),
  z.strictObject({
    type: z.literal('fix'), question: text, code: text, solution: text, hints: z.array(text).min(1).max(3),
    checks: z.array(check).min(1), stdin: z.string().optional(),
  }),
  z.strictObject({
    type: z.literal('write'), question: text, starter: text, solution: text, hints: z.array(text).min(1).max(3),
    checks: z.array(check).min(1), stdin: z.string().optional(),
  }),
]);

export const lessonSchema = z.strictObject({
  id: z.string().regex(/^(cpp|php|js)-\d\d-\d\d-[a-z-]+$/),
  track: z.enum(['cpp', 'php', 'js']),
  title: text,
  minutes: z.number().min(2).max(5),
  /** چیزی که بعد از این درس به کافه اضافه می‌شود */
  reward: z.strictObject({ item: text, name: text }),
  /** wordpress: توابع هوک و شورت‌کد وردپرس از قبل آماده باشند */
  frame: z.strictObject({ before: z.string(), after: z.string(), with: z.literal('wordpress').optional() }),
  steps: z.array(step).min(4).max(6),
  recap: text,
});

export type Lesson = z.infer<typeof lessonSchema>;
export type Step = Lesson['steps'][number];
export type StepOf<T extends Step['type']> = Extract<Step, { type: T }>;
export type Check = z.infer<typeof check>;
export type SceneFrame = z.infer<typeof frame>;
export type Show = z.infer<typeof show>;
export type SceneIcon = z.infer<typeof icon>;
