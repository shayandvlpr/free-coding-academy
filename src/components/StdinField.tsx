import { Thing } from './Icon.tsx';

/** چیزی که مشتری می‌گوید (stdin). بدون onChange فقط خواندنی است. */
export function StdinField({ value, onChange }: { value: string; onChange?: (value: string) => void }) {
  return (
    <label className="flex min-h-14 items-center gap-3 rounded-3xl bg-surface px-4 focus-within:ring-3 focus-within:ring-crema">
      <Thing name="person" />
      <span className="font-bold">مشتری می‌گه:</span>
      <input dir="ltr" inputMode="numeric" autoComplete="off" value={value} readOnly={!onChange} onChange={(e) => onChange?.(e.target.value)}
        className="min-w-0 flex-1 bg-transparent py-2 text-left font-mono text-lg font-bold !outline-none" />
    </label>
  );
}
