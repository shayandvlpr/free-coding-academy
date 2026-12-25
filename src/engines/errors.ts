/**
 * ترجمه‌ی خطاها به فارسی ساده، فقط با الگو.
 * برای اضافه کردن خطای تازه یک خط به فهرست PHP_RULES یا CPP_RULES یا HTML_RULES اضافه کن.
 */
import type { Language } from './index.ts';
import { COLORS, PROPS, TAGS } from './html/page.ts';

export interface FriendlyError {
  message: string;
  /** شماره‌ی خط در کد خود کاربر، از ۱ */
  line?: number;
  raw: string;
}

type Rule = [
  pattern: RegExp,
  message: string | ((match: RegExpMatchArray, code: string) => string),
  /** عدد: جابه‌جایی خط. تابع: متنی که خطش را در کد کاربر پیدا کنیم */
  where?: number | ((match: RegExpMatchArray) => string),
];

const code = (text: string) => `«${text}»`;

/** فاصله‌ی دو کلمه: چند حرف باید عوض شود تا یکی شوند (جابه‌جایی دو حرف کنار هم = ۱). */
export function distance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

export function closest(word: string, candidates: string[]): string | undefined {
  const limit = word.length <= 3 ? 1 : 2;
  return [...new Set(candidates)]
    .filter((c) => c !== word)
    .map((c) => [c, distance(word.toLowerCase(), c.toLowerCase())] as const)
    .filter(([, d]) => d <= limit)
    .sort((a, b) => a[1] - b[1])[0]?.[0];
}

const guess = (word?: string) => (word ? ` منظورت ${code(word)} بود؟` : ' اسمش رو درست نوشتی؟');
const PHP_WORDS = ['echo', 'print', 'count', 'strlen', 'if', 'else', 'elseif', 'for', 'foreach', 'while', 'number_format', 'round', 'implode', 'array_sum', 'isset', 'empty', 'function', 'return'];

const PHP_RULES: Rule[] = [
  [/unexpected (?:token|identifier|variable|string content|double-quoted string|integer|single-quoted string)? ?"?([^\s,"]+)?"?.*expecting "?(?:,"? or "?;|;)/, 'احتمالاً آخر خط قبلی یه ; جا افتاده.', -1],
  [/Unclosed '(.)'/, (m) => `یه ${m[1]} باز کردی ولی نبستی.`],
  [/Unmatched '(.)'/, (m) => `یه ${m[1]} اضافه داری که جایی باز نشده.`],
  [/unexpected end of file.*(?:variable|quoted|string)|unterminated|syntax error, unexpected string content/, 'یه متن رو با " باز کردی ولی نبستی.'],
  [/unexpected end of file/, 'کد نصفه تموم شد. آخرش یه ; یا } کم نداره؟'],
  [/unexpected (?:token|variable|identifier|integer|string)? ?"(echo|print|if|for|foreach|while|\$\w+)"/, 'احتمالاً آخر خط قبلی یه ; جا افتاده.', -1],
  [/Undefined variable (\$\w+)/, (m, src) => `متغیری به اسم ${code(m[1])} نداریم.${guess(closest(m[1], src.match(/\$\w+/g) ?? []))}`],
  [/must be a valid callback, function "(\w+)" not found/, (m, src) => `تابعی به اسم ${code(m[1])} نساختی.${guess(closest(m[1], [...src.matchAll(/function\s+(\w+)/g)].map((f) => f[1])))}`, (m) => m[1]],
  [/Undefined constant "(\w+)"/, (m, src) => src.includes('$' + m[1])
    ? `قبل از ${code(m[1])} یه $ بذار. اسم متغیر توی PHP همیشه با $ شروع می‌شه.`
    : `${code(m[1])} رو نمی‌شناسم. اگه متنه، بذارش بین دو تا ". اگه متغیره، اولش $ بذار.`],
  [/Call to undefined function (\w+)\(\)/, (m, src) => `دستوری به اسم ${code(m[1])} نداریم.${guess(closest(m[1], [...PHP_WORDS, ...[...src.matchAll(/function\s+(\w+)/g)].map((f) => f[1])]))}`],
  [/Unsupported operand types: (?:string \+|\w+ \+ string)|A non-numeric value/, 'برای چسباندن متن در PHP از نقطه (.) استفاده کن، نه +'],
  [/Undefined array key "?([^"\n]+?)"?(?: in |$)/, (m) => `توی لیست چیزی با کلید ${code(m[1])} نیست.`],
  [/Division by zero|DivisionByZero/, 'تقسیم بر صفر نداریم! عدد پایین تقسیم رو نگاه کن.'],
  [/syntax error, unexpected (?:token |identifier |variable |integer |double-quoted string )?"?([^",\n]+)"?/, (m) => `اینجا انتظار ${code(m[1])} رو نداشتم. قبلش چیزی مثل ; یا . یا " جا نیفتاده؟`],
];

const CPP_RULES: Rule[] = [
  [/missing terminating '"' character/, 'یه متن رو با " باز کردی ولی نبستی.'],
  [/expected ';'/, 'آخر این خط یه ; کم داره.'],
  [/use of undeclared identifier '(\w+)'(?:; did you mean '(\w+)')?/, (m, src) => `${code(m[1])} رو نمی‌شناسم.${guess(m[2] ?? closest(m[1], [...(src.match(/\b[a-z]\w*/gi) ?? []).filter((w) => w !== m[1]), 'cout', 'cin', 'endl', 'getline']))}`],
  [/unknown type name '(\w+)'/, (m) => `${code(m[1])} نوع درستی نیست. منظورت ${code(closest(m[1], ['int', 'double', 'string', 'bool']) ?? 'int')} بود؟`],
  [/redefinition of '(\w+)'/, (m) => `${code(m[1])} رو قبلاً ساختی. دفعه‌ی دوم نوعش (مثل int) رو ننویس.`],
  [/cannot initialize a variable of type 'int' with|assigning to 'int' from incompatible type/, 'توی int فقط عدد جا می‌شه، نه متن. برای متن از string استفاده کن.'],
  [/cannot initialize a variable of type 'double' with/, 'توی double فقط عدد جا می‌شه، نه متن.'],
  [/no viable conversion from '(?:int|double)' to 'string'/, 'توی string فقط متن جا می‌شه. متن رو بین دو تا " بذار.'],
  [/character constant too long|multi-character character constant/, "متن رو بین دو تا \" بذار، نه '."],
  [/invalid operands to binary expression \('istream'/, 'جهت فلش cin برعکسه. باید >> باشه.'],
  [/invalid operands to binary expression \('ostream'/, 'جهت فلش cout برعکسه. باید << باشه.'],
  [/invalid operands to binary expression/, 'این دو تا رو نمی‌شه این‌جوری کنار هم گذاشت. بین تکه‌ها << گذاشتی؟'],
  [/extraneous closing brace|expected unqualified-id/, 'یه } اضافه داری.'],
  [/expected '\}'/, 'یه { باز کردی ولی نبستی.'],
  [/expected '\)'/, 'یه ( باز کردی ولی نبستی.'],
  [/expected expression/, 'این خط نصفه‌ست. یه چیزی وسطش جا افتاده.'],
  [/divide by zero/, 'تقسیم بر صفر نداریم! عدد پایین تقسیم رو نگاه کن.'],
  [/unreachable|out of bounds/, 'برنامه وسط کار ایستاد. تابعت return داره؟ شماره‌ی خونه‌ی لیست درسته؟'],
];

const HTML_RULES: Rule[] = [
  [/Unclosed element "(\S+)"/, (m) => `${code(`<${m[1]}>`)} رو باز کردی ولی نبستی. آخرش ${code(`</${m[1]}>`)} بذار.`],
  [/Stray end tag "(\S+)"/, (m) => `${code(`</${m[1]}>`)} داری، ولی جایی باز نشده. اسم برچسب اول و آخر یکیه؟`],
  [/Tag "(\S+)" is missing/, (m) => `برچسب ${code(`<${m[1]}`)} آخرش یه > کم داره.`],
  [/Unclosed quote/, 'یه " رو باز کردی ولی نبستی.'],
  [/Unknown tag "(\S+)"/, (m) => `برچسبی به اسم ${code(m[1])} نداریم.${guess(closest(m[1], [...TAGS]))}`],
  [/Element "(\S+)" not allowed in "p"/, (m) => `${code(`<${m[1]}>`)} توی ${code('<p>')} جا نمی‌شه. اول ${code('</p>')} رو بذار.`],
  [/Stray "<"/, 'یه < تنها داری. بعدش باید بدون فاصله اسم برچسب بیاد.'],
  [/Missing ";" after "(\S+)"/, (m) => `آخر خط ${code(m[1])} یه ; کم داره.`],
  [/Missing ":" after "(\S+)"/, (m) => `بین ${code(m[1])} و مقدارش یه : بذار.`],
  [/Unknown property "(\S+)"/, (m) => `CSS چیزی به اسم ${code(m[1])} نداره.${guess(closest(m[1], [...PROPS]))}`],
  [/Unknown color "(\S+)"/, (m) => `رنگی به اسم ${code(m[1])} نداریم.${guess(closest(m[1], [...COLORS]))}`],
  [/Bad hex color "(\S+)"/, (m) => `${code(m[1])} رنگ کاملی نیست. بعد از # باید ۳ یا ۶ تا رقم بیاد.`],
  [/Missing unit in/, 'عدد تنها کافی نیست. واحدش رو بچسبون بهش، مثلاً 20px.'],
  [/Unknown value "(\S+)" for "(\S+)"/, (m) => `${code(m[2])} مقداری به اسم ${code(m[1])} نداره. املاش رو نگاه کن.`],
  [/Empty value for "(\S+)"/, (m) => `جلوی ${code(m[1])} چیزی ننوشتی.`],
  [/Unclosed "\{"/, 'یه { باز کردی ولی نبستی.'],
  [/Extra "\}"/, 'یه } اضافه داری.'],
  [/Missing "\{" after "(.+)"/, (m) => `بعد از ${code(m[1])} یه { بذار.`],
  [/Missing selector/, 'قبل از { باید بگی کدوم برچسب. مثلاً h1 {'],
  [/Bad media query/, 'شرط اندازه‌ی صفحه این شکلیه: (max-width: 600px)'],
];
const RULES = { cpp: CPP_RULES, php: PHP_RULES, html: HTML_RULES };

const OTHER = 'یه جای کد اشتباه تایپی داره. خط رنگی رو با دقت نگاه کن.';

export function explain(language: Language, raw: string, userCode: string, linesBefore: number): FriendlyError {
  const lineCount = userCode.split('\n').length;
  const clamp = (line: number) => Math.min(Math.max(line, 1), lineCount);
  const trimmed = raw.trim();

  let text = trimmed;
  let line: number | undefined;
  if (language === 'cpp') {
    // متن با " باز و بسته‌نشده فقط warning است، ولی علت اصلی همان است.
    const found = trimmed.match(/main\.cpp:(\d+):\d+: (warning: missing terminating .*|(?:fatal )?error: .*)/);
    if (found) { text = found[2]; line = Number(found[1]); }
  } else if (language === 'html') {
    const found = trimmed.match(/^line (\d+): (.*)$/m);
    if (found) { text = found[2]; line = Number(found[1]); }
  } else {
    text = trimmed.split('\n').find((l) => /PHP|error|Warning/i.test(l)) ?? trimmed;
    const found = text.match(/ on line (\d+)/) ?? trimmed.match(/ on line (\d+)/) ?? text.match(/:(\d+)$/m);
    if (found) line = Number(found[1]);
  }

  for (const [pattern, message, where = 0] of RULES[language]) {
    const match = text.match(pattern);
    if (!match) continue;
    const shift = typeof where === 'number' ? where : 0;
    let at = line && line - linesBefore + shift;
    if (typeof where === 'function') at = userCode.split('\n').findIndex((l) => l.includes(where(match))) + 1 || undefined;
    // خط خالی یا توضیح نمی‌تواند ; کم داشته باشد؛ می‌رویم بالاتر
    if (at && shift) while (at > 1 && /^\s*(\/\/.*)?$/.test(userCode.split('\n')[at - 1] ?? '')) at--;
    return { message: typeof message === 'string' ? message : message(match, userCode), line: at && clamp(at), raw: trimmed };
  }
  return { message: OTHER, line: line && clamp(line - linesBefore), raw: trimmed };
}

export const ENDLESS = 'حلقه‌ات هیچ‌وقت تموم نمی‌شه. شرطش رو نگاه کن.';
