/**
 * pack.bin: همه‌ی فایل‌های کوچک کامپایلر (هدرها، کتابخانه‌ها، هدر آماده) در یک فایل.
 * قالب: ۴ بایت طول فهرست، بعد فهرست JSON، بعد خود فایل‌ها پشت سر هم.
 */
export type Files = Map<string, Uint8Array>;

export function writePack(files: Files): Uint8Array {
  const index = new TextEncoder().encode(
    JSON.stringify([...files].map(([name, data]) => [name, data.length])),
  );
  const size = [...files.values()].reduce((sum, data) => sum + data.length, 4 + index.length);
  const pack = new Uint8Array(size);
  new DataView(pack.buffer).setUint32(0, index.length, true);
  pack.set(index, 4);
  let at = 4 + index.length;
  for (const data of files.values()) {
    pack.set(data, at);
    at += data.length;
  }
  return pack;
}

export function readPack(buffer: ArrayBuffer): Files {
  const indexLength = new DataView(buffer).getUint32(0, true);
  const index: [string, number][] = JSON.parse(
    new TextDecoder().decode(new Uint8Array(buffer, 4, indexLength)),
  );
  const files: Files = new Map();
  let at = 4 + indexLength;
  for (const [name, length] of index) {
    files.set(name, new Uint8Array(buffer, at, length));
    at += length;
  }
  return files;
}
