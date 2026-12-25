/**
 * فایل‌های بزرگ موتورها را در public/engines می‌سازد (یک بار، بعد از npm install):
 *   clang.wasm و lld.wasm: خود کامپایلر   |   pack.bin: هدرها و کتابخانه‌ها
 * کنار هرکدام نسخه‌ی فشرده‌ی .br هم هست تا هاست همان را بفرستد.
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { promisify } from 'node:util';
import { brotliCompress, constants } from 'node:zlib';
import { tarContents } from 'browsercc';
import { writePack, type Files } from '../src/engines/cpp/pack.ts';
import { precompileHeader } from '../src/engines/cpp/toolchain.ts';

const OUT = 'public/engines/cpp-1';
const FROM = 'node_modules/browsercc/dist';
const compress = promisify(brotliCompress);

if (existsSync(`${OUT}/sizes.json`) && !process.argv.includes('--force')) process.exit(0);
await mkdir(OUT, { recursive: true });

const [clang, lld, tar] = await Promise.all(
  ['clang.wasm', 'lld.wasm', 'sysroot.tar'].map((name) => readFile(`${FROM}/${name}`)),
);
const sysroot: Files = new Map();
for (const { name, content } of tarContents(new Uint8Array(tar).buffer)) {
  if (!name.endsWith('/')) sysroot.set(name, content);
}
const pack = writePack(await precompileHeader(await WebAssembly.compile(new Uint8Array(clang)), sysroot));

const sizes: Record<string, { raw: number; br: number }> = {};
await Promise.all(Object.entries({ 'clang.wasm': clang, 'lld.wasm': lld, 'pack.bin': pack }).map(async ([name, data]) => {
  const small = await compress(data, { params: {
    [constants.BROTLI_PARAM_QUALITY]: 10,
    [constants.BROTLI_PARAM_LGWIN]: 24,
    [constants.BROTLI_PARAM_SIZE_HINT]: data.length,
  } });
  await writeFile(`${OUT}/${name}`, data);
  await writeFile(`${OUT}/${name}.br`, small);
  sizes[name] = { raw: data.length, br: small.length };
}));
await writeFile(`${OUT}/sizes.json`, JSON.stringify(sizes, null, 1));
console.table(sizes);
process.exit(0);
