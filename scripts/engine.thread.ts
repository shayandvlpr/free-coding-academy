/** نخ آزمایش: همان کامپایلر و همان PHP، ولی در Node. */
import { parentPort, workerData } from 'node:worker_threads';
import { createCompiler } from '../src/engines/cpp/toolchain.ts';
import { execute } from '../src/engines/cpp/execute.ts';
import { bootPhp, runPhp } from '../src/engines/php/runtime.ts';
import { getPHPLoaderModule } from '@php-wasm/node-8-4';

const compile = workerData.language === 'cpp' ? createCompiler(workerData.clang, workerData.lld, workerData.pack) : null;

parentPort!.on('message', async ({ code, input }) => {
  try {
    if (compile) {
      const { program, errors } = await compile(code);
      parentPort!.postMessage('running');
      parentPort!.postMessage(program ? await execute(program, input?.stdin) : { output: '', errors, timedOut: false });
    } else {
      const php = await bootPhp(await getPHPLoaderModule() as any);
      parentPort!.postMessage('running');
      const result = await runPhp(php, code, input);
      try { php.exit(); } catch { /* بسته شده */ }
      parentPort!.postMessage(result);
    }
  } catch (error) {
    parentPort!.postMessage({ output: '', errors: 'ENGINE: ' + (error as Error).stack, timedOut: false });
  }
});
