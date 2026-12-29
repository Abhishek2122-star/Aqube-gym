import express from 'express';
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { SECTIONS, cleanPhone, validateSection } from '../shared/schema.mjs';
import { db, content, read, write, checkPassword, setPassword, newPassword, startSession, validSession, endSession, SESSION_MS, UPLOADS } from './db.mjs';

const dist = resolve(import.meta.dirname, '../dist');
const app = express();
app.disable('x-powered-by');
// Set TRUST_PROXY=1 when hosted behind one proxy (Render, Railway, Nginx).
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY));

app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin-when-cross-origin' });
  // Other websites must not be able to change anything here.
  const origin = req.get('origin');
  if (!['GET', 'HEAD'].includes(req.method) && origin) {
    let host = ''; try { host = new URL(origin).host; } catch { /* rejected below */ }
    if (host !== req.get('host')) return res.status(403).json({ error: 'Not allowed' });
  }
  next();
});

const hits = new Map();
const limit = (name, max, minutes) => (req, res, next) => {
  const now = Date.now(), key = name + req.ip;
  if (hits.size > 5000) for (const [k, v] of hits) if (v.until < now) hits.delete(k);
  const h = hits.get(key);
  if (!h || h.until < now) hits.set(key, { n: 1, until: now + minutes * 60000 });
  else if (++h.n > max) return res.status(429).json({ error: 'Too many tries. Please wait a few minutes.' });
  next();
};

const token = (req) => /(?:^|;\s*)admin=([a-f0-9]{64})/.exec(req.get('cookie') || '')?.[1];
const admin = (req, res, next) => (validSession(token(req)) ? next() : res.status(401).json({ error: 'Please log in' }));
const cookie = (req) => ({ httpOnly: true, sameSite: 'strict', secure: req.secure, path: '/' });
const json = express.json({ limit: '300kb' });

// ---- Public
app.get('/api/content', (req, res) => res.set('Cache-Control', 'no-store').json(content()));

app.post('/api/enquiries', limit('enquiry', 6, 10), json, (req, res) => {
  const b = req.body ?? {};
  const text = (v, max = 80) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
  if (b.website) return res.json({ ok: true }); // hidden field: only bots fill it in
  const name = text(b.name), mobile = cleanPhone(b.mobile);
  if (!name) return res.status(400).json({ error: 'Please add your name.' });
  if (!mobile) return res.status(400).json({ error: 'Please enter a valid mobile number.' });
  const kind = ['question', 'franchise'].includes(b.kind) ? b.kind : 'trial';
  const details = {};
  for (const [k, label] of Object.entries({ goal: 'Goal', slot: 'Preferred time', trainer: 'Trainer', plan: 'Plan', branch: 'Branch', area: 'Area', question: 'Question' })) { const v = text(b[k], k === 'question' ? 500 : 80); if (v) details[label] = v; }
  db.prepare('INSERT INTO enquiries (created, kind, name, mobile, details) VALUES (?, ?, ?, ?, ?)').run(new Date().toISOString(), kind, name, mobile, JSON.stringify(details));
  res.json({ ok: true });
});

// ---- Admin
app.post('/api/admin/login', limit('login', 8, 15), json, (req, res) => {
  if (!checkPassword(req.body?.password)) return res.status(401).json({ error: 'Wrong password' });
  hits.delete('login' + req.ip);
  res.cookie('admin', startSession(), { ...cookie(req), maxAge: SESSION_MS }).json({ ok: true });
});
app.post('/api/admin/logout', (req, res) => { endSession(token(req)); res.clearCookie('admin', cookie(req)).json({ ok: true }); });

app.use('/api/admin', admin, (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
app.get('/api/admin/state', (req, res) => res.json({ content: content() }));
app.put('/api/admin/content/:key', json, (req, res) => {
  if (!Object.hasOwn(SECTIONS, req.params.key)) return res.status(404).json({ error: 'Unknown section' });
  let clean;
  try { clean = validateSection(req.params.key, req.body?.data); } catch (e) { return res.status(400).json({ error: e.message }); }
  write('content:' + req.params.key, clean);
  res.json({ data: clean });
});

app.get('/api/admin/enquiries', (req, res) => res.json(db.prepare('SELECT * FROM enquiries ORDER BY id DESC LIMIT 500').all().map((e) => ({ ...e, details: JSON.parse(e.details) }))));
app.patch('/api/admin/enquiries/:id', json, (req, res) => {
  if (!['new', 'contacted', 'joined', 'closed'].includes(req.body?.status)) return res.status(400).json({ error: 'Unknown status' });
  const r = db.prepare('UPDATE enquiries SET status = ? WHERE id = ?').run(req.body.status, Number(req.params.id) || 0);
  res.status(r.changes ? 200 : 404).json({ ok: Boolean(r.changes) });
});
app.delete('/api/admin/enquiries/:id', (req, res) => { db.prepare('DELETE FROM enquiries WHERE id = ?').run(Number(req.params.id) || 0); res.json({ ok: true }); });

app.post('/api/admin/upload', express.raw({ type: () => true, limit: '6mb' }), async (req, res) => {
  const b = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
  // Go by the file's real contents, not its name.
  const ext = b.subarray(0, 3).toString('hex') === 'ffd8ff' ? 'jpg' : b.subarray(0, 8).toString('hex') === '89504e470d0a1a0a' ? 'png'
    : b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP' ? 'webp' : null;
  if (!ext) return res.status(400).json({ error: 'Please choose a JPG, PNG or WebP photo' });
  const name = `${randomBytes(16).toString('hex')}.${ext}`;
  await writeFile(join(UPLOADS, name), b);
  res.json({ url: '/uploads/' + name });
});

app.put('/api/admin/password', limit('password', 8, 15), json, (req, res) => {
  const next = req.body?.next;
  if (!checkPassword(req.body?.current)) return res.status(400).json({ error: 'The current password is wrong' });
  if (typeof next !== 'string' || next.length < 10 || next.length > 200) return res.status(400).json({ error: 'Use at least 10 characters' });
  setPassword(next); // also logs out every device
  res.cookie('admin', startSession(), { ...cookie(req), maxAge: SESSION_MS }).json({ ok: true });
});
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// ---- Pages
app.use('/uploads', express.static(UPLOADS, { index: false, immutable: true, maxAge: '365d' }));
const page = (file) => readFileSync(join(dist, file), 'utf8');
if (!existsSync(join(dist, 'index.html')) || !existsSync(join(dist, 'admin.html'))) {
  console.error('The website is not built yet. Run: npm run build');
  process.exit(1);
}
const [before, after] = page('index.html').split('<!--content-->');
app.get('/', (req, res) => {
  // Put the current content in the page so visitors never see old details flash by.
  const data = JSON.stringify(content()).replace(/</g, '\\u003c');
  res.set('Cache-Control', 'no-cache').type('html').send(`${before}<script type="application/json" id="content">${data}</script>${after}`);
});
const adminPage = page('admin.html').replace('<!--server-->', '<meta name="has-server">');
app.get('/admin', (req, res) => res.set({ 'Cache-Control': 'no-cache', 'X-Robots-Tag': 'noindex' }).type('html').send(adminPage));
app.use(express.static(dist, { index: false }));
app.use((req, res) => res.redirect('/'));
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 413 ? 'That file is too big. Use a photo under 6 MB.' : status === 500 ? 'Something went wrong. Please try again.' : 'Invalid request' });
});

if (!read('password')) {
  if (process.env.ADMIN_PASSWORD) setPassword(process.env.ADMIN_PASSWORD);
  else console.log(`\n  First start. Your admin password is: ${newPassword()}\n  Write it down. You can change it in the admin panel.`);
}
const port = Number(process.env.PORT) || 3000;
app.listen(port, (err) => {
  if (err) { console.error(err.code === 'EADDRINUSE' ? `Port ${port} is already in use. Is the website already running?` : err.message); process.exit(1); }
  console.log(`\n  Website: http://localhost:${port}\n  Admin:   http://localhost:${port}/admin\n`);
});
