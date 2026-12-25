/**
 * یک مدل کوچک از صفحه: برچسب‌ها، قانون‌های CSS و اشتباه‌های رایج تازه‌کارها.
 * مرورگر HTML خراب را بی‌صدا درست می‌کند؛ اینجا همان اشتباه‌ها را پیدا می‌کنیم تا بشود به فارسی گفت.
 * خود صفحه را مرورگر می‌کشد (src/components/Preview.tsx). این فایل فقط برای بررسی جواب است و در Node هم اجرا می‌شود.
 */
import type { Engine } from '../types.ts';

export type El = { tag: string; attrs: Record<string, string>; kids: (El | string)[]; parent: El | null; line: number };
type Style = Record<string, string>;
type Rule = { selector: string; media: string; style: Style };
export type Page = { root: El; rules: Rule[]; errors: string[] };

const words = (list: string) => new Set(list.split(' '));
const VOID = words('br hr img input link meta');
export const TAGS = words('html head body title style script meta link header main footer nav section article aside div span h1 h2 h3 h4 h5 h6 p a b i strong em small mark br hr img picture figure figcaption video audio iframe svg ul ol li dl dt dd table thead tbody tr th td form label input button select option textarea fieldset legend details summary time blockquote code pre');
const NOT_IN_P = words('div p h1 h2 h3 h4 ul ol li header main footer section form table hr');

export const PROPS = words('color background background-color font-size font-weight font-family text-align text-decoration line-height list-style padding padding-top padding-bottom padding-left padding-right margin margin-top margin-bottom margin-left margin-right border border-top border-bottom border-left border-right border-color border-width border-style border-radius width max-width min-width height max-height min-height box-shadow display gap justify-content align-items flex flex-wrap flex-direction grid-template-columns cursor opacity transform transition box-sizing direction');
export const COLORS = words('black white gray grey silver red maroon brown orange gold yellow olive lime green teal cyan aqua blue navy purple violet magenta fuchsia pink tomato coral crimson salmon chocolate sienna tan beige ivory linen wheat khaki orchid plum lavender indigo turquoise skyblue steelblue royalblue seagreen darkgreen lightgreen lightblue lightgray lightgrey darkgray darkred darkblue darkorange hotpink deeppink snow mintcream honeydew seashell oldlace cornsilk bisque peachpuff moccasin peru saddlebrown whitesmoke gainsboro transparent currentcolor inherit');
const KEYWORDS: Record<string, Set<string>> = {
  'text-align': words('left right center start end justify'),
  'text-decoration': words('none underline line-through overline'),
  'font-weight': words('normal bold bolder lighter'),
  'list-style': words('none disc circle square decimal'),
  display: words('block inline inline-block flex grid none'),
  'flex-direction': words('row column row-reverse column-reverse'),
  'flex-wrap': words('wrap nowrap'),
  'justify-content': words('center start end flex-start flex-end space-between space-around space-evenly'),
  'align-items': words('center start end flex-start flex-end stretch baseline'),
  cursor: words('pointer default text move'),
};
const LENGTH = /^(font-size|padding|margin|gap|width|(max|min)-(width|height)|height|border-radius)/;
/** مرورگر خیلی بیشتر از فهرست ما بلد است؛ اگر او قبول دارد، ما هم ایراد نمی‌گیریم. */
const browserKnows = (prop: string, value: string) => typeof CSS !== 'undefined' && CSS.supports(prop, value);

const lineAt = (text: string, index: number) => text.slice(0, index).split('\n').length;

/* ---------- CSS ---------- */

function parseStyle(body: string, line: number, errors: string[]): Style {
  const style: Style = {};
  let at = 0;
  for (const part of body.split(';')) {
    const start = line + lineAt(body, at + part.length - part.trimStart().length) - 1;
    at += part.length + 1;
    const text = part.trim();
    if (!text) continue;
    const [, name, raw] = text.match(/^([\w-]+)\s*:\s*([\s\S]*)$/) ?? [];
    if (!name) { errors.push(`line ${start}: Missing ":" after "${text.split(/\s/)[0]}"`); continue; }
    if (/\n\s*[\w-]+\s*:/.test(raw)) { errors.push(`line ${start}: Missing ";" after "${name}"`); continue; }
    const prop = name.toLowerCase(), value = raw.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!value) errors.push(`line ${start}: Empty value for "${prop}"`);
    else if (!PROPS.has(prop) && !browserKnows(prop, 'initial')) errors.push(`line ${start}: Unknown property "${prop}"`);
    else if (LENGTH.test(prop) && /(^|\s)[1-9][\d.]*(\s|$)/.test(value)) errors.push(`line ${start}: Missing unit in "${value}"`);
    else if (/^(color|background(-color)?|border-color)$/.test(prop) && /^[a-z]+$/.test(value) && !COLORS.has(value) && !browserKnows('color', value)) errors.push(`line ${start}: Unknown color "${value}"`);
    else if (/color|background/.test(prop) && /^#/.test(value) && !/^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/.test(value)) errors.push(`line ${start}: Bad hex color "${value}"`);
    else if (KEYWORDS[prop] && /^[a-z-]+$/.test(value) && !KEYWORDS[prop].has(value) && !browserKnows(prop, value)) errors.push(`line ${start}: Unknown value "${value}" for "${prop}"`);
    put(style, prop, value);
  }
  return style;
}

/** background و background-color برای ما یکی هستند. */
function put(style: Style, prop: string, value: string) { style[prop === 'background-color' ? 'background' : prop] = value; }

function parseCss(css: string, line: number, media: string, rules: Rule[], errors: string[]) {
  let at = 0;
  while (at < css.length) {
    const open = css.indexOf('{', at);
    const head = css.slice(at, open < 0 ? css.length : open);
    const start = line + lineAt(css, at + head.length - head.trimStart().length) - 1;
    const selector = head.trim();
    if (/^[^}]*:[^}]*}/.test(selector)) { errors.push(`line ${start}: Missing "{" after "${selector.split('\n')[0].trim()}"`); return; }
    if (selector.includes('}')) { errors.push(`line ${line + lineAt(css, css.indexOf('}', at)) - 1}: Extra "}"`); return; }
    if (open < 0) { if (selector) errors.push(`line ${start}: Missing "{" after "${selector.split('\n')[0]}"`); return; }
    if (!selector) { errors.push(`line ${start}: Missing selector`); return; }
    const isMedia = selector.startsWith('@media');
    let depth = 1, end = open + 1;
    for (; end < css.length && depth; end++) {
      if (css[end] === '{') { if (!isMedia) break; depth++; }
      if (css[end] === '}') depth--;
    }
    if (depth) { errors.push(`line ${start}: Unclosed "{" of "${selector}"`); return; }
    const body = css.slice(open + 1, end - 1), bodyLine = line + lineAt(css, open) - 1;
    if (isMedia) {
      if (!/\((max|min)-width\s*:\s*\d+px\)/.test(selector)) errors.push(`line ${start}: Bad media query`);
      parseCss(body, bodyLine, selector, rules, errors);
    } else rules.push({ selector, media, style: parseStyle(body, bodyLine, errors) });
    at = end;
  }
}

/* ---------- HTML ---------- */

const TOKEN = /<!--[\s\S]*?(?:-->|$)|<!doctype[^>]*>|<\/([a-z][\w-]*)\s*(>?)|<([a-z][\w-]*)((?:\s+[^\s=<>"'/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'<>]+))?)*)\s*\/?(>?)|[^<]+|</gi;

export function parsePage(code: string): Page {
  const root: El = { tag: /<body[\s>]/i.test(code) ? '#root' : 'body', attrs: {}, kids: [], parent: null, line: 1 };
  const page: Page = { root, rules: [], errors: [] };
  const error = (line: number, text: string) => page.errors.push(`line ${line}: ${text}`);
  let here = root;
  TOKEN.lastIndex = 0;
  for (let m = TOKEN.exec(code); m; m = TOKEN.exec(code)) {
    const line = lineAt(code, m.index);
    if (m[1]) { // برچسب بسته
      const tag = m[1].toLowerCase();
      if (!m[2]) error(line, `Tag "/${tag}" is missing ">"`);
      let match: El | null = here;
      while (match && match.tag !== tag) match = match.parent;
      if (!match) { error(line, `Stray end tag "${tag}"`); continue; }
      for (; here !== match; here = here.parent!) error(here.line, `Unclosed element "${here.tag}"`);
      here = match.parent!;
    } else if (m[3]) { // برچسب باز
      const tag = m[3].toLowerCase();
      if (!m[5]) {
        const rest = code.slice(TOKEN.lastIndex).match(/^[^<\n]*/)![0];
        error(line, /["']/.test(rest) || (m[4].match(/"/g)?.length ?? 0) % 2 || /\n/.test(m[4]) ? `Unclosed quote in "${tag}"` : `Tag "${tag}" is missing ">"`);
      }
      if (!TAGS.has(tag)) error(line, `Unknown tag "${tag}"`);
      if (here.tag === 'p' && NOT_IN_P.has(tag)) error(line, `Element "${tag}" not allowed in "p"`);
      const attrs: Record<string, string> = {};
      for (const a of m[4].matchAll(/([^\s=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|(\S+)))?/g)) attrs[a[1].toLowerCase()] = a[2] ?? a[3] ?? a[4] ?? '';
      const el: El = { tag, attrs, kids: [], parent: here, line };
      here.kids.push(el);
      if (VOID.has(tag)) continue;
      if (tag === 'style' && m[5]) {
        const from = TOKEN.lastIndex, end = code.indexOf('</style', from);
        const css = code.slice(from, end < 0 ? code.length : end).replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));
        parseCss(css, lineAt(code, from), '', page.rules, page.errors);
        TOKEN.lastIndex = end < 0 ? code.length : end;
      }
      here = el;
    } else if (m[0] === '<') error(line, 'Stray "<"');
    else if (!m[0].startsWith('<!')) here.kids.push(m[0]);
  }
  for (; here !== root; here = here.parent!) error(here.line, `Unclosed element "${here.tag}"`);
  return page;
}

/* ---------- پیدا کردن عنصر و ظاهرش ---------- */

export const elements = (el: El): El[] => el.kids.flatMap((k) => (typeof k === 'string' ? [] : [k, ...elements(k)]));
export const textOf = (el: El): string => el.kids.map((k) => (typeof k === 'string' ? k : textOf(k))).join('').replace(/\s+/g, ' ').trim();

function matchesOne(el: El, part: string, hover: boolean) {
  if (!/^(\*|[a-z][\w-]*)?([.#:][\w-]+)*$/i.test(part)) return false;
  return (part.match(/[.#:]?[\w-]+|\*/g) ?? []).every((x) => x === '*' ? true
    : x[0] === '.' ? (el.attrs.class ?? '').split(/\s+/).includes(x.slice(1))
    : x[0] === '#' ? el.attrs.id === x.slice(1)
    : x[0] === ':' ? hover && x === ':hover' : el.tag === x.toLowerCase());
}
/** انتخابگرهای ساده: tag، .class، #id، فاصله و > */
function matches(el: El, selector: string, hover = false): boolean {
  const parts = selector.trim().replace(/\s*>\s*/g, ' > ').split(/\s+/);
  const last = parts.pop()!;
  if (!matchesOne(el, last, hover)) return false;
  if (!parts.length) return true;
  const direct = parts.at(-1) === '>';
  const rest = (direct ? parts.slice(0, -1) : parts).join(' ');
  for (let up = el.parent; up; up = direct ? null : up.parent) if (matches(up, rest, hover)) return true;
  return false;
}
const weight = (selector: string) => (selector.match(/#/g)?.length ?? 0) * 10000 + (selector.match(/[.:]/g)?.length ?? 0) * 100 + (selector.match(/(^|[\s>])[a-z]/gi)?.length ?? 0);
const fitsWidth = (media: string, width: number) => [...media.matchAll(/\((max|min)-width\s*:\s*(\d+)px\)/g)].every(([, side, px]) => (side === 'max' ? width <= +px : width >= +px));

const INHERITED = ['color', 'text-align', 'line-height', 'font-family', 'direction'];
const OWN_COLOR = words('a button input select textarea');

export function styleOf(page: Page, el: El, width = 360, hover = false): Style {
  const found = page.rules.flatMap((rule) => (fitsWidth(rule.media, width) ? rule.selector.split(',').filter((s) => matches(el, s, hover)).map((s) => ({ rule, weight: weight(s) })) : []));
  const style: Style = {};
  if (el.parent) {
    const up = styleOf(page, el.parent, width, hover);
    for (const prop of INHERITED) if (up[prop] && !(OWN_COLOR.has(el.tag) && prop !== 'direction')) style[prop] = up[prop];
  }
  for (const { rule } of found.sort((a, b) => a.weight - b.weight)) Object.assign(style, rule.style);
  if (el.attrs.style) Object.assign(style, parseStyle(el.attrs.style, 1, []));
  return style;
}

export type PageCheck = { find: string; count?: number; text?: string; attr?: Record<string, string>; style?: Record<string, string>; width?: number; hover?: true };
/** آیا صفحه چیزی را که خواستیم دارد؟ همه‌ی الگوها regex هستند. */
export function matchesPage(page: Page, check: PageCheck): boolean {
  const all = [page.root, ...elements(page.root)].filter((el) => check.find.split(',').some((s) => matches(el, s)));
  const good = all.filter((el) => {
    const style = check.style ? styleOf(page, el, check.width, check.hover) : {};
    return (!check.text || new RegExp(check.text).test(textOf(el)))
      && Object.entries(check.attr ?? {}).every(([name, pattern]) => name in el.attrs && new RegExp(pattern).test(el.attrs[name]))
      && Object.entries(check.style ?? {}).every(([prop, pattern]) => new RegExp(pattern).test(style[prop] ?? ''));
  });
  return check.count === undefined ? good.length > 0 : good.length === check.count;
}

/** متن یکتای یک صفحه: دو کد با یک نتیجه، یک متن می‌دهند. اسم کلاس مهم نیست، ظاهرش مهم است. */
export function describe(page: Page): string {
  const lines: string[] = [];
  const show = (style: Style) => Object.entries(style).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => `${k}:${v}`).join(';');
  (function walk(el: El, depth: number) {
    const attrs = Object.entries(el.attrs).filter(([k]) => k !== 'class' && k !== 'style').sort().map(([k, v]) => ` ${k}="${v}"`).join('');
    const looks = [styleOf(page, el), styleOf(page, el, 1000), styleOf(page, el, 360, true)].map(show);
    lines.push(`${'  '.repeat(depth)}${el.tag}${attrs}${looks.some(Boolean) ? ` {${looks[0]}|${looks[1]}|${looks[2]}}` : ''}`);
    for (const kid of el.kids) {
      if (typeof kid !== 'string') walk(kid, depth + 1);
      else if (kid.trim()) lines.push(`${'  '.repeat(depth + 1)}"${kid.trim().replace(/\s+/g, ' ')}"`);
    }
  })(page.root, 0);
  return lines.join('\n');
}

/** چیزی برای دانلود ندارد؛ فقط صفحه را می‌خواند. */
export const createHtmlEngine = (): Engine => ({
  prepare: async (onProgress) => onProgress(100),
  run: async (code) => {
    const page = parsePage(code);
    return { output: describe(page), errors: page.errors.join('\n'), timedOut: false };
  },
});
