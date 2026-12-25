import type { Engine } from './types.ts';
import { createCppEngine } from './cpp/engine.ts';
import { createHtmlEngine } from './html/page.ts';
import { createPhpEngine } from './php/engine.ts';

export type Language = 'cpp' | 'php' | 'html';
/** برای رنگ کد: در درس‌های CSS کاربر فقط CSS می‌نویسد */
export type CodeKind = Language | 'css';

const factories: Record<Language, () => Engine> = { cpp: createCppEngine, php: createPhpEngine, html: createHtmlEngine };
const engines: Partial<Record<Language, Engine>> = {};

/** هر موتور فقط یک بار ساخته می‌شود، آن هم وقتی لازم شد. */
export const getEngine = (language: Language) => (engines[language] ??= factories[language]());
