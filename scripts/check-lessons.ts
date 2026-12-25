/**
 * کیفیت همه‌ی درس‌ها را با موتور واقعی بررسی می‌کند. یک ایراد = build رد.
 *   npm run check:lessons            همه
 *   npm run check:lessons -- php-01  فقط درس‌هایی که اسمشان با این شروع می‌شود
 */
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { z } from 'zod';
import { lessonSchema, type Lesson } from '../src/lessons/schema.ts';
import { fillBlanks, grade, hasError, isRightOrder, normalize, wrap } from '../src/lessons/grade.ts';
import type { Engine } from '../src/engines/types.ts';
import { createNodeEngine } from './node-engine.ts';

const DIR = 'src/content/lessons';
const filter = process.argv[2] ?? '';
const problems: string[] = [];
let checked = 0;

const permutations = (items: number[]): number[][] =>
  items.length < 2 ? [items] : items.flatMap((x, i) => permutations(items.toSpliced(i, 1)).map((rest) => [x, ...rest]));

async function checkLesson(lesson: Lesson, engine: Engine) {
  const { frame } = lesson;
  await Promise.all(lesson.steps.map(async (step, i) => {
    const expect = (ok: boolean, message: string) => { checked++; if (!ok) problems.push(`${lesson.id} قدم ${i + 1} (${step.type}): ${message}`); };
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
