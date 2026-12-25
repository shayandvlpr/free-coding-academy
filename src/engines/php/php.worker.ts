import { getPHPLoaderModule } from '@php-wasm/web-8-4';
import { download } from '../download.ts';
import { bootPhp, runPhp } from './runtime.ts';

const engine = (async () => {
  const loader = await getPHPLoaderModule();
  let last = -1;
  const file = await download(new URL(loader.dependencyFilename, self.location.href).href, loader.dependenciesTotalSize, (bytes) => {
    const percent = Math.min(99, Math.floor((100 * bytes) / loader.dependenciesTotalSize));
    if (percent !== last) postMessage({ percent: (last = percent) });
  });
  return { loader, module: await WebAssembly.compile(file) };
})();
const boot = async () => {
  const { loader, module } = await engine;
  return bootPhp(loader, module);
};

let next = boot(); // نمونه‌ی بعدی همیشه از قبل آماده است
next.then(() => postMessage({ ready: true }), (error) => postMessage({ failed: String(error) }));

self.onmessage = async ({ data: { code, input } }) => {
  const php = await next;
  postMessage({ result: await runPhp(php, code, input) });
  try { php.exit(); } catch { /* بعد از خطای کشنده خودش بسته شده */ }
  next = boot(); // هر اجرا یک PHP تازه، تا متغیر و تابع قبلی باقی نماند
};
