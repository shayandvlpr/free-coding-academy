import { useEffect, useState } from 'react';
import { z } from 'zod';
import { SITE } from '../config.ts';

/** تنظیماتی که از افزونه‌ی وردپرس می‌آید. اگر نیامد، سایت با همین پیش‌فرض‌ها کامل کار می‌کند. */
const schema = z.object({
  notice: z.string(),
  support: z.string(),
  home: z.string(),
  homeName: z.string(),
  tracks: z.array(z.string()),
  /** فقط وقتی مدیر وردپرس وارد شده باشد پر است */
  admin: z.string(),
}).partial();
export type Remote = z.infer<typeof schema>;

const KEY = 'fenjan-remote';
const safeLink = (url?: string) => (url && /^https?:\/\//.test(url) ? url : undefined);

export function useRemote(): Remote {
  const [remote, setRemote] = useState<Remote>(() => {
    try { return schema.parse(JSON.parse(localStorage.getItem(KEY) ?? '{}')); } catch { return {}; }
  });
  useEffect(() => {
    if (!import.meta.env.PROD) return;
    fetch(new URL(`${SITE.wordpress}wp-admin/admin-ajax.php?action=fenjan_config`, document.baseURI), { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        const fresh = schema.parse(data);
        setRemote(fresh);
        localStorage.setItem(KEY, JSON.stringify({ ...fresh, admin: '' }));
      })
      .catch(() => { /* افزونه نیست یا اینترنت قطع است */ });
  }, []);
  return { ...remote, support: safeLink(remote.support), home: safeLink(remote.home), admin: safeLink(remote.admin) };
}
