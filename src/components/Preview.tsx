import { useEffect, useRef, useState } from 'react';
import fontUrl from '../fonts/vazirmatn.woff2?url';

/** عکس‌های آماده‌ی درس‌ها. اسم دیگری بنویسی، مثل سایت واقعی عکس نمی‌آید و alt دیده می‌شود. */
const cup = '<path d="M118 62h16a19 19 0 0 1 0 38h-20" fill="none" stroke="#fff" stroke-width="11"/><path d="M40 50h82v36a34 34 0 0 1-34 34H74a34 34 0 0 1-34-34z" fill="#fff"/>';
const PICTURES: Record<string, string> = {
  coffee: `<rect width="180" height="130" fill="#8a4a12"/>${cup}<path d="M49 57h64v8q-32 11-64 0z" fill="#5c2f12"/><path d="M66 40c-7-9 7-12 0-23M92 40c-7-9 7-12 0-23" fill="none" stroke="#ffd9b0" stroke-width="5" stroke-linecap="round"/>`,
  tea: `<rect width="180" height="130" fill="#1c8f5f"/>${cup}<path d="M49 57h64v8q-32 11-64 0z" fill="#e0703a"/><path d="M96 50v34M89 84h14v14H89z" fill="#ffd25e" stroke="#ffd25e" stroke-width="2"/>`,
  cake: '<rect width="180" height="130" fill="#ff9db3"/><path d="M36 104V66l108-24v62z" fill="#ffe9c9"/><path d="M36 66l108-24v16L36 82z" fill="#fff"/><path d="M36 92l108-12v8L36 100z" fill="#e0355b"/><circle cx="104" cy="38" r="11" fill="#e0355b"/>',
  cafe: '<rect width="180" height="130" fill="#7fb0ff"/><path d="M30 52h120v64H30z" fill="#fff4e2"/><path d="M24 34h132l8 24H16z" fill="#ffa24a"/><path d="M50 34h26v24H46zM104 34h26l4 24h-26z" fill="#fff"/><path d="M48 70h38v28H48z" fill="#bfd6ff"/><path d="M104 70h28v46h-28z" fill="#8f5c38"/>',
};
const picture = (name: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 130" width="180" height="130">${PICTURES[name]}</svg>`)}`;
const withPictures = (html: string) => html.replace(/(<img\b[^>]*?\ssrc\s*=\s*["']?)(coffee|tea|cake|cafe)\.(?:jpg|png)/gi, (_, start: string, name: string) => start + picture(name.toLowerCase()));

/**
 * پوسته‌ی پیش‌نمایش. کد کاربر با پیام می‌آید و فقط داخل همین iframe قفل‌شده دیده می‌شود:
 * نه به صفحه‌ی ما دسترسی دارد، نه به اینترنت، نه اسکریپتش اجرا می‌شود (فقط اسکریپت خود ما nonce دارد).
 */
const NONCE = Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16)).join('');
const SHELL = `<!doctype html><html dir="rtl" lang="fa"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'nonce-${NONCE}'; base-uri 'none'; form-action 'none'">
<style>@layer base { :root { font: 17px/1.7 Vazirmatn, Tahoma, sans-serif; color: #1c1e42; background: #fff; color-scheme: light; -webkit-tap-highlight-color: transparent; scrollbar-width: thin; }
body { margin: 0; padding: 14px; overflow-wrap: anywhere; } * { box-sizing: border-box; } img { max-width: 100%; } button, input, select, textarea { font: inherit; }
@media (prefers-reduced-motion: no-preference) { .soft * { transition: color .4s, background .4s, font-size .4s, padding .4s, margin .4s, border .4s, border-radius .4s, box-shadow .4s, max-width .4s; } } }</style></head><body></body>
<script nonce="${NONCE}">
let last; const css = document.createElement('style'); document.head.append(css);
const tell = () => parent.postMessage({ height: Math.ceil(document.documentElement.getBoundingClientRect().height) }, '*');
addEventListener('message', (e) => {
  if (e.source !== parent) return;
  if (e.data.font) { const f = new FontFace('Vazirmatn', e.data.font, { weight: '100 900' }); f.load().then(() => { document.fonts.add(f); tell(); }); return; }
  if (e.data.html !== last) { document.body.innerHTML = last = e.data.html; document.body.classList.remove('soft'); void document.body.offsetWidth; }
  document.body.classList.toggle('soft', !!e.data.css); css.textContent = e.data.css; tell();
});
addEventListener('click', (e) => { if (e.target.closest?.('a')) e.preventDefault(); });
addEventListener('submit', (e) => e.preventDefault());
new ResizeObserver(tell).observe(document.documentElement);
</script></html>`;

let font: Promise<ArrayBuffer> | undefined;
const loadFont = () => (font ??= fetch(fontUrl).then((r) => r.arrayBuffer()));

type Props = {
  /** کد HTML. در درس‌های CSS صفحه‌ی آماده است */
  html: string; css?: string;
  /** نتیجه‌ای که باید به آن برسد */
  goal?: { html: string; css?: string };
  /** دکمه‌ی گوشی/کامپیوتر */
  wide?: boolean;
  /** فقط عکس، بدون نوار بالا؛ برای گزینه‌ها */
  bare?: boolean;
};

const DESKTOP = 820;

/** پیش‌نمایش زنده‌ی صفحه‌ای که کاربر می‌سازد. */
export function Preview({ html, css = '', goal, wide, bare }: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [height, setHeight] = useState(0);
  const [room, setRoom] = useState(340);
  const [desktop, setDesktop] = useState(!!wide && !goal); // تمرین‌ها روی گوشی شروع می‌شوند
  const [target, setTarget] = useState(false);
  const shown = target && goal ? goal : { html, css };

  useEffect(() => {
    const listen = (e: MessageEvent) => { if (e.source === frame.current?.contentWindow && typeof e.data?.height === 'number') setHeight(e.data.height); };
    addEventListener('message', listen);
    const size = new ResizeObserver(([entry]) => setRoom(entry.contentRect.width));
    size.observe(box.current!);
    return () => { removeEventListener('message', listen); size.disconnect(); };
  }, []);

  useEffect(() => {
    if (ready) frame.current?.contentWindow?.postMessage({ html: withPictures(shown.html), css: shown.css ?? '' }, '*');
  }, [ready, shown.html, shown.css]);

  function start() {
    setReady(true);
    loadFont().then((data) => frame.current?.contentWindow?.postMessage({ font: data }, '*')).catch(() => {}); // بدون فونت هم کار می‌کند
  }

  const width = wide && desktop ? DESKTOP : room;
  const scale = Math.min(1, room / width);
  const tall = Math.min(Math.max(height, bare ? 48 : 96), (bare ? 170 : 380) / scale);
  const tab = (on: boolean, label: string, click: () => void) => (
    <button type="button" aria-pressed={on} onClick={click} className={`min-h-9 whitespace-nowrap rounded-xl px-2.5 text-sm font-bold transition active:scale-95 ${on ? 'bg-surface text-ink shadow-sm' : 'text-muted'}`}>{label}</button>
  );

  return (
    <div className={`overflow-hidden bg-white ${bare ? 'pointer-events-none w-full self-stretch rounded-xl' : 'rounded-[20px] shadow-[0_0_0_1.5px_var(--line)]'}`} inert={bare}>
      {!bare && (
        <div className="flex min-h-11 items-center gap-2 bg-raised px-3 py-1 text-ink">
          {goal ? <div className="flex gap-1">{tab(!target, 'صفحه‌ی تو', () => setTarget(false))}{tab(target, 'هدف', () => setTarget(true))}</div>
            : <span className="text-sm font-bold text-muted">صفحه‌ی تو</span>}
          {wide ? <div className="ms-auto flex gap-1">{tab(!desktop, 'گوشی', () => setDesktop(false))}{tab(desktop, 'کامپیوتر', () => setDesktop(true))}</div>
            : <bdi dir="ltr" className="ms-auto truncate rounded-full bg-surface px-3 text-xs leading-6 text-muted">cafe.test</bdi>}
        </div>
      )}
      <div ref={box} dir="ltr" className="relative w-full overflow-hidden transition-[height] duration-300" style={{ height: tall * scale }}>
        <iframe ref={frame} title="پیش‌نمایش صفحه" sandbox="allow-scripts" srcDoc={SHELL} onLoad={start} tabIndex={bare ? -1 : 0} scrolling={bare ? 'no' : undefined}
          className="absolute left-0 top-0 origin-top-left border-0 bg-white" style={{ width, height: tall, transform: scale < 1 ? `scale(${scale})` : undefined }} />
      </div>
    </div>
  );
}
