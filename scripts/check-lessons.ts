/**
 * کیفیت همه‌ی درس‌ها را با موتور واقعی بررسی می‌کند. یک ایراد = build رد.
 *   npm run check:lessons            همه
 *   npm run check:lessons -- php-01  فقط درس‌هایی که اسمشان با این شروع می‌شود
 */
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { z } from 'zod';
import { fitSchema, lessonSchema, roadSchema, type Lesson } from '../src/lessons/schema.ts';
import { fillBlanks, fits, frameOf, grade, hasError, isRightOrder, normalize, wrap } from '../src/lessons/grade.ts';
import { createHtmlEngine } from '../src/engines/html/page.ts';
import type { Engine } from '../src/engines/types.ts';
import { createNodeEngine } from './node-engine.ts';

const DIR = 'src/content/lessons';
const filter = process.argv[2] ?? '';
const problems: string[] = [];
let checked = 0;

const permutations = (items: number[]): number[][] =>
  items.length < 2 ? [items] : items.flatMap((x, i) => permutations(items.toSpliced(i, 1)).map((rest) => [x, ...rest]));

/** قدم‌های بدون کد: موتور لازم ندارند، ولی باید جور باشند. */
const CODELESS = ['tell', 'choose', 'sort', 'arrange', 'build'];
function checkCodeless(lesson: Lesson) {
  lesson.steps.forEach((step, i) => {
    const expect = (ok: boolean, message: string) => { checked++; if (!ok) problems.push(`${lesson.id} قدم ${i + 1} (${step.type}): ${message}`); };
    if (lesson.track === 'ai') expect(CODELESS.includes(step.type), 'دوره‌ی هوش مصنوعی نباید قدم کددار داشته باشد');
    if (step.type === 'tell') expect(step.scene.every((f) => f.say.length <= 90), 'یک جمله‌ی صحنه بلند است');
    if (step.type === 'sort') {
      expect([0, 1].every((b) => step.items.some((x) => x.to === b)), 'یکی از سبدها خالی می‌ماند');
      expect(step.items.some((x, n) => n > 0 && x.to !== step.items[n - 1].to), 'کارت‌ها پشت هم دسته شده‌اند');
    }
    if (step.type === 'arrange') expect(new Set(step.lines).size === step.lines.length, 'جمله‌ی تکراری');
    if (step.type === 'build') {
      const used = [...step.template.matchAll(/\{([a-z]+)\}/g)].map((m) => m[1]).sort();
      expect(used.join() === step.parts.map((x) => x.key).sort().join(), 'خانه‌های متن و سؤال‌ها یکی نیستند');
    }
  });
}

/** تست حوزه: هر دو حوزه باید دقیقاً به یک اندازه روبه‌روی هم قرار بگیرند تا تست طرفدار هیچ‌کدام نباشد. */
async function checkFit() {
  const { fields, questions } = fitSchema.parse(JSON.parse(await readFile('src/content/fit.json', 'utf8')));
  const meets: Record<string, number> = {};
  for (const q of questions) for (const a of q.options) for (const b of q.options) if (a.field < b.field) meets[`${a.field}-${b.field}`] = (meets[`${a.field}-${b.field}`] ?? 0) + 1;
  checked++;
  if (Object.keys(meets).length !== fields.length * (fields.length - 1) / 2 || new Set(Object.values(meets)).size !== 1) problems.push(`fit.json: تست عادلانه نیست ${JSON.stringify(meets)}`);
  for (const f of fields) if (!existsSync(`${DIR}/${f.start.split('-')[0]}/${f.start}.json`)) problems.push(`fit.json: درس ${f.start} پیدا نشد`);
}

/** نقشه‌ی راه: هر جوابی که کاربر بدهد باید یک راه کوتاه و یک نکته بگیرد. */
async function checkRoad() {
  const { questions, stops, notes } = roadSchema.parse(JSON.parse(await readFile('src/content/road.json', 'utf8')));
  let all: Record<string, string>[] = [{}];
  for (const q of questions) all = all.flatMap((a) => q.options.map((o) => ({ ...a, [q.id]: o.id })));
  for (const answers of all) {
    checked++;
    const road = stops.filter((s) => fits(s.when, answers)).length;
    if (road < 2 || road > 7) problems.push(`road.json: ${road} ایستگاه برای ${JSON.stringify(answers)}`);
    if (notes.filter((n) => fits(n.when, answers)).length !== 1) problems.push(`road.json: نکته برای ${JSON.stringify(answers)}`);
  }
  for (const { when } of [...stops, ...notes]) for (const [id, ids] of Object.entries(when)) {
    const options = questions.find((q) => q.id === id)?.options.map((o) => o.id) ?? [];
    if (!ids.every((x) => options.includes(x))) problems.push(`road.json: شرط ناشناخته ${id}: ${ids}`);
  }
  for (const s of stops) if (!existsSync(`${DIR}/ai/${s.lesson}.json`)) problems.push(`road.json: درس ${s.lesson} پیدا نشد`);
}

/** HTML و CSS چیزی چاپ نمی‌کنند؛ به‌جای خروجی، خود صفحه‌ها را با هم مقایسه می‌کنیم. */
async function checkPage(lesson: Lesson, engine: Engine) {
  await Promise.all(lesson.steps.map(async (step, i) => {
    const expect = (ok: boolean, message: string) => { checked++; if (!ok) problems.push(`${lesson.id} قدم ${i + 1} (${step.type}): ${message}`); };
    const frame = frameOf(lesson, step);
    const run = (code: string) => engine.run(wrap(frame, code));
    if (step.type === 'learn') {
      const result = await run(step.code);
      expect(!hasError(result), result.errors);
      expect(step.scene.every((f) => f.line <= step.code.split('\n').length), 'صحنه به خطی اشاره می‌کند که وجود ندارد');
      expect(step.scene.at(-1)!.line === step.code.split('\n').length, 'صحنه باید تا آخر کد برود');
    }
    if (step.type === 'predict') {
      const result = await run(step.code);
      expect(!hasError(result), result.errors);
      const views = await Promise.all(step.options.filter((o) => !o.correct).map((o) => (o.view ? run(o.view) : result)));
      expect(new Set([result, ...views].map((r) => r.output)).size === step.options.length, 'دو گزینه یک شکل دیده می‌شوند');
      expect(!step.options.find((o) => o.correct)!.view, 'گزینه‌ی درست نباید view داشته باشد');
    }
    if (step.type === 'fill') {
      const blanks = step.code.split('___').length - 1;
      expect(blanks === step.answer.length && step.answer.every((a) => step.choices.includes(a)), 'تعداد جای خالی و جواب جور نیست');
      const result = await run(fillBlanks(step.code, step.answer));
      expect(!hasError(result), result.errors);
      if (blanks === 1) for (const choice of step.choices.filter((c) => c !== step.answer[0])) {
        const other = await run(fillBlanks(step.code, [choice]));
        expect(hasError(other) || other.output !== result.output, `کارت «${choice}» هم درست درمی‌آید`);
      }
    }
    if (step.type === 'order') {
      const result = await run(step.lines.join('\n'));
      expect(!hasError(result), result.errors);
      for (const order of permutations(step.lines.map((_, n) => n))) {
        const other = await run(order.map((n) => step.lines[n]).join('\n'));
        const works = !hasError(other) && other.output === result.output;
        expect(works === isRightOrder(step, order), `ترتیب ${order.map((n) => n + 1)} ${works ? 'هم درست است ولی قبول نمی‌شود' : 'قبول می‌شود ولی غلط است'}`);
      }
    }
    if (step.type === 'fix' || step.type === 'write') {
      const right = await grade(engine, frame, step.solution, step.checks);
      expect(right.ok, `جواب خودمان رد شد: ${JSON.stringify(right)}`);
      expect(!(await grade(engine, frame, step.type === 'fix' ? step.code : step.starter, step.checks)).ok, 'کد اولیه بدون هیچ تغییری قبول شد');
    }
  }));
}

async function checkLesson(lesson: Lesson, engine: Engine) {
  await Promise.all(lesson.steps.map(async (step, i) => {
    const expect = (ok: boolean, message: string) => { checked++; if (!ok) problems.push(`${lesson.id} قدم ${i + 1} (${step.type}): ${message}`); };
    const frame = frameOf(lesson, step);
    const run = (code: string) => engine.run(wrap(frame, code), { stdin: 'stdin' in step ? step.stdin : undefined });
    const same = (r: { output: string }, text: string) => normalize(r.output) === normalize(text);

    if (step.type === 'learn') {
      const result = await run(step.code);
      if (step.broken) expect(step.output ? result.errors.includes(step.output) : result.timedOut, `خطای نوشته‌شده با خطای واقعی یکی نیست: ${result.errors}`);
      else expect(!hasError(result) && same(result, step.output), `خروجی واقعی: ${JSON.stringify(result.output)} ${result.errors}`);
      const lines = step.code.split('\n').length;
      expect(step.scene.every((f) => f.line <= lines), 'صحنه به خطی اشاره می‌کند که وجود ندارد');
      const printed = step.scene.map((f) => f.print ?? '').join('');
      expect(!!step.broken || normalize(printed) === normalize(step.output), `چاپ صحنه با خروجی یکی نیست: ${JSON.stringify(printed)}`);
    }
    if (step.type === 'predict') {
      const result = await run(step.code);
      const answer = step.options.find((o) => o.correct)!;
      if (step.broken) expect(hasError(result), 'این کد باید خطا بدهد ولی نداد');
      else {
        expect(!hasError(result) && same(result, answer.text), `خروجی واقعی: ${JSON.stringify(result.output)} ${result.errors}`);
        expect(step.options.every((o) => o.correct || !same(result, o.text)), 'یک گزینه‌ی غلط هم درست است');
      }
    }
    if (step.type === 'fill') {
      const blanks = step.code.split('___').length - 1;
      expect(blanks === step.answer.length && step.answer.every((a) => step.choices.includes(a)), 'تعداد جای خالی و جواب جور نیست');
      const result = await run(fillBlanks(step.code, step.answer));
      expect(!hasError(result) && same(result, step.output), `خروجی واقعی: ${JSON.stringify(result.output)} ${result.errors}`);
      if (blanks === 1) await Promise.all(step.choices.filter((c) => c !== step.answer[0]).map(async (choice) => {
        const other = await run(fillBlanks(step.code, [choice]));
        expect(hasError(other) || !same(other, step.output), `کارت «${choice}» هم درست درمی‌آید`);
      }));
    }
    if (step.type === 'order') {
      await Promise.all(permutations(step.lines.map((_, n) => n)).map(async (order) => {
        const result = await run(order.map((n) => step.lines[n]).join('\n'));
        const works = !hasError(result) && same(result, step.output);
        expect(works === isRightOrder(step, order), `ترتیب ${order.map((n) => n + 1)} ${works ? 'هم درست است ولی قبول نمی‌شود' : 'قبول می‌شود ولی غلط است'}`);
      }));
    }
    if (step.type === 'fix' || step.type === 'write') {
      const right = await grade(engine, frame, step.solution, step.checks, step.stdin);
      expect(right.ok, `جواب خودمان رد شد: ${JSON.stringify(right)}`);
      const first = await grade(engine, frame, step.type === 'fix' ? step.code : step.starter, step.checks, step.stdin);
      expect(!first.ok, 'کد اولیه بدون هیچ تغییری قبول شد');
      expect(!first.result.errors.includes('ENGINE'), first.result.errors);
    }
  }));
}

const files = (await readdir(DIR, { recursive: true })).filter((f) => f.endsWith('.json'));
const lessons: Lesson[] = [];
for (const file of files) {
  const parsed = lessonSchema.safeParse(JSON.parse(await readFile(`${DIR}/${file}`, 'utf8')));
  if (!parsed.success) problems.push(`${file}: ${z.prettifyError(parsed.error)}`);
  else if (!file.endsWith(`${parsed.data.id}.json`)) problems.push(`${file}: اسم فایل با id یکی نیست`);
  else if (parsed.data.id.startsWith(filter)) lessons.push(parsed.data);
}
// هر درسی که در نقشه آمده باید فایل داشته باشد
const tracks = JSON.parse(await readFile('src/content/tracks.json', 'utf8'));
for (const track of tracks) for (const chapter of track.chapters) for (const id of chapter.lessons) {
  if (!existsSync(`${DIR}/${track.id}/${id}.json`)) problems.push(`tracks.json: فایل ${id} پیدا نشد`);
}

const start = Date.now();
lessons.forEach(checkCodeless);
// جواب درست نباید همیشه یک جا باشد، وگرنه کاربر بدون خواندن می‌زند
for (const track of ['ai', 'html']) {
  const places = lessons.filter((l) => l.track === track).flatMap((l) => l.steps.flatMap((s) => (s.type === 'choose' || s.type === 'predict' ? [s.options.findIndex((o) => o.correct)] : [])));
  for (const place of new Set(places)) if (places.length > 9 && places.filter((p) => p === place).length > places.length / 2) problems.push(`دوره‌ی ${track}: بیشتر جواب‌های درست گزینه‌ی ${place + 1} هستند`);
}
const html = createHtmlEngine();
await Promise.all(lessons.filter((l) => l.track === 'html').map((lesson) => checkPage(lesson, html)));
if (!filter || filter === 'ai') await Promise.all([checkFit(), checkRoad()]);
await Promise.all((['cpp', 'php'] as const).map(async (language) => {
  const mine = lessons.filter((l) => l.track === language);
  if (!mine.length) return;
  const engine = await createNodeEngine(language, 4);
  await Promise.all(mine.map((lesson) => checkLesson(lesson, engine)));
  engine.close();
}));

if (problems.length) {
  console.error(`✗ ${problems.length} ایراد:\n` + problems.map((p) => '  - ' + p).join('\n'));
  process.exit(1);
}
console.log(`✓ ${lessons.length} درس، ${checked} بررسی، ${((Date.now() - start) / 1000).toFixed(1)} ثانیه`);
