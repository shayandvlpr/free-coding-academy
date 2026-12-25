import type { ReactNode } from 'react';

export const fa = (n: number) => n.toLocaleString('fa-IR');

/** تکه‌های انگلیسی و کد را داخل متن فارسی جدا می‌کند تا جهت و فونتشان درست باشد. */
export function Rich({ text }: { text: string }): ReactNode {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(/[\x20-\x7e]+/g)) {
    let start = match.index;
    let end = start + match[0].length;
    if (!/[A-Za-z$<>={};"*+\\]/.test(match[0])) continue;
    while (text[start] === ' ') start++;
    // نقطه‌ی آخر جمله‌ی قبل، جزو کد نیست
    if (start === match.index && /[.:,!?)]/.test(text[start])) { start++; while (text[start] === ' ') start++; }
    while (end > start && /[ .,!]/.test(text[end - 1]) && !text.slice(start, end).includes('"')) end--;
    while (end > start && text[end - 1] === ' ') end--;
    let piece = text.slice(start, end);
    if (/^\([\w$]+\)$/.test(piece)) { start++; end--; piece = piece.slice(1, -1); }
    // پرانتز فارسی که وسط کد باز یا بسته شده
    else if (piece.endsWith(')') && !piece.includes('(')) { end--; piece = piece.slice(0, -1); }
    else if (piece.startsWith('(') && !piece.includes(')')) { start++; piece = piece.slice(1); }
    if (!piece.trim()) continue;
    parts.push(text.slice(last, start), <bdi key={start} dir="ltr" className="code-chip">{piece}</bdi>);
    last = end;
  }
  parts.push(text.slice(last));
  return parts;
}
