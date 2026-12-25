import { PHP, loadPHPRuntime, setPhpIniEntries, type PHPLoaderModule } from '@php-wasm/universal';
import { MAX_OUTPUT, type RunInput, type RunResult } from '../types.ts';

/** یک PHP تازه می‌سازد. module همان فایل WASM است که فقط یک بار کامپایل شده. */
export async function bootPhp(loader: PHPLoaderModule, module?: WebAssembly.Module): Promise<PHP> {
  const options = module && {
    instantiateWasm(imports: WebAssembly.Imports, done: (i: WebAssembly.Instance, m: WebAssembly.Module) => void) {
      WebAssembly.instantiate(module, imports).then((instance) => done(instance, module));
      return {};
    },
  };
  const php = new PHP(await loadPHPRuntime(loader, { processId: 1, ...options } as object));
  await setPhpIniEntries(php, { display_errors: '0', log_errors: '1', html_errors: '0' });
  return php;
}

export async function runPhp(php: PHP, code: string, input: RunInput = {}): Promise<RunResult> {
  const form = input.post && {
    method: 'POST' as const,
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(input.post).toString(),
  };
  let result;
  try {
    result = await php.run({ code, ...form });
  } catch (error) {
    result = (error as any).response ?? { text: '', errors: String(error) };
  }
  const endless = result.text.length > MAX_OUTPUT;
  return {
    output: endless ? result.text.slice(0, 600) : result.text,
    errors: result.errors,
    timedOut: endless,
  };
}
