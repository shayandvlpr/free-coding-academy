import { RUN_TIMEOUT, type Engine, type RunInput, type RunResult } from '../types.ts';
import CompileWorker from './compile.worker.ts?worker';
import RunWorker from './run.worker.ts?worker';
import sizes from '../../../public/engines/cpp-1/sizes.json';

type Compiled = { program: Uint8Array<ArrayBuffer> | null; errors: string };

/** کامپایل و اجرا دو Worker جدا دارند: حلقه‌ی بی‌پایان فقط Worker اجرا را می‌بندد. */
export function createCppEngine(): Engine {
  let compiler: Worker | undefined;
  let ready: Promise<void> | undefined;
  const listeners = new Set<(percent: number) => void>();
  const waiting = new Map<number, { resolve: (c: Compiled) => void; reject: (e: Error) => void }>();
  let nextId = 1;

  function prepare(onProgress: (percent: number) => void) {
    listeners.add(onProgress);
    ready ??= new Promise<void>((resolve, reject) => {
      const fail = (message: string) => {
        compiler?.terminate();
        compiler = ready = undefined; // دفعه‌ی بعد از نو تلاش می‌کند
        for (const job of waiting.values()) job.reject(new Error(message));
        waiting.clear();
        reject(new Error(message));
      };
      compiler = new CompileWorker();
      compiler.onerror = (event) => fail(event.message);
      compiler.onmessage = ({ data }) => {
        if (data.percent !== undefined) listeners.forEach((listen) => listen(data.percent));
        else if (data.ready) { listeners.forEach((listen) => listen(100)); resolve(); }
        else if (data.failed) fail(data.failed);
        else { waiting.get(data.id)?.resolve(data); waiting.delete(data.id); }
      };
      compiler.postMessage({ base: new URL('engines/cpp-1/', document.baseURI).href, sizes });
    });
    return ready.finally(() => listeners.delete(onProgress));
  }

  async function run(code: string, input: RunInput = {}): Promise<RunResult> {
    await prepare(() => {});
    const compiled = await new Promise<Compiled>((resolve, reject) => {
      const id = nextId++;
      waiting.set(id, { resolve, reject });
      compiler!.postMessage({ id, code });
    });
    if (!compiled.program) return { output: '', errors: compiled.errors, timedOut: false };

    const runner = new RunWorker();
    return new Promise<RunResult>((resolve, reject) => {
      let timer = 0;
      const finish = (result: RunResult) => { clearTimeout(timer); runner.terminate(); resolve(result); };
      runner.onerror = (event) => { clearTimeout(timer); runner.terminate(); reject(new Error(event.message)); };
      runner.onmessage = ({ data }) => {
        if (data !== 'ready') return finish(data);
        timer = window.setTimeout(() => finish({ output: '', errors: '', timedOut: true }), RUN_TIMEOUT);
        runner.postMessage({ program: compiled.program, stdin: input.stdin });
      };
    });
  }

  return { prepare, run };
}
