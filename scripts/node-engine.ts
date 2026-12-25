import { readFile } from 'node:fs/promises';
import { Worker } from 'node:worker_threads';
import { RUN_TIMEOUT, type Engine, type RunInput, type RunResult } from '../src/engines/types.ts';

/** چند نخ موازی از یک موتور، با همان رابط Engine مرورگر. */
export async function createNodeEngine(language: 'cpp' | 'php', threads: number): Promise<Engine & { close(): void }> {
  let data: object = { language };
  if (language === 'cpp') {
    const [clang, lld, pack] = await Promise.all(['clang.wasm', 'lld.wasm', 'pack.bin'].map((f) => readFile(`public/engines/cpp-1/${f}`)));
    data = {
      language, pack: new Uint8Array(pack).buffer,
      clang: await WebAssembly.compile(new Uint8Array(clang)), lld: await WebAssembly.compile(new Uint8Array(lld)),
    };
  }
  const start = () => new Worker(new URL('./engine.thread.ts', import.meta.url), { workerData: data, stdout: true, stderr: true });
  const all = new Set<Worker>();
  const idle: Worker[] = [];
  const queue: (() => void)[] = [];
  for (let i = 0; i < threads; i++) { const w = start(); all.add(w); idle.push(w); }

  const run = (code: string, input?: RunInput) => new Promise<RunResult>((resolve, reject) => {
    const begin = () => {
      const worker = idle.pop()!;
      let timer: NodeJS.Timeout;
      const finish = (result: RunResult, next = worker) => {
        clearTimeout(timer);
        worker.removeAllListeners('message').removeAllListeners('error');
        idle.push(next);
        resolve(result);
        queue.shift()?.();
      };
      worker.on('error', reject);
      worker.on('message', (message) => {
        if (message !== 'running') return finish(message);
        timer = setTimeout(() => {
          worker.terminate(); all.delete(worker);
          const fresh = start(); all.add(fresh);
          finish({ output: '', errors: '', timedOut: true }, fresh);
        }, RUN_TIMEOUT);
      });
      worker.postMessage({ code, input });
    };
    if (idle.length) begin(); else queue.push(begin);
  });
  return { prepare: async () => {}, run, close: () => all.forEach((w) => w.terminate()) };
}
