export interface RunInput {
  stdin?: string;
  post?: Record<string, string>;
}

export interface RunResult {
  output: string;
  errors: string;
  timedOut: boolean;
}

/** همه‌ی زبان‌ها همین دو کار را بلدند: آماده شدن و اجرا کردن. */
export interface Engine {
  prepare(onProgress: (percent: number) => void): Promise<void>;
  run(code: string, input?: RunInput): Promise<RunResult>;
}

export const RUN_TIMEOUT = 5000;
/** اگر برنامه بیشتر از این چاپ کند، یعنی توی حلقه‌ی بی‌پایان افتاده. */
export const MAX_OUTPUT = 20000;
