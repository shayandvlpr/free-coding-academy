import { execute } from './execute.ts';

self.onmessage = async ({ data }) => postMessage(await execute(data.program, data.stdin));
postMessage('ready');
