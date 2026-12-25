import type { Engine } from './types.ts';
import { createCppEngine } from './cpp/engine.ts';
import { createPhpEngine } from './php/engine.ts';

export type Language = 'cpp' | 'php';

const factories: Record<Language, () => Engine> = { cpp: createCppEngine, php: createPhpEngine };
const engines: Partial<Record<Language, Engine>> = {};

/** هر موتور فقط یک بار ساخته می‌شود، آن هم وقتی لازم شد. */
export const getEngine = (language: Language) => (engines[language] ??= factories[language]());
