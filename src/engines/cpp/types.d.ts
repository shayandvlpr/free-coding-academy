declare module 'browsercc/dist/clang.js' {
  const create: (options: object) => Promise<any>;
  export default create;
}
declare module 'browsercc/dist/lld.js' {
  const create: (options: object) => Promise<any>;
  export default create;
}
