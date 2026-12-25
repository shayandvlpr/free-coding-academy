import { cpp } from '@codemirror/lang-cpp';
import { css } from '@codemirror/lang-css';
import { html } from '@codemirror/lang-html';
import { php } from '@codemirror/lang-php';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { highlightCode, tagHighlighter, tags as t } from '@lezer/highlight';
import type { CodeKind } from '../engines/index.ts';

const RULES = [
  { tag: [t.keyword, t.typeName, t.standard(t.name), t.controlKeyword, t.modifier, t.tagName], class: 'tok-keyword' },
  { tag: [t.string, t.special(t.string), t.character, t.escape], class: 'tok-string' },
  { tag: [t.number, t.bool, t.null, t.unit, t.color], class: 'tok-number' },
  { tag: [t.function(t.variableName), t.function(t.definition(t.variableName)), t.attributeName, t.className, t.labelName], class: 'tok-function' },
  { tag: [t.variableName, t.propertyName], class: 'tok-variable' },
  { tag: [t.comment, t.lineComment, t.blockComment], class: 'tok-comment' },
  { tag: [t.operator, t.arithmeticOperator, t.logicOperator, t.compareOperator, t.updateOperator, t.definitionOperator, t.bitwiseOperator, t.angleBracket], class: 'tok-operator' },
];

const support = { cpp: cpp(), php: php({ plain: true }), html: html({ autoCloseTags: false, matchClosingTags: false }), css: css() };
export const languageOf = (language: CodeKind) => support[language];
export const editorColors = syntaxHighlighting(HighlightStyle.define(RULES));

const colors = tagHighlighter(RULES);
export type Token = { text: string; className: string };

/** کد را به خط‌ها و تکه‌های رنگی تبدیل می‌کند، برای کدهای فقط‌خواندنی. */
export function tokenize(language: CodeKind, code: string): Token[][] {
  const lines: Token[][] = [[]];
  highlightCode(code, support[language].language.parser.parse(code), colors,
    (text, className) => lines.at(-1)!.push({ text, className }),
    () => lines.push([]));
  return lines;
}
