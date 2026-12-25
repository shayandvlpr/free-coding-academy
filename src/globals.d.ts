/** حجم دانلود موتور ++C به مگابایت؛ در vite.config.mjs حساب می‌شود. */
declare const __CPP_MB__: number;

declare module 'virtual:lesson-list' {
  const list: Record<string, import('./lessons/index.ts').LessonInfo>;
  export default list;
}
