import { existsSync, readFileSync } from 'node:fs';
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { promisify } from 'node:util';
import { brotliCompress, constants } from 'node:zlib';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// پکیج PHP فایل wasm را مثل ماژول import می‌کند. اینجا به آدرس فایل تبدیلش می‌کنیم.
const phpWasmUrl = () => ({
  name: 'php-wasm-url',
  enforce: 'pre',
  async resolveId(source, importer) {
    // افزونه‌ی intl لازم نیست؛ نگذار ۱۳ مگابایت اضافه وارد خروجی شود
    if (importer?.includes('@php-wasm') && source.includes('intl.so')) return '\0no-intl';
    if (importer?.includes('@php-wasm') && /\.(wasm|so|dat)$/.test(source)) {
      const r = await this.resolve(source, importer, { skipSelf: true });
      return r && r.id.split('?')[0] + '?url';
    }
  },
  load(id) { if (id === '\0no-intl') return 'export default ""'; },
});

/** فایل‌های clang و lld را خودمان از public/engines می‌خوانیم؛ نگذار یک نسخه‌ی دیگر هم در assets کپی شود. */
const noDuplicateCompiler = () => ({
  name: 'no-duplicate-compiler',
  enforce: 'pre',
  transform(code, id) {
    if (/browsercc[\\/]dist[\\/](clang|lld)\.js/.test(id)) return code.replace(/new URL\("(clang|lld)\.wasm", ?import\.meta\.url\)\.href/g, '"$1.wasm"');
  },
});

/**
 * فایل‌های wasm فقط به شکل فشرده (.br) منتشر می‌شوند و public/.htaccess آن‌ها را درست تحویل می‌دهد.
 * هاست معمولی فایل‌های به این بزرگی را خودش فشرده نمی‌کند.
 */
const compressed = () => ({
  name: 'compressed-wasm',
  apply: 'build',
  async closeBundle() {
    const cache = 'node_modules/.cache/fenjan';
    await mkdir(cache, { recursive: true });
    await Promise.all((await readdir('dist/assets')).filter((f) => f.endsWith('.wasm')).map(async (name) => {
      if (!existsSync(`${cache}/${name}.br`)) {
        const data = await readFile(`dist/assets/${name}`);
        await writeFile(`${cache}/${name}.br`, await promisify(brotliCompress)(data, { params: {
          [constants.BROTLI_PARAM_QUALITY]: 10, [constants.BROTLI_PARAM_LGWIN]: 24, [constants.BROTLI_PARAM_SIZE_HINT]: data.length,
        } }));
      }
      await copyFile(`${cache}/${name}.br`, `dist/assets/${name}.br`);
      await rm(`dist/assets/${name}`);
    }));
    await Promise.all(['clang.wasm', 'lld.wasm', 'pack.bin', 'sizes.json'].map((f) => rm(`dist/engines/cpp-1/${f}`, { force: true })));
  },
});

/** npm run preview همان کار .htaccess را بکند */
const previewCompressed = () => ({
  name: 'preview-compressed',
  configurePreviewServer(server) {
    server.middlewares.use((request, response, next) => {
      const file = 'dist' + request.url.split('?')[0];
      if (!/\.(wasm|bin)$/.test(file) || !existsSync(file + '.br')) return next();
      response.setHeader('Content-Type', file.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream');
      response.setHeader('Content-Encoding', 'br');
      response.end(readFileSync(file + '.br'));
    });
  },
});

/** صفحه‌ی اصلی فقط اسم و جایزه‌ی درس‌ها را لازم دارد؛ متن هر درس وقتی باز شد دانلود می‌شود. */
const lessonList = () => ({
  name: 'lesson-list',
  resolveId(id) { if (id === 'virtual:lesson-list') return '\0lesson-list'; },
  async load(id) {
    if (id !== '\0lesson-list') return;
    const root = 'src/content/lessons';
    const files = (await readdir(root, { recursive: true })).filter((f) => f.endsWith('.json'));
    const list = await Promise.all(files.map(async (file) => {
      const { id, track, title, minutes, reward } = JSON.parse(await readFile(`${root}/${file}`, 'utf8'));
      return [id, { id, track, title, minutes, reward }];
    }));
    return `export default ${JSON.stringify(Object.fromEntries(list.sort(([a], [b]) => (a < b ? -1 : 1))))}`;
  },
});

const sizes = JSON.parse(readFileSync('public/engines/cpp-1/sizes.json', 'utf8'));
const cppMegabytes = Math.round(Object.values(sizes).reduce((sum, file) => sum + file.br, 0) / 1e6);

export default {
  define: { __CPP_MB__: cppMegabytes },
  base: './', // در هر پوشه‌ای از هاست کار کند
  plugins: [phpWasmUrl(), lessonList(), react(), tailwindcss(), compressed(), previewCompressed()],
  worker: { format: 'es', plugins: () => [phpWasmUrl(), noDuplicateCompiler()] },
  build: { target: 'esnext', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
  optimizeDeps: {
    include: ['@php-wasm/universal'],
    exclude: ['@php-wasm/web-8-4', 'browsercc'],
  },
};
