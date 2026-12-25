import { download } from '../download.ts';
import { createCompiler } from './toolchain.ts';

let compiler: Promise<ReturnType<typeof createCompiler>>;

async function load(base: string, sizes: Record<string, { raw: number; br: number }>) {
  const names = ['clang.wasm', 'lld.wasm', 'pack.bin'];
  const total = names.reduce((sum, name) => sum + sizes[name].raw, 0);
  const loaded = [0, 0, 0];
  let last = -1;
  const [clang, lld, pack] = await Promise.all(names.map((name, i) =>
    download(base + name, sizes[name].raw, (bytes) => {
      loaded[i] = bytes;
      const percent = Math.min(99, Math.floor((100 * (loaded[0] + loaded[1] + loaded[2])) / total));
      if (percent !== last) postMessage({ percent: (last = percent) });
    })));
  const [clangModule, lldModule] = await Promise.all([WebAssembly.compile(clang), WebAssembly.compile(lld)]);
  return createCompiler(clangModule, lldModule, pack);
}

self.onmessage = async ({ data }) => {
  try {
    if (data.base) {
      compiler = load(data.base, data.sizes);
      await compiler;
      postMessage({ ready: true });
    } else {
      postMessage({ id: data.id, ...(await (await compiler)(data.code)) });
    }
  } catch (error) {
    postMessage({ id: data.id, failed: String(error) });
  }
};
