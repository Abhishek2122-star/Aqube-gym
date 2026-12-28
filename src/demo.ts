// Demo mode: used when there is no server, such as on GitHub Pages.
// Everything is kept in this browser only. There is no password because there is nothing shared to protect.
import defaults from '../shared/defaults.json';
import { SECTIONS, cleanPhone, validateSection } from '../shared/schema.mjs';

export type Content = typeof defaults;
const CONTENT = 'aqube-demo-content', ENQUIRIES = 'aqube-demo-enquiries';
type Enquiry = { id: number; created: string; kind: string; name: string; mobile: string; details: Record<string, string>; status: string };

function read<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; }
}
function write(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { throw new Error('This browser has no space left for the demo. Remove a photo and try again.'); }
}

export const demoContent = (): Content => ({ ...defaults, ...read<Partial<Content>>(CONTENT, {}) });
export function onDemoChange(run: () => void) {
  const h = (e: StorageEvent) => { if (e.key === CONTENT || e.key === null) run(); };
  addEventListener('storage', h);
  return () => removeEventListener('storage', h);
}

const sample = (): Enquiry[] => [{ id: 1, created: new Date().toISOString(), kind: 'trial', name: 'Sample customer', mobile: '915550100000', details: { Goal: 'Fat Loss', 'Preferred time': '6:00 – 8:00 AM' }, status: 'new' }];
const enquiries = () => read<Enquiry[]>(ENQUIRIES, sample());

export function addDemoEnquiry(data: Record<string, string>) {
  const labels = { goal: 'Goal', slot: 'Preferred time', trainer: 'Trainer', plan: 'Plan', branch: 'Branch' };
  const details = Object.fromEntries(Object.entries(labels).filter(([k]) => data[k]).map(([k, l]) => [l, data[k]]));
  try { write(ENQUIRIES, [{ id: Date.now(), created: new Date().toISOString(), kind: data.kind, name: data.name, mobile: cleanPhone(data.mobile) || data.mobile, details, status: 'new' }, ...enquiries()]); } catch { /* WhatsApp still opens */ }
}
export function resetDemo() { localStorage.removeItem(CONTENT); localStorage.removeItem(ENQUIRIES); }

/** Shrinks a photo so it fits in the browser's small storage. */
async function photo(file: File) {
  const img = await createImageBitmap(file).catch(() => { throw new Error('Please choose a JPG, PNG or WebP photo'); });
  const scale = Math.min(1, 1000 / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  return { url: c.toDataURL('image/jpeg', 0.8) };
}

/** Answers the admin panel's requests the way the server would. */
export async function demoApi(path: string, method: string, body?: unknown): Promise<any> {
  const [area, id] = path.split('/');
  if (area === 'state') return { content: demoContent(), demo: true };
  if (area === 'upload') return photo(body as File);
  if (area === 'content' && id in SECTIONS) {
    const data = validateSection(id, (body as { data: unknown }).data, { inlinePhotos: true });
    write(CONTENT, { ...read(CONTENT, {}), [id]: data });
    return { data };
  }
  if (area === 'enquiries') {
    if (method === 'PATCH') write(ENQUIRIES, enquiries().map((e) => (e.id === Number(id) ? { ...e, status: (body as Enquiry).status } : e)));
    if (method === 'DELETE') write(ENQUIRIES, enquiries().filter((e) => e.id !== Number(id)));
    return enquiries();
  }
  throw new Error('Not available in the demo');
}
