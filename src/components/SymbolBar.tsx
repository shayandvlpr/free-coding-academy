import { useRef, useState } from 'react';
import type { CodeKind } from '../engines/index.ts';

const SYMBOLS: Partial<Record<CodeKind, string[]>> & { other: string[] } = {
  html: ['<', '>', '/', '=', '"', '-', '.', '#'],
  css: ['{', '}', ':', ';', '-', '#', '.', '(', ')', '@', '%'],
  other: ['$', ';', '"', '(', ')', '{', '}', '[', ']', '<', '>', '=', '+', '-', '*', '&', '|', '!', "'", '.'],
};

/** نمادهایی که تایپشان با کیبورد فارسی سخت است. فقط روی صفحه‌ی لمسی دیده می‌شود. */
export function SymbolBar({ kind, onPick }: { kind: CodeKind; onPick: (symbol: string) => void }) {
  return (
    <div dir="ltr" className="-mx-4 mb-3 flex gap-1.5 overflow-x-auto px-4 pb-1.5 [scrollbar-width:none]" role="toolbar" aria-label="نمادها">
      {(SYMBOLS[kind] ?? SYMBOLS.other).map((symbol) => (
        <button key={symbol} type="button" className="key key-screen h-11 min-w-11 shrink-0 !rounded-xl font-mono text-lg font-bold"
          onPointerDown={(e) => e.preventDefault() /* کیبورد باز بماند */} onClick={() => onPick(symbol)}>{symbol}</button>
      ))}
    </div>
  );
}

export function useSymbols() {
  const [focused, setFocused] = useState(false);
  const touch = useRef(matchMedia('(pointer: coarse)').matches || innerWidth < 640);
  return { visible: focused && touch.current, onFocus: setFocused };
}
