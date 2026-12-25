import { File, OpenFile, Fd, WASI } from '@bjorn3/browser_wasi_shim';
import { MAX_OUTPUT, type RunResult } from '../types.ts';

class TooMuchOutput extends Error {}

/** خروجی برنامه را جمع می‌کند و اگر تمام‌نشدنی بود، برنامه را نگه می‌دارد. */
class Printer extends Fd {
  text = '';
  private decoder = new TextDecoder();
  fd_write(data: Uint8Array) {
    this.text += this.decoder.decode(data, { stream: true });
    if (this.text.length > MAX_OUTPUT) throw new TooMuchOutput();
    return { ret: 0, nwritten: data.length };
  }
}

export async function execute(program: Uint8Array<ArrayBuffer>, stdin = ''): Promise<RunResult> {
  const printer = new Printer();
  const errors = new Printer();
  const input = new OpenFile(new File(new TextEncoder().encode(stdin)));
  const wasi = new WASI(['main'], [], [input, printer, errors], { debug: false });
  try {
    const { instance } = await WebAssembly.instantiate(program, { wasi_snapshot_preview1: wasi.wasiImport });
    wasi.start(instance as any);
  } catch (error) {
    if (error instanceof TooMuchOutput) {
      return { output: printer.text.slice(0, 600), errors: '', timedOut: true };
    }
    return { output: printer.text, errors: errors.text + 'runtime error: ' + (error as Error).message, timedOut: false };
  }
  return { output: printer.text, errors: errors.text, timedOut: false };
}
