import { useEffect, useRef, useState } from 'react';
import { SITE } from '../config.ts';
import { TRACKS } from '../lessons/index.ts';
import type { Remote } from '../lib/remote.ts';

/** امضای سازنده: اسم، وقتی دیده شد، مثل ترمینال تایپ می‌شود. */
function MadeBy() {
  const chip = useRef<HTMLAnchorElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setSeen(true); observer.disconnect(); } });
    observer.observe(chip.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">توسعه‌یافته توسط
      <a ref={chip} href={SITE.author.url} target="_blank" rel="noopener" dir="ltr" aria-label={SITE.author.name} className={`made-by ${seen ? 'made-by-in' : ''}`}><i>&lt;</i><b>{SITE.author.name}</b><i>/&gt;</i><u /></a>
    </p>
  );
}

const Links = ({ title, items }: { title: string; items: (readonly [string, string] | false | '' | undefined)[] }) => (
  <nav aria-label={title}>
    <h2 className="mb-1 font-extrabold text-ink">{title}</h2>
    {items.map((item) => item && <a key={item[0]} href={item[0]} className="flex min-h-11 items-center rounded-xl transition hover:text-ink active:opacity-60">{item[1]}</a>)}
  </nav>
);

export const Footer = ({ remote }: { remote: Remote }) => (
  <footer className="mt-14 border-t border-line pt-10 text-[15px] text-muted">
    <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-[1.6fr_1fr_1fr]">
      <div className="col-span-2 sm:col-span-1">
        <p className="flex items-center gap-2 text-2xl font-black text-ink"><img src="./icon.svg" alt="" width="40" height="40" className="size-10" />{SITE.name}</p>
        <p className="mt-2 text-base">{SITE.slogan}</p>
      </div>
      <Links title="یادگیری" items={TRACKS.filter((t) => t.chapters.some((c) => c.lessons.length)).map((t) => [`#/map/${t.id}`, t.short] as const)} />
      <Links title="بیشتر" items={[remote.support && [remote.support, 'پشتیبانی'], ['#/licenses', 'مجوزها']]} />
    </div>
    <div className="mt-8 flex flex-col items-center gap-5 border-t border-line py-6 text-center text-sm sm:flex-row sm:justify-between sm:text-start">
      <p>© {new Date().toLocaleDateString('fa-IR', { year: 'numeric' })} {SITE.name}، رایگان و کد باز.
        {remote.home && <span className="block sm:inline"> از <a href={remote.home} className="inline-flex min-h-11 items-center font-bold text-ink active:opacity-60">{remote.homeName || 'سایت اصلی'}</a></span>}
      </p>
      <MadeBy />
    </div>
  </footer>
);
