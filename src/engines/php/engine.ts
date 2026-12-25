import { RUN_TIMEOUT, type Engine, type RunInput, type RunResult } from '../types.ts';
import PhpWorker from './php.worker.ts?worker';

export function createPhpEngine(): Engine {
  let worker: Worker | undefined;
  let ready: Promise<void> | undefined;
  let onResult: ((result: RunResult) => void) | undefined;
  const listeners = new Set<(percent: number) => void>();

  function stop() {
    worker?.terminate();
    worker = ready = undefined;
  }

  function prepare(onProgress: (percent: number) => void) {
    listeners.add(onProgress);
    ready ??= new Promise<void>((resolve, reject) => {
      const fail = (message: string) => { stop(); reject(new Error(message)); };
      worker = new PhpWorker();
      worker.onerror = (event) => fail(event.message);
      worker.onmessage = ({ data }) => {
        if (data.percent !== undefined) listeners.forEach((listen) => listen(data.percent));
        else if (data.ready) { listeners.forEach((listen) => listen(100)); resolve(); }
        else if (data.failed) fail(data.failed);
        else onResult?.(data.result);
      };
    });
    return ready.finally(() => listeners.delete(onProgress));
  }

  async function run(code: string, input?: RunInput): Promise<RunResult> {
    await prepare(() => {});
    return new Promise((resolve) => {
      const timer = window.setTimeout(() => {
        stop(); // حلقه‌ی بی‌پایان: Worker را می‌بندیم و یکی تازه آماده می‌کنیم
        prepare(() => {}).catch(() => {});
        resolve({ output: '', errors: '', timedOut: true });
      }, RUN_TIMEOUT);
      onResult = (result) => { clearTimeout(timer); resolve(result); };
      worker!.postMessage({ code, input });
    });
  }

  return { prepare, run };
}
