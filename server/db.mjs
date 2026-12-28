import { DatabaseSync } from 'node:sqlite';
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { mkdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { SECTIONS } from '../shared/schema.mjs';

const root = resolve(import.meta.dirname, '..');
export const DATA_DIR = resolve(process.env.DATA_DIR || join(root, 'data'));
export const UPLOADS = join(DATA_DIR, 'uploads');
mkdirSync(UPLOADS, { recursive: true });

export const db = new DatabaseSync(join(DATA_DIR, 'gym.db'));
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA busy_timeout = 3000;
  CREATE TABLE IF NOT EXISTS store (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, expires INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS enquiries (
    id INTEGER PRIMARY KEY, created TEXT NOT NULL, kind TEXT NOT NULL, name TEXT NOT NULL, mobile TEXT NOT NULL,
    details TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new'
  );
`);

export const read = (key) => { const r = db.prepare('SELECT value FROM store WHERE key = ?').get(key); return r ? JSON.parse(r.value) : undefined; };
export const write = (key, value) => db.prepare('INSERT INTO store VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(key, JSON.stringify(value));

const defaults = JSON.parse(readFileSync(join(root, 'shared/defaults.json'), 'utf8'));
export const content = () => Object.fromEntries(Object.keys(SECTIONS).map((k) => {
  const saved = read('content:' + k);
  return [k, SECTIONS[k].list ? saved ?? defaults[k] : { ...defaults[k], ...saved }];
}));

export function setPassword(password) {
  const salt = randomBytes(16).toString('hex');
  write('password', { salt, hash: scryptSync(password, salt, 64).toString('hex') });
  db.exec('DELETE FROM sessions');
}
export function checkPassword(password) {
  const p = read('password');
  if (!p || typeof password !== 'string' || password.length > 200) return false;
  return timingSafeEqual(scryptSync(password, p.salt, 64), Buffer.from(p.hash, 'hex'));
}
export function newPassword() {
  const password = randomBytes(9).toString('base64url');
  setPassword(password);
  return password;
}

const digest = (token) => createHash('sha256').update(token).digest('hex');
export const SESSION_MS = 7 * 24 * 3600 * 1000;
export function startSession() {
  const token = randomBytes(32).toString('hex');
  db.prepare('DELETE FROM sessions WHERE expires < ?').run(Date.now());
  db.prepare('INSERT INTO sessions VALUES (?, ?)').run(digest(token), Date.now() + SESSION_MS);
  return token;
}
export const validSession = (token) => Boolean(token && db.prepare('SELECT 1 FROM sessions WHERE id = ? AND expires > ?').get(digest(token), Date.now()));
export const endSession = (token) => token && db.prepare('DELETE FROM sessions WHERE id = ?').run(digest(token));
