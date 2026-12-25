import { useState } from 'react';
import type { FriendlyError } from '../engines/errors.ts';
import { fa, Rich } from '../lib/text.tsx';

export function ErrorCard({ error }: { error: FriendlyError }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="a-rise rounded-3xl bg-bad-soft p-4">
      <p className="font-bold"><span className="text-bad">{error.line ? `خط ${fa(error.line)}: ` : ''}</span><Rich text={error.message} /></p>
      {error.raw && (
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="mt-1 min-h-11 rounded-xl text-sm font-bold text-bad underline decoration-dotted underline-offset-4 active:opacity-60">
          {open ? 'بستن متن اصلی' : 'متن اصلی خطا'}
        </button>
      )}
      {open && <pre dir="ltr" className="scroll-slim max-h-44 overflow-auto rounded-xl bg-surface p-3 text-left font-mono text-xs">{error.raw}</pre>}
    </div>
  );
}
