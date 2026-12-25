const CACHE = 'fenjan-engines';

/** فایل بزرگ را یک بار دانلود می‌کند و دفعه‌های بعد از حافظه‌ی مرورگر برمی‌دارد. */
export async function download(url: string, size: number, onBytes: (loaded: number) => void): Promise<ArrayBuffer> {
  const cache = await openCache();
  const saved = await cache?.match(url);
  if (saved) {
    const data = await saved.arrayBuffer();
    onBytes(size);
    return data;
  }

  const response = await fetch(url);
  if (!response.ok || !response.body) throw new Error(`دانلود نشد: ${response.status}`);
  // از قبل اندازه را می‌دانیم، پس یک بار جا می‌گیریم تا حافظه‌ی گوشی دو برابر مصرف نشود.
  let data = new Uint8Array(size);
  let loaded = 0;
  const reader = response.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (loaded + value.length > data.length) {
      const bigger = new Uint8Array(loaded + value.length);
      bigger.set(data.subarray(0, loaded));
      data = bigger;
    }
    data.set(value, loaded);
    loaded += value.length;
    onBytes(loaded);
  }
  if (loaded < data.length) data = data.slice(0, loaded);
  await cache?.put(url, new Response(data)).catch(() => {}); // حافظه پر بود؟ مهم نیست، دفعه‌ی بعد دوباره دانلود می‌شود
  return data.buffer;
}

async function openCache() {
  try {
    return await caches.open(CACHE);
  } catch {
    return null; // حالت خصوصی یا سایت بدون https
  }
}
