import { z } from 'zod';

const text = z.string().min(1);
/** قانون پروژه: توضیح هر قدم کوتاه است (نمونه‌ی طلایی خودش ۶ تکه‌ی خیلی کوتاه دارد). */
const shortText = text.refine((t) => t.split(/[.؟!:]\s/).length <= 6, 'توضیح طولانی است، کوتاه‌ترش کن');

const check = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('output'), equals: z.string(), stdin: z.string().optional() }),
  z.strictObject({ type: z.literal('source'), matches: text, message: text }),
  /** HTML و CSS: باید عنصری با انتخابگر find باشد. الگوها regex هستند. count یعنی دقیقاً چند تا */
  z.strictObject({
    type: z.literal('page'), find: text, count: z.number().int().optional(), text: text.optional(), attr: z.record(z.string(), z.string()).optional(),
    style: z.record(z.string(), z.string()).optional(), width: z.number().optional(), hover: z.literal(true).optional(), message: text,
  }),
]);

/** page: صفحه‌ی HTML آماده؛ کاربر فقط CSS می‌نویسد. wide: پیش‌نمایش دکمه‌ی گوشی/کامپیوتر دارد */
const web = { page: text.optional(), wide: z.literal(true).optional() };

/** صحنه‌ی متحرک قدم learn: هر فریم یک خط از کد را اجرا می‌کند. */
const icon = z.enum(['coffee', 'tea', 'cake', 'cookie', 'money', 'person', 'text', 'count', 'bill']);
const mark = z.enum(['ok', 'bad']);
const place = z.enum(['phone', 'laptop', 'sign', 'shop', 'kitchen', 'book', 'waiter', 'cloud', 'app', 'robot', 'lock', 'bank', 'folder', 'map']);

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
  /** لیست و متن: سینی با خانه‌های شماره‌دار. from و to بازه‌ای است که هنوز می‌گردیم */
  z.strictObject({ kind: z.literal('tray'), items: z.array(text).max(8), icon: icon.optional(), at: z.number().int().optional(), from: z.number().int().optional(), to: z.number().int().optional(), plain: z.boolean().optional() }),
  /** else if و switch: چند در پشت هم. no درهایی که رد شدند */
  z.strictObject({ kind: z.literal('doors'), value: text, options: z.array(text).min(2).max(4), no: z.number().int(), open: z.number().int().optional() }),
  /** جدول و حلقه‌ی تو در تو */
  z.strictObject({ kind: z.literal('grid'), rows: z.array(z.array(z.string()).min(1).max(5)).min(1).max(3), at: z.tuple([z.number().int(), z.number().int()]).optional() }),
  /** مرتب‌سازی: میله‌ها. look دو تایی که مقایسه می‌شوند، done چند تا از آخر سر جایشان هستند */
  z.strictObject({ kind: z.literal('bars'), values: z.array(z.number()).min(2).max(6), look: z.tuple([z.number().int(), z.number().int()]).optional(), done: z.number().int().optional() }),
  /** struct: فیش‌ها با چند خانه */
  z.strictObject({ kind: z.literal('cards'), items: z.array(z.strictObject({ title: text, fields: z.array(z.tuple([text, z.string()])).min(1).max(3) })).min(1).max(3), at: z.number().int().optional(), field: text.optional() }),
  /** تابع داخل تابع و بازگشتی: بشقاب‌های روی هم */
  z.strictObject({ kind: z.literal('stack'), plates: z.array(text).min(1).max(5), back: z.boolean().optional() }),
  /** حافظه و اشاره‌گر: کمدهای شماره‌دار */
  z.strictObject({ kind: z.literal('memory'), cells: z.array(z.strictObject({ name: text, value: text, address: text.optional() })).min(2).max(4), arrow: z.tuple([z.number().int(), z.number().int()]).optional(), at: z.number().int().optional() }),
  /** تابع و filter: دستگاه */
  z.strictObject({ kind: z.literal('machine'), name: text, input: text.optional(), output: text.optional(), at: z.enum(['idle', 'in', 'work', 'out']) }),
  /** هوش مصنوعی مثل شاگرد کافه: برگه‌ی سفارش می‌گیرد و چیزی می‌آورد */
  z.strictObject({ kind: z.literal('order'), ticket: text, made: icon.optional(), mark: mark.optional() }),
  /** گفتگو با هوش مصنوعی */
  z.strictObject({ kind: z.literal('chat'), messages: z.array(z.strictObject({ from: z.enum(['me', 'ai']), text, mark: mark.optional() })).min(1).max(3) }),
  /** کارت پروژه: چند خانه که یکی‌یکی پر می‌شوند */
  z.strictObject({ kind: z.literal('brief'), rows: z.array(z.tuple([text, z.string()])).min(2).max(4), at: z.number().int().optional() }),
  /** بزرگ شدن قدم‌به‌قدم؛ تا خانه‌ی at ساخته شده */
  z.strictObject({ kind: z.literal('grow'), items: z.array(text).min(2).max(4), at: z.number().int() }),
  /** سایت و API: چند جا پشت هم و پاکتی که بینشان می‌رود. at جای پاکت، off جاهای خاموش */
  z.strictObject({ kind: z.literal('route'), stops: z.array(z.strictObject({ icon: place, label: text })).min(2).max(4), at: z.number().int(), carry: text.optional(), mark: mark.optional(), off: z.array(z.number().int()).optional() }),
  /** گیت: آلبوم عکس‌های پروژه. at عکسی که رویش هستیم، draft تغییری که هنوز عکسش را نگرفته‌ایم، side شاخه، cloud نسخه‌ی روی اینترنت */
  z.strictObject({ kind: z.literal('album'), shots: z.array(text).min(1).max(3), at: z.number().int(), bad: z.number().int().optional(), draft: text.optional(), side: text.optional(), cloud: z.boolean().optional() }),
  /** MCP: ربات، دوشاخه و ابزارها. odd یعنی هر ابزار دوشاخه‌ی خودش را دارد */
  z.strictObject({ kind: z.literal('plug'), tools: z.array(z.strictObject({ icon: place, label: text, state: z.enum(['on', 'busy', 'no']).optional() })).min(2).max(3), odd: z.boolean().optional(), ask: text.optional() }),
  /** HTML: برچسب باز، متن، برچسب بسته. at تکه‌ای که روشن است */
  z.strictObject({ kind: z.literal('tag'), tag: text, text, at: z.number().int(), attr: z.tuple([text, text]).optional() }),
  /** CSS: کی؟ چی؟ چطور؟ */
  z.strictObject({ kind: z.literal('rule'), who: text, what: text, how: text, at: z.number().int() }),
  /** لایه‌های دور یک جعبه: متن، padding، border، margin. at تا کدام لایه ساخته شده */
  z.strictObject({ kind: z.literal('box'), text, at: z.number().int(), layers: z.array(z.enum(['padding', 'border', 'margin'])).optional() }),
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

/** view: در HTML، هر گزینه تصویر همین کد است. گزینه‌ی درست view ندارد، چون خود کد سؤال است */
const options = z.array(z.strictObject({ text, why: text, correct: z.literal(true).optional(), view: text.optional() })).min(2).max(4)
  .refine((o) => o.filter((x) => x.correct).length === 1, 'دقیقاً یک گزینه‌ی درست لازم است');

const step = z.discriminatedUnion('type', [
  /* ---------- قدم‌های بدون کد ---------- */
  /** داستان تصویری */
  z.strictObject({ type: z.literal('tell'), text: shortText, scene: z.array(z.strictObject({ say: text, show })).min(2).max(7), after: text }),
  /** سؤال چندگزینه‌ای. chat چیزی است که باید درباره‌اش نظر داد */
  z.strictObject({ type: z.literal('choose'), question: text, chat: text.optional(), options }),
  /** هر کارت مال کدام سبد است؟ */
  z.strictObject({ type: z.literal('sort'), question: text, buckets: z.tuple([text, text]), items: z.array(z.strictObject({ text, to: z.union([z.literal(0), z.literal(1)]), why: text })).min(4).max(7) }),
  /** مرتب کردن جمله‌ها */
  z.strictObject({ type: z.literal('arrange'), question: text, lines: z.array(text).min(3).max(5), why: text }),
  /** ساختن یک متن واقعی برای پروژه‌ی خود کاربر. {key} در template جای هر تکه است و در همین دستگاه می‌ماند */
  z.strictObject({
    type: z.literal('build'), question: text, template: text, note: text,
    parts: z.array(z.strictObject({ key: z.string().regex(/^[a-z]+$/), label: text, ideas: z.array(text).min(2).max(4) })).min(2).max(5),
  }),
  /* ---------- قدم‌های کد ---------- */
  z.strictObject({
    type: z.literal('learn'), ...web, text: shortText, code: text, output: z.string(), try: text,
    scene: z.array(frame).min(1), stdin: z.string().optional(),
    /** کد عمداً خراب است. output همان پیام خطاست، یا خالی اگر حلقه‌ی بی‌پایان است */
    broken: z.boolean().optional(),
  }),
  z.strictObject({
    type: z.literal('predict'), ...web, question: text, code: text, stdin: z.string().optional(),
    options,
    broken: z.boolean().optional(),
  }),
  z.strictObject({
    type: z.literal('fill'), ...web, question: text, code: text.includes('___'), choices: z.array(text).min(2).max(6),
    answer: z.array(text).min(1), output: z.string(), stdin: z.string().optional(), why: text.optional(),
  }),
  z.strictObject({
    type: z.literal('order'), ...web, question: text, lines: z.array(text).min(3).max(6), output: z.string(),
    /** خط‌هایی که جابه‌جا شدنشان با هم اشکالی ندارد؛ شماره از صفر */
    free: z.array(z.array(z.number().int())).optional(), stdin: z.string().optional(), why: text.optional(),
  }),
  z.strictObject({
    type: z.literal('fix'), ...web, question: text, code: text, solution: text, hints: z.array(text).min(1).max(3),
    checks: z.array(check).min(1), stdin: z.string().optional(),
  }),
  z.strictObject({
    type: z.literal('write'), ...web, question: text, starter: text, solution: text, hints: z.array(text).min(1).max(3),
    checks: z.array(check).min(1), stdin: z.string().optional(),
  }),
]);

export const lessonSchema = z.strictObject({
  id: z.string().regex(/^(cpp|html|php|js|ai)-\d\d-\d\d-[a-z-]+$/),
  track: z.enum(['cpp', 'html', 'php', 'js', 'ai']),
  title: text,
  minutes: z.number().min(2).max(5),
  /** وسیله‌ای که بعد از این درس به کافه اضافه می‌شود. مُهر کارت را همه‌ی درس‌ها دارند. */
  reward: z.strictObject({ item: text, name: text }).optional(),
  /** wordpress: توابع هوک و شورت‌کد وردپرس از قبل آماده باشند */
  frame: z.strictObject({ before: z.string(), after: z.string(), with: z.literal('wordpress').optional() }).default({ before: '', after: '' }),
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
export type PlaceIcon = z.infer<typeof place>;

/** تست «به کدوم حوزه می‌خوری؟»: src/content/fit.json */
export const fitSchema = z.strictObject({
  fields: z.array(z.strictObject({ id: text, name: text, nick: text, about: text, day: text, sign: text, start: text, then: text })),
  questions: z.array(z.strictObject({ question: text, options: z.array(z.strictObject({ text, icon: text, field: text })).length(3) })),
});
export type Fit = z.infer<typeof fitSchema>;

/** نقشه‌ی راه «چی ساختی؟»: src/content/road.json. هر ایستگاه وقتی می‌آید که همه‌ی شرط‌های when جور باشند. */
const when = z.record(z.string(), z.array(text).min(1));
export const roadSchema = z.strictObject({
  questions: z.array(z.strictObject({ id: text, question: text, options: z.array(z.strictObject({ id: text, text, icon: text })).min(2).max(4) })),
  stops: z.array(z.strictObject({ title: text, why: text, lesson: text, when })),
  notes: z.array(z.strictObject({ text, when })),
});
export type Road = z.infer<typeof roadSchema>;
