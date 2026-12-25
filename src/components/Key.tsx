import type { ButtonHTMLAttributes } from 'react';
import { play } from '../lib/sound.ts';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'plain' | 'crema' | 'ok' | 'bad' | 'screen'; big?: boolean };

/** دکمه‌ای شبیه کلید کیبورد */
export function Key({ tone = 'plain', big, className = '', onClick, ...rest }: Props) {
  return (
    <button
      type="button"
      className={`key ${tone === 'plain' ? '' : `key-${tone}`} ${big ? 'min-h-14 px-6 text-lg font-extrabold' : 'min-h-11 px-4 font-bold'} inline-flex items-center justify-center gap-2 ${className}`}
      onClick={(event) => { play('tap'); onClick?.(event); }}
      {...rest}
    />
  );
}
