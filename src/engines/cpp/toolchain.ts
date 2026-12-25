/**
 * کامپایلر ++C. هم داخل مرورگر (Worker) و هم در check:lessons همین فایل اجرا می‌شود.
 * به‌جای تابع compile خود browsercc، مستقیم clang و lld را صدا می‌زنیم تا فایل‌ها فقط
 * یک بار خوانده شوند و هدرها از قبل آماده (PCH) باشند. این کار هر کامپایل را چند برابر سریع‌تر می‌کند.
 */
import createClang from 'browsercc/dist/clang.js';
import createLld from 'browsercc/dist/lld.js';
import { readPack, type Files } from './pack.ts';

const COMMON_FLAGS = [
  '-cc1', '-triple', 'wasm32-unknown-wasi',
  '-disable-free', '-disable-llvm-verifier', '-discard-value-names',
  '-mrelocation-model', 'static', '-mframe-pointer=none',
  '-ffp-contract=on', '-fno-rounding-math', '-mconstructor-aliases',
  '-target-cpu', 'generic', '-fvisibility=hidden',
  '-resource-dir', '/lib/clang/20',
  '-internal-isystem', '/include/wasm32-wasi/c++/v1',
  '-internal-isystem', '/include/c++/v1',
  '-internal-isystem', '/lib/clang/20/include',
  '-internal-isystem', '/include/wasm32-wasi',
  '-internal-isystem', '/include',
  '-O0', '-std=c++20', '-fdeprecated-macro', '-ferror-limit', '5',
  '-fgnuc-version=4.2.1', '-fno-implicit-modules',
  '-fno-pch-timestamp', '-fno-validate-pch',
];

export const LIBRARIES = [
  'lib/wasm32-wasi/crt1-command.o',
  'lib/wasm32-wasi/libc++.a',
  'lib/wasm32-wasi/libc++abi.a',
  'lib/wasm32-wasi/libc.a',
  'lib/clang/20/lib/wasm32-unknown-wasi/libclang_rt.builtins.a',
];
const HEADER = 'fenjan.h';
const PRECOMPILED = 'fenjan.pch';

/** ماژول WASM یک بار کامپایل می‌شود و هر اجرا یک نمونه‌ی تازه از آن می‌سازد. */
const instantiate = (module: WebAssembly.Module) =>
  (imports: WebAssembly.Imports, done: (i: WebAssembly.Instance, m: WebAssembly.Module) => void) => {
    WebAssembly.instantiate(module, imports).then((instance) => done(instance, module));
    return {};
  };

function writeFiles(program: any, files: Files) {
  const folders = new Set<string>();
  for (const [name, data] of files) {
    const folder = '/' + name.split('/').slice(0, -1).join('/');
    if (!folders.has(folder)) program.FS.mkdirTree(folder);
    folders.add(folder);
    program.FS.writeFile('/' + name, data);
  }
}

async function runClang(clang: WebAssembly.Module, args: string[], files: Files) {
  let messages = '';
  const program = await createClang({
    thisProgram: 'clang++',
    printErr: (line: string) => { messages += line + '\n'; },
    instantiateWasm: instantiate(clang),
  });
  writeFiles(program, files);
  const code: number = program.callMain([...COMMON_FLAGS, ...args]);
  return { ok: code === 0, messages, read: (path: string): Uint8Array => program.FS.readFile(path) };
}

/** فقط موقع build: هدرهای پرکاربرد را از قبل کامپایل می‌کند و فهرست هدرهای لازم را درمی‌آورد. */
export async function precompileHeader(clang: WebAssembly.Module, sysroot: Files): Promise<Files> {
  const header = new TextEncoder().encode(
    '#include <iostream>\n#include <string>\n#include <vector>\n',
  );
  const result = await runClang(clang, [
    '-emit-pch', '-dependency-file', '/deps', '-MT', 'x', '-sys-header-deps',
    '-o', '/' + PRECOMPILED, '-x', 'c++-header', '/' + HEADER,
  ], new Map([...sysroot, [HEADER, header]]));
  if (!result.ok) throw new Error(result.messages);

  const pack: Files = new Map([[HEADER, header], [PRECOMPILED, result.read('/' + PRECOMPILED)]]);
  const needed = new TextDecoder().decode(result.read('/deps'))
    .split(/[\s\\]+/).filter((path) => /^\/(include|lib)\//.test(path)).map((path) => path.slice(1));
  for (const name of [...needed, ...LIBRARIES]) pack.set(name, sysroot.get(name)!);
  return pack;
}

export function createCompiler(clang: WebAssembly.Module, lld: WebAssembly.Module, pack: ArrayBuffer) {
  const headers: Files = new Map();
  const libraries: Files = new Map();
  for (const [name, data] of readPack(pack)) (LIBRARIES.includes(name) ? libraries : headers).set(name, data);

  return async function compile(source: string): Promise<{ program: Uint8Array<ArrayBuffer> | null; errors: string }> {
    const compiled = await runClang(clang, [
      '-emit-obj', '-main-file-name', 'main.cpp', '-include-pch', '/' + PRECOMPILED,
      '-o', '/main.o', '-x', 'c++', '/main.cpp',
    ], new Map([...headers, ['main.cpp', new TextEncoder().encode(source)]]));
    if (!compiled.ok) return { program: null, errors: compiled.messages };

    let messages = '';
    const linker = await createLld({
      thisProgram: 'wasm-ld',
      printErr: (line: string) => { messages += line + '\n'; },
      instantiateWasm: instantiate(lld),
    });
    writeFiles(linker, new Map([...libraries, ['main.o', compiled.read('/main.o')]]));
    const code: number = linker.callMain([
      '-m', 'wasm32', '--strip-all', '-L/lib/wasm32-wasi', '/' + LIBRARIES[0], '/main.o',
      '-lc++', '-lc++abi', '-lc', '/' + LIBRARIES[4], '-o', '/main.wasm',
    ]);
    if (code !== 0) return { program: null, errors: messages };
    return { program: new Uint8Array(linker.FS.readFile('/main.wasm')), errors: '' };
  };
}
