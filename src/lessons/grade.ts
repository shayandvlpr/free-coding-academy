import type { Engine, RunResult } from '../engines/types.ts';
import { MINI_WORDPRESS } from '../engines/php/miniWordpress.ts';
import { matchesPage, parsePage } from '../engines/html/page.ts';
import type { Check, Lesson, Step, StepOf } from './schema.ts';

/** فاصله‌ی آخر خط، رقم فارسی و ی/ک عربی نباید جواب درست را غلط کنند. */
export function normalize(text: string): string {
  return text
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\r/g, '')
    .split('\n').map((line) => line.trimEnd()).join('\n').trim();
}

/** کد کاربر + قاب قفل‌شده = برنامه‌ی کامل */
export function wrap(frame: Lesson['frame'], code: string): string {
  const before = frame.with === 'wordpress' ? frame.before.replace('<?php', () => `<?php ${MINI_WORDPRESS}`) : frame.before;
  return [before, code, frame.after].filter(Boolean).join('\n');
}
/** در درس‌های CSS، صفحه‌ی HTML آماده و قفل است و کاربر فقط داخل style می‌نویسد. */
export const frameOf = (lesson: Lesson, step: Step): Lesson['frame'] => ('page' in step && step.page ? { before: `${step.page}\n<style>`, after: '</style>' } : lesson.frame);
export const frameLines = (frame: Lesson['frame']) => (frame.before ? frame.before.split('\n').length : 0);

export function withoutComments(code: string): string {
  return code.replace(/"(?:\\.|[^"\\\n])*"|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (part) => (part[0] === '"' ? part : ''));
}

export function fillBlanks(code: string, answers: string[]): string {
  let i = 0;
  return code.replace(/___/g, () => answers[i++] ?? '___');
}

/** ترتیب درست است؟ خط‌های داخل یک گروه free می‌توانند جابه‌جا شوند. */
export function isRightOrder(step: Pick<StepOf<'order'>, 'lines' | 'free'>, order: number[]): boolean {
  const group = (line: number) => step.free?.findIndex((lines) => lines.includes(line)) ?? -1;
  return order.every((line, i) => line === i || step.lines[line] === step.lines[i] || (group(line) >= 0 && group(line) === group(i)));
}

/** warning در PHP برنامه را نگه نمی‌دارد، ولی برای ما یعنی یک جای کد اشکال دارد. */
export const hasError = (result: RunResult) => result.timedOut || result.errors.trim() !== '';

export type Grade =
  | { ok: true; result: RunResult }
  | { ok: false; result: RunResult; message?: string; expected?: string; hidden?: boolean };

export async function grade(
  engine: Engine, frame: Lesson['frame'], code: string, checks: Check[], stdin?: string,
): Promise<Grade> {
  const program = wrap(frame, code);
  const result = await engine.run(program, { stdin });
  if (hasError(result)) return { ok: false, result };
  for (const check of checks) {
    if (check.type === 'source') {
      if (!new RegExp(check.matches).test(withoutComments(code))) return { ok: false, result, message: check.message };
      continue;
    }
    if (check.type === 'page') {
      if (!matchesPage(parsePage(program), check)) return { ok: false, result, message: check.message };
      continue;
    }
    const hidden = check.stdin !== undefined && check.stdin !== stdin;
    const actual = hidden ? await engine.run(program, { stdin: check.stdin }) : result;
    if (hasError(actual) || normalize(actual.output) !== normalize(check.equals)) {
      return { ok: false, result, expected: check.equals, hidden };
    }
  }
  return { ok: true, result };
}

/** نقشه‌ی راه: آیا همه‌ی شرط‌های این ایستگاه با جواب‌های کاربر جور است؟ */
export const fits = (rule: Record<string, string[]>, answers: Record<string, string>) => Object.entries(rule).every(([q, ids]) => ids.includes(answers[q]));
