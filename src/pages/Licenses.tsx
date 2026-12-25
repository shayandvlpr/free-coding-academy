import { SITE } from '../config.ts';
import { Page } from './Page.tsx';

const LIBRARIES = [
  ['PHP و @php-wasm', 'GPL-2.0-or-later', 'https://github.com/WordPress/wordpress-playground'],
  ['browsercc', 'MIT', 'https://github.com/BertalanD/browsercc'],
  ['Clang / LLVM', 'Apache-2.0 WITH LLVM-exception', 'https://llvm.org'],
  ['wasi-libc', 'MIT / Apache-2.0', 'https://github.com/WebAssembly/wasi-libc'],
  ['browser_wasi_shim', 'MIT / Apache-2.0', 'https://github.com/bjorn3/browser_wasi_shim'],
  ['React', 'MIT', 'https://react.dev'],
  ['CodeMirror', 'MIT', 'https://codemirror.net'],
  ['Zod', 'MIT', 'https://zod.dev'],
  ['Tailwind CSS', 'MIT', 'https://tailwindcss.com'],
  ['Vazirmatn', 'OFL-1.1', 'https://github.com/rastikerdar/vazirmatn'],
  ['JetBrains Mono', 'OFL-1.1', 'https://github.com/JetBrains/JetBrainsMono'],
];

export const Licenses = () => (
  <Page title="مجوزها">
    <p>{SITE.name} نرم‌افزار آزاده و با مجوز <bdi className="code-chip">GPL-2.0-or-later</bdi> منتشر می‌شه. <a className="font-bold text-crema-text underline decoration-dotted underline-offset-4" href={SITE.source}>کدش اینجاست</a>.</p>
    <div className="rounded-3xl bg-surface">
      {LIBRARIES.map(([name, license, url]) => (
        <a key={name} href={url} className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 border-line px-5 py-2 not-last:border-b active:bg-raised">
          <span className="font-bold"><bdi>{name}</bdi></span><bdi dir="ltr" className="font-mono text-sm text-muted">{license}</bdi>
        </a>
      ))}
    </div>
  </Page>
);
