import { cpp } from '@codemirror/lang-cpp';
import { php } from '@codemirror/lang-php';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { highlightCode, tagHighlighter, tags as t } from '@lezer/highlight';
import type { Language } from '../engines/index.ts';

const RULES = [
  { tag: [t.keyword, t.typeName, t.standard(t.name), t.controlKeyword, t.modifier], class: 'tok-keyword' },
  { tag: [t.string, t.special(t.string), t.character, t.escape], class: 'tok-string' },
  { tag: [t.number, t.bool, t.null], class: 'tok-number' },
  { tag: [t.function(t.variableName), t.function(t.definition(t.variableName))], class: 'tok-function' },
  { tag: [t.variableName, t.propertyName], class: 'tok-variable' },
  { tag: [t.comment, t.lineComment, t.blockComment], class: 'tok-comment' },
  { tag: [t.operator, t.arithmeticOperator, t.logicOperator, t.compareOperator, t.updateOperator, t.definitionOperator, t.bitwiseOperator], class: 'tok-operator' },
];

const support = { cpp: cpp(), php: php({ plain: true }) };
export const languageOf = (language: Language) => support[language];
export const editorColors = syntaxHighlighting(HighlightStyle.define(RULES));

const colors = tagHighlighter(RULES);
export type Token = { text: string; className: string };

/** کد را به خط‌ها و تکه‌های رنگی تبدیل می‌کند، برای کدهای فقط‌خواندنی. */
export function tokenize(language: Language, code: string): Token[][] {
  const lines: Token[][] = [[]];
  highlightCode(code, support[language].language.parser.parse(code), colors,
    (text, className) => lines.at(-1)!.push({ text, className }),
    () => lines.push([]));
  return lines;
}
