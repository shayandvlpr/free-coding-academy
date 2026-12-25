import type { ReactNode } from 'react';
import { Icon } from '../components/Icon.tsx';

export const Page = ({ title, children }: { title: string; children: ReactNode }) => (
  <main className="mx-auto flex max-w-xl flex-col gap-5 px-4 pb-12 pt-[max(.75rem,env(safe-area-inset-top))]">
    <header className="flex items-center gap-3 py-2">
      <a href="#/" aria-label="برگشت" className="grid size-11 place-items-center rounded-2xl bg-surface transition active:scale-95"><Icon name="back" /></a>
      <h1 className="text-2xl font-black">{title}</h1>
    </header>
    {children}
  </main>
);
