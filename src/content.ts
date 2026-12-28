import { useEffect, useState } from 'react';
import defaults from '../shared/defaults.json';
import { addDemoEnquiry, demoContent, onDemoChange, type Content } from './demo';

export type { Content };

// The server puts the current content in the page. Opened as a plain file, the page uses the defaults.
const embedded = document.getElementById('content')?.textContent;
// GitHub Pages and plain files have no server. They run in demo mode, see demo.ts.
export const hasServer = Boolean(embedded) || import.meta.env.DEV;
const initial: Content = embedded ? JSON.parse(embedded) : hasServer ? defaults : demoContent();

export function useContent(): Content {
  const [content, setContent] = useState(initial);
  useEffect(() => {
    if (!hasServer) return onDemoChange(() => setContent(demoContent()));
    if (embedded) return;
    fetch('/api/content').then((r) => (r.ok ? r.json() : null)).then((c) => c?.settings && setContent(c)).catch(() => { /* no server: keep the defaults */ });
  }, []);
  return content;
}

export type SendResult = 'saved' | 'offline';

/** Saves an enquiry in the admin panel. 'offline' means there is no server, so only the WhatsApp message is sent. */
export async function sendEnquiry(data: Record<string, string>): Promise<SendResult> {
  if (!hasServer) { addDemoEnquiry(data); return 'offline'; }
  let res: Response;
  try {
    res = await fetch('/api/enquiries', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data), keepalive: true });
  } catch { return 'offline'; }
  const body = await res.json().catch(() => null);
  if (res.ok && body?.ok) return 'saved';
  if (body?.error && (res.status === 400 || res.status === 429)) throw new Error(body.error);
  return 'offline';
}
