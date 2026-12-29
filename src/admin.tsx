import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { AlarmClock, ArrowDown, Bell, CalendarCheck, Dumbbell, MapPin, Pencil, Play, Sparkles, Trophy, ArrowUp, ArrowUpRight, Building2, CalendarDays, Check, ChevronDown, Circle, Clapperboard, CreditCard, Download, ExternalLink, HelpCircle, Inbox, LayoutDashboard, LogOut, Menu, MessageCircle, Phone, Plus, Search, Store, Trash2, UserCog, Users, X } from 'lucide-react';
import logo from './assets/aqube-logo.webp';
import gym from './assets/c12977ac97e8f5e2-image_20261228_225010.webp';
import { DAYS, SECTIONS, type Field } from '../shared/schema.mjs';
import { ask, askLeave, AskBox } from './ask';
import { demoApi, onDemoEnquiry, resetDemo } from './demo';
import './index.css';
import './admin.css';

type Row = Record<string, unknown> & { id?: string };
type State = { content: Record<string, Row | Row[]>; demo?: boolean };
type Enquiry = { id: number; created: string; kind: string; name: string; mobile: string; details: Record<string, string>; status: string };
type Act = (id: number, status: string | null) => void;

// The server marks this page when it sends it. Without the mark there is no server, so run the demo.
const DEMO = !document.querySelector('meta[name=has-server]') && !import.meta.env.DEV;

const KINDS: Record<string, string> = { trial: 'Free trial', question: 'Question', franchise: 'Franchise' };
const STATUSES: Record<string, string> = { new: 'New', contacted: 'Contacted', joined: 'Joined', closed: 'Closed' };
const ICONS: Record<string, ReactNode> = {
  dashboard: <LayoutDashboard />, enquiries: <Inbox />, trainers: <Users />, branches: <Building2 />, plans: <CreditCard />, classes: <CalendarDays />,
  reels: <Clapperboard />, faqs: <HelpCircle />, settings: <Store />, account: <UserCog />,
};
const KIND_ICONS: Record<string, ReactNode> = { trial: <Dumbbell />, question: <HelpCircle />, franchise: <Building2 /> };
const HELP: Record<string, string> = {
  trainers: 'The people shown in the Trainers section of your website.',
  plans: 'Membership prices shown on your website.',
  classes: 'Your weekly timetable. Pick a day to see and change its classes.',
  reels: 'Instagram reels shown on your website.',
  faqs: 'Questions and answers near the bottom of your website.',
  settings: 'Your contact details, main photos and social media links.',
};
const GROUPS: Record<string, [string, string[]][]> = {
  settings: [
    ['Contact', ['phone', 'timings', 'address']],
    ['Top of the website', ['badge', 'intro', 'heroPhoto', 'branchPhoto']],
    ['Social media and map links', ['instagram', 'facebook', 'youtube', 'x', 'linkedin', 'telegram', 'maps']],
  ],
};

const initials = (name: string) => name.replace(/\(.*?\)/g, '').split(/\s+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
const showPhone = (m: string) => (/^91\d{10}$/.test(m) ? `+91 ${m.slice(2, 7)} ${m.slice(7)}` : `+${m}`);
const when = (iso: string) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const greeting = (e: Enquiry) => `https://wa.me/${e.mobile}?text=${encodeURIComponent(e.kind === 'franchise'
  ? `Hi ${e.name}, this is AQube Fitness. Thank you for your interest in an AQube franchise. When is a good time to talk?`
  : `Hi ${e.name}, this is AQube Fitness. Thank you for your enquiry. When would you like to visit us?`)}`;

class LoggedOut extends Error {}
async function api(path: string, method = 'GET', body?: unknown) {
  if (DEMO) return demoApi(path, method, body);
  const file = body instanceof File;
  let res: Response;
  try {
    res = await fetch('/api/admin/' + path, { method, headers: body && !file ? { 'content-type': 'application/json' } : {}, body: file ? body : body ? JSON.stringify(body) : undefined });
  } catch { throw new Error('Could not reach the server. Check that it is running.'); }
  const data = await res.json().catch(() => null);
  if (res.status === 401 && path !== 'login') throw new LoggedOut('Please log in again');
  if (!res.ok || !data) throw new Error(data?.error || 'Could not reach the server. Check that it is running.');
  return data;
}

/** Saves the list as a file that Excel and Google Sheets can open. */
function download(list: Enquiry[]) {
  // A leading ' stops a spreadsheet from running text that starts like a formula.
  const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? "'" + v : v).replaceAll('"', '""')}"`;
  const lines = [['Date', 'Type', 'Name', 'Mobile', 'Details', 'Status'], ...list.map((e) => [new Date(e.created).toLocaleString('en-IN'), KINDS[e.kind] ?? e.kind, e.name, e.mobile, Object.entries(e.details).map(([k, v]) => `${k}: ${v}`).join('; '), STATUSES[e.status] ?? e.status])];
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + lines.map((l) => l.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }));
  a.download = 'aqube-enquiries.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function Login({ done }: { done: () => void }) {
  const [password, setPassword] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setError('');
    try { await api('login', 'POST', { password }); done(); } catch (x) { setError((x as Error).message); setBusy(false); }
  };
  return (
    <div className="login">
      <img src={logo} alt="AQube Fitness" />
      <form className="card" onSubmit={submit}>
        <h1>Admin login</h1>
        <div><label htmlFor="pw">Password</label><input id="pw" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus /></div>
        {error && <p className="bad" role="alert">{error}</p>}
        <button className="btn main" disabled={busy}>Log in</button>
      </form>
    </div>
  );
}

function Head({ icon, title, text, children }: { icon: string; title: string; text?: string; children?: ReactNode }) {
  return <div className="head"><span className="tile">{ICONS[icon]}</span><div className="what"><h1>{title}</h1>{text && <p>{text}</p>}</div>{children}</div>;
}

function Input({ id, field, value, set, fail }: { id: string; field: Field; value: unknown; set: (v: unknown) => void; fail: (e: Error) => void }) {
  const [busy, setBusy] = useState(false);
  const text = String(value ?? '');
  const hint = field.hint && <small>{field.hint}</small>;
  if (field.type === 'bool') return <label className="switch wide" htmlFor={id}><input id={id} type="checkbox" role="switch" checked={value === true} onChange={(e) => set(e.target.checked)} />{field.label}</label>;
  const label = <label htmlFor={id}>{field.label}{field.required ? ' *' : ''}</label>;
  if (field.type === 'image') {
    const pick = async (file?: File) => {
      if (!file) return; setBusy(true);
      try { set((await api('upload', 'POST', file)).url); } catch (e) { fail(e as Error); } finally { setBusy(false); }
    };
    return (
      <div>{label}<div className="upload">
        {text && <img className="photo" src={text} alt="" />}
        <div>
          <input id={id} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
          <small>{busy ? 'Uploading…' : 'JPG, PNG or WebP, under 6 MB'}</small>
          {text && <button type="button" className="link danger" onClick={() => set('')}>Remove photo</button>}
        </div>
      </div></div>
    );
  }
  if (field.type === 'day') return <div>{label}<select id={id} value={text} onChange={(e) => set(e.target.value)}>{DAYS.map((d) => <option key={d}>{d}</option>)}</select></div>;
  if (field.type === 'lines') return <div className="wide">{label}<textarea id={id} rows={5} value={Array.isArray(value) ? value.join('\n') : ''} onChange={(e) => set(e.target.value.split('\n'))} />{hint}</div>;
  if (field.type === 'area') return <div className="wide">{label}<textarea id={id} rows={3} value={text} onChange={(e) => set(e.target.value)} />{hint}</div>;
  return <div>{label}<input id={id} type={field.type === 'phone' ? 'tel' : field.type === 'url' ? 'url' : 'text'} value={text} placeholder={field.type === 'url' ? 'https://' : ''} onChange={(e) => set(e.target.value)} />{hint}</div>;
}

const FACES: Record<string, ReactNode> = { branches: <MapPin />, plans: <Trophy />, classes: <AlarmClock />, reels: <Play />, faqs: <HelpCircle /> };

function Editor({ name, saved, onSaved, setDirty, onError }: { name: string; saved: Row | Row[]; onSaved: (d: Row | Row[]) => void; setDirty: (d: boolean) => void; onError: (e: Error) => void }) {
  const section = SECTIONS[name];
  const [data, setData] = useState(saved); const [changed, setChanged] = useState(false); const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null); const [open, setOpen] = useState('');
  const byDay = name === 'classes'; const [day, setDay] = useState(DAYS[0]);
  const change = (d: Row | Row[]) => { const differs = JSON.stringify(d) !== JSON.stringify(saved); setData(d); setChanged(differs); setDirty(differs); setNote(null); };
  const fail = (e: Error) => { if (e instanceof LoggedOut) onError(e); else setNote({ ok: false, text: e.message }); };
  const save = async () => {
    setBusy(true);
    try { const r = await api('content/' + name, 'PUT', { data }); setData(r.data); onSaved(r.data); setChanged(false); setDirty(false); setNote({ ok: true, text: 'Saved. The website is updated.' }); }
    catch (e) { fail(e as Error); } finally { setBusy(false); }
  };
  const form = (row: Row, update: (r: Row) => void, key: string, fields = section.fields) => <div className="form">{fields.map((f) => <Input key={f.key} id={`${key}-${f.key}`} field={f} value={row[f.key]} set={(v) => update({ ...row, [f.key]: v })} fail={fail} />)}</div>;
  const rows = section.list ? (data as Row[]) : [];
  const shown = byDay ? rows.filter((r) => r.day === day) : rows;
  // Swaps a row with the one shown before or after it.
  const move = (i: number, by: number) => { const n = [...rows], a = n.indexOf(shown[i]), b = n.indexOf(shown[i + by]); [n[a], n[b]] = [n[b], n[a]]; change(n); };
  const add = () => {
    const id = 'n' + Date.now().toString(36);
    change([...rows, { id, ...Object.fromEntries(section.fields.map((f) => [f.key, f.type === 'bool' ? false : f.type === 'lines' ? [] : f.type === 'day' ? day : ''])) }]);
    setOpen(id);
    setTimeout(() => document.getElementById(`${id}-${section.name}`)?.focus());
  };
  const update = (n: Row) => { if (byDay && n.day !== day) setDay(String(n.day)); change(rows.map((x) => (x.id === n.id ? n : x))); };
  const sub = (r: Row) => String((byDay ? [r.time, r.trainer].filter(Boolean).join(' · ') : r.specialty ?? (r.price ? `${r.price} ${r.per}` : r.date ?? r.a ?? r.address)) || r.note || '').replaceAll('{address}', 'Shows the gym address');
  const title = (r: Row) => String(r[section.name!] || (name === 'branches' ? 'New branch (no name yet)' : `New ${section.item}`));
  const hasPhoto = section.fields.some((f) => f.key === 'photo');
  return (
    <section>
      <Head icon={name} title={section.title} text={section.help ?? HELP[name]}>{section.list && <button className="btn" onClick={add}><Plus />Add {section.item}</button>}</Head>
      {byDay && <div className="chips">{DAYS.map((d) => <button key={d} aria-pressed={day === d} onClick={() => { setDay(d); setOpen(''); }}>{d}<span>{rows.filter((r) => r.day === d).length}</span></button>)}</div>}
      {!section.list && (GROUPS[name] ?? [[section.title, section.fields.map((f) => f.key)]]).map(([t, keys]) => (
        <div className="card group" key={t}><h2>{t}</h2>{form(data as Row, change, name, keys.map((k) => section.fields.find((f) => f.key === k)!))}</div>
      ))}
      <div className={`stack s-${name}`}>
        {shown.map((r, i) => (
          <details className={`card ${r.popular === true ? 'gold' : ''}`} key={r.id} open={open === r.id}>
            <summary onClick={(e) => { e.preventDefault(); setOpen(open === r.id ? '' : r.id!); }}>
              {r.photo ? <img className="face" src={String(r.photo)} alt="" /> : <span className="face">{hasPhoto && name !== 'branches' ? initials(title(r)) : FACES[name]}</span>}
              <span className="what"><b>{title(r)}</b><small>{sub(r)}</small>{name === 'plans' && open !== r.id && <span className="feats">{(r.features as string[]).slice(0, 5).map((x, n) => <span key={n}><Check />{x}</span>)}</span>}</span>
              {name === 'branches' && <span className={`pill ${r.open ? 'joined' : 'closed'}`}>{r.open ? 'Open' : 'Coming soon'}</span>}
              {r.popular === true && <span className="pill new">Highlighted</span>}
              {Boolean(r.tag || r.level) && <span className="pill">{String(r.tag || r.level)}</span>}
              <span className="edit">{open === r.id ? <>Close<ChevronDown className="arrow" /></> : <><Pencil />Edit</>}</span>
            </summary>
            {open === r.id && <div className="body">
              {form(r, update, r.id!)}
              <div className="row foot">
                <button className="btn small" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp />Move up</button><button className="btn small" disabled={i === shown.length - 1} onClick={() => move(i, 1)}><ArrowDown />Move down</button>
                <button className="btn small danger end" onClick={async () => { if (await ask({ title: `Delete this ${section.item}?`, text: `"${title(r)}" will be removed from your website when you save.`, yes: 'Delete' })) change(rows.filter((x) => x.id !== r.id)); }}><Trash2 />Delete</button>
              </div>
            </div>}
          </details>
        ))}
        {section.list && <button className="addcard" onClick={add}><span><Plus /></span>Add {section.item}</button>}
      </div>
      {section.list && !shown.length && <p className="card empty">{byDay ? 'No classes on this day.' : 'Nothing here yet.'}</p>}
      <div className={`save ${changed || note ? 'on' : ''}`}>
        <span role="status" className={note ? (note.ok ? 'ok' : 'bad') : ''}>{note?.text ?? (changed ? 'You have unsaved changes' : '')}</span>
        <button className="btn main" onClick={save} disabled={busy || !changed}>{busy ? 'Saving…' : 'Save changes'}</button>
      </div>
    </section>
  );
}

function EnquiryRow({ e, act, brief }: { e: Enquiry; act: Act; brief?: boolean }) {
  return (
    <article className={`enq ${brief ? 'brief' : ''}`}>
      <span className="face">{initials(e.name)}</span>
      <div className="what"><b>{e.name}</b><small>{showPhone(e.mobile)}{!brief && ` · ${when(e.created)}`}</small></div>
      <div className="about"><b className={`kind ${e.kind}`}>{KIND_ICONS[e.kind]}{KINDS[e.kind] ?? e.kind}</b><small>{brief ? when(e.created) : Object.entries(e.details).map(([k, v]) => `${k}: ${v}`).join(' · ')}</small></div>
      <select className={`pill ${e.status}`} aria-label={`Status for ${e.name}`} value={e.status} onChange={(x) => act(e.id, x.target.value)}>{Object.entries(STATUSES).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
      <div className="row tools">
        <a className="icon wa" title="Reply on WhatsApp" aria-label={`Reply to ${e.name} on WhatsApp`} target="_blank" rel="noopener" href={greeting(e)}><MessageCircle /><span>WhatsApp</span></a>
        <a className="icon" title="Call" aria-label={`Call ${e.name}`} href={`tel:+${e.mobile}`}><Phone /><span>Call</span></a>
        {!brief && <button className="icon danger" title="Delete" aria-label={`Delete the enquiry from ${e.name}`} onClick={async () => { if (await ask({ title: 'Delete this enquiry?', text: `The enquiry from ${e.name} will be removed. You cannot undo this.`, yes: 'Delete' })) act(e.id, null); }}><Trash2 /></button>}
      </div>
    </article>
  );
}

function Enquiries({ list, act }: { list: Enquiry[]; act: Act }) {
  const [status, setStatus] = useState(''); const [kind, setKind] = useState(''); const [find, setFind] = useState('');
  const q = find.trim().toLowerCase(), digits = q.replace(/\D/g, '');
  const match = list.filter((e) => (!kind || e.kind === kind) && (!q || e.name.toLowerCase().includes(q) || (digits.length > 2 && e.mobile.includes(digits)) || Object.values(e.details).some((v) => v.toLowerCase().includes(q))));
  const shown = match.filter((e) => !status || e.status === status);
  return (
    <section>
      <Head icon="enquiries" title="Enquiries" text="Everyone who filled in a form on your website."><button className="btn" disabled={!shown.length} onClick={() => download(shown)}><Download />Download for Excel</button></Head>
      <div className="filters">
        <label className="search"><Search /><input type="search" aria-label="Search enquiries" placeholder="Search name or mobile" value={find} onChange={(e) => setFind(e.target.value)} /></label>
        <select aria-label="Type of enquiry" value={kind} onChange={(e) => setKind(e.target.value)}><option value="">All types</option>{Object.entries(KINDS).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
      </div>
      <div className="chips">{[['', 'All'], ...Object.entries(STATUSES)].map(([k, t]) => <button key={k} aria-pressed={status === k} onClick={() => setStatus(k)}>{t}<span>{match.filter((e) => !k || e.status === k).length}</span></button>)}</div>
      {shown.length > 0 ? <div className="card list">{shown.map((e) => <EnquiryRow key={e.id} e={e} act={act} />)}</div>
        : <p className="card empty">{list.length ? 'No enquiries match. Try another filter.' : "No enquiries yet. Requests from your website's forms will appear here."}</p>}
    </section>
  );
}

/** Enquiries per day for the last 7 days. One series, so one colour and no legend. */
function Week({ list }: { list: Enquiry[] }) {
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - 6 + i); return { d, n: list.filter((e) => new Date(e.created).toDateString() === d.toDateString()).length }; });
  const max = Math.max(1, ...days.map((x) => x.n));
  return (
    <div className="card week">
      <div className="cardhead"><h2>Enquiries this week</h2><small>{days.reduce((a, x) => a + x.n, 0)} in 7 days</small></div>
      <ol>{days.map(({ d, n }, i) => {
        const full = d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' });
        return <li key={full} tabIndex={0} aria-label={`${full}: ${n}`}><span className="tip" aria-hidden="true">{full}: {n}</span><span className="plot"><b>{n || ''}</b><i style={{ height: `${(n / max) * 78}%` }} /></span><small>{i === 6 ? 'Today' : d.toLocaleDateString('en-IN', { weekday: 'short' })}</small></li>;
      })}</ol>
    </div>
  );
}

function Dashboard({ list, act, content, go }: { list: Enquiry[]; act: Act; content: State['content']; go: (t: string) => void }) {
  const count = (f: (e: Enquiry) => boolean) => list.filter(f).length;
  const week = Date.now() - 7 * 864e5, hour = new Date().getHours(), fresh = count((e) => e.status === 'new');
  const s = content.settings as Row, trainers = content.trainers as Row[], branches = content.branches as Row[];
  const noPhoto = trainers.filter((t) => !t.photo).length;
  const todo: [boolean, string, string][] = [
    [Boolean(s.heroPhoto), 'Add a real photo of your gym', 'settings'],
    [Boolean(s.timings) && !/message us/i.test(String(s.timings)), 'Add your opening hours', 'settings'],
    [trainers.length > 0 && !noPhoto, noPhoto ? `Add photos for ${noPhoto} trainer${noPhoto > 1 ? 's' : ''}` : 'Add your trainers', 'trainers'],
    [branches.some((b) => b.name), 'Name your next franchise', 'branches'],
    [Boolean(s.maps), 'Add your Google Maps link', 'settings'],
  ];
  const done = todo.filter((t) => t[0]).length;
  return (
    <section>
      <div className="banner">
        <img src={String(s.heroPhoto || gym)} className={s.heroPhoto ? '' : 'gold-photo'} alt="" />
        <div><p>{hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'}, AQube Fitness</p>
          <h1 className="font-display">{fresh ? `${fresh} new ${fresh === 1 ? 'enquiry' : 'enquiries'} waiting` : 'All enquiries answered'}</h1>
          <div className="row"><button className="btn main" onClick={() => go('enquiries')}><Inbox />{fresh ? 'Reply now' : 'See enquiries'}</button><a className="btn ghost" href={DEMO ? '../' : '/'} target="_blank"><ExternalLink />Open website</a></div></div>
      </div>
      <div className="stats">
        {([
          ['New enquiries', fresh, 'Waiting for a reply', 'gold', <Bell />], ['Last 7 days', count((e) => +new Date(e.created) > week), 'Enquiries received', 'blue', <CalendarCheck />],
          ['Joined', count((e) => e.status === 'joined'), 'Became members', 'green', <Trophy />], ['Franchise interest', count((e) => e.kind === 'franchise'), 'Want to open one', 'dark', <Building2 />],
        ] as [string, number, string, string, ReactNode][]).map(([t, n, d, tone, icon]) => (
          <button className={`card stat ${tone}`} key={t} onClick={() => go('enquiries')}><span className="tile">{icon}</span><span className="name">{t}</span><strong>{n}</strong><small>{d}</small></button>
        ))}
      </div>
      <div className="cols">
        <div className="card">
          <div className="cardhead"><h2>Latest enquiries</h2><button className="link" onClick={() => go('enquiries')}>See all <ArrowUpRight /></button></div>
          <div className="list">{list.slice(0, 5).map((e) => <EnquiryRow key={e.id} e={e} act={act} brief />)}</div>
          {!list.length && <p className="empty">No enquiries yet.</p>}
        </div>
        <div className="side"><Week list={list} />
        <div className="card">
          <div className="cardhead"><h2><Sparkles />Finish your website</h2><small>{done} of {todo.length} done</small></div>
          <progress aria-label="Website setup" max={todo.length} value={done} />
          <ul className="todo">{todo.map(([ok, t, to]) => <li key={t}><button className={ok ? 'done' : ''} onClick={() => go(to)}>{ok ? <Check /> : <Circle />}{t}</button></li>)}</ul>
        </div></div>
      </div>
    </section>
  );
}

function Account({ demo, onError }: { demo?: boolean; onError: (e: Error) => void }) {
  const [current, setCurrent] = useState(''); const [next, setNext] = useState(''); const [copied, setCopied] = useState(false);
  const [b, setB] = useState<[boolean, string]>([true, '']);
  const run = async (e: FormEvent, set: (v: [boolean, string]) => void, job: () => Promise<string>) => { e.preventDefault(); try { set([true, await job()]); } catch (x) { if (x instanceof LoggedOut) onError(x); else set([false, (x as Error).message]); } };
  const reply = 'Thank you for contacting AQube Fitness! We have received your message and will reply shortly. Visit us: 2nd Floor, Majestic Memories, 90 Palkhi Road, Tarawade Vasti, Hadapsar, Pune.';
  return (
    <section>
      <Head icon="account" title="Account" text="WhatsApp replies and your password." />
      <div className="card group">
        <h2>Automatic WhatsApp reply (free)</h2>
        <p>When someone sends a form on your website, WhatsApp opens on their phone with a ready message to your number. You can change the number under Gym details.</p>
        <ol><li>Use the free WhatsApp Business app on that number.</li><li>Open Settings, Business tools, Greeting message, and turn it on.</li><li>Paste this message:</li></ol>
        <p className="quote">{reply}</p>
        <button className="btn small" onClick={() => navigator.clipboard?.writeText(reply).then(() => setCopied(true), () => {})}>{copied ? 'Copied' : 'Copy message'}</button>
      </div>
      <div className="card group">
        {demo ? <><h2>Password</h2><p>This demo opens without a password. Your real admin panel will have one.</p></> : <form className="form" onSubmit={(e) => run(e, setB, async () => { await api('password', 'PUT', { current, next }); setCurrent(''); setNext(''); return 'Password changed. Other devices are logged out.'; })}>
          <h2 className="wide">Change password</h2>
          <div><label htmlFor="cur">Current password</label><input id="cur" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} /></div>
          <div><label htmlFor="nxt">New password</label><input id="nxt" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} /><small>At least 10 characters</small></div>
          <div className="wide row"><button className="btn main">Change password</button><span role="status" className={b[0] ? 'ok' : 'bad'}>{b[1]}</span></div>
        </form>}
      </div>
    </section>
  );
}

function Admin() {
  const [state, setState] = useState<State | null>(null); const [ready, setReady] = useState(false); const [error, setError] = useState('');
  const [tab, setTab] = useState('dashboard'); const [dirty, setDirty] = useState(false); const [menu, setMenu] = useState(false);
  const [list, setList] = useState<Enquiry[]>([]);
  const onError = useCallback((e: Error) => { if (e instanceof LoggedOut) setState(null); else setError(e.message); }, []);
  const refresh = useCallback(() => api('enquiries').then((l) => { setList(l); setError(''); }).catch(onError), [onError]);
  const load = useCallback(() => { setError(''); return api('state').then(setState).catch(onError).finally(() => setReady(true)); }, [onError]);
  useEffect(() => { load(); }, [load]);
  const inside = Boolean(state);
  useEffect(() => {
    if (!inside) return;
    refresh();
    const t = setInterval(refresh, 30000), stop = DEMO ? onDemoEnquiry(refresh) : () => {};
    return () => { clearInterval(t); stop(); };
  }, [inside, refresh]);
  useEffect(() => { const h = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); }; addEventListener('beforeunload', h); return () => removeEventListener('beforeunload', h); }, [dirty]);
  useEffect(() => { const h = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false); }; addEventListener('keydown', h); return () => removeEventListener('keydown', h); }, []);
  const fresh = useMemo(() => list.filter((e) => e.status === 'new').length, [list]);
  if (!ready) return null;
  if (error && !state) return <div className="adm"><div className="login"><p className="card bad" role="alert">{error}</p></div></div>;
  if (!state) return <div className="adm"><Login done={load} /></div>;
  const act: Act = (id, status) => { (status ? api('enquiries/' + id, 'PATCH', { status }) : api('enquiries/' + id, 'DELETE')).then(refresh).catch(onError); };
  const go = async (t: string) => { setMenu(false); if (t !== tab && (!dirty || await askLeave())) { setDirty(false); setTab(t); scrollTo({ top: 0, behavior: 'instant' }); } };
  const item = (k: string, t: string) => <button key={k} aria-current={tab === k ? 'page' : undefined} onClick={() => go(k)}>{ICONS[k]}{t}{k === 'enquiries' && fresh > 0 && <span className="count" aria-label={`${fresh} new`}>{fresh}</span>}</button>;
  return (
    <div className="adm app">
      <AskBox />
      <div className="bar"><img src={logo} alt="AQube Fitness" /><button className="icon" aria-label="Open menu" aria-expanded={menu} onClick={() => setMenu(true)}><Menu /></button></div>
      {menu && <div className="shade" onClick={() => setMenu(false)} />}
      <aside className={menu ? 'open' : ''}>
        <div className="brand"><img src={logo} alt="AQube Fitness" /><button className="icon" aria-label="Close menu" onClick={() => setMenu(false)}><X /></button></div>
        <nav aria-label="Sections">
          {item('dashboard', 'Dashboard')}{item('enquiries', 'Enquiries')}
          <h2>Website</h2>{Object.entries(SECTIONS).map(([k, v]) => item(k, v.title))}
          <h2>Admin</h2>{item('account', 'Account')}
        </nav>
        <div className="out">
          <a id="view-site" href={DEMO ? '../' : '/'} target="_blank"><ExternalLink />View website</a>
          {!state.demo && <button onClick={async () => { if (!dirty || await askLeave()) api('logout', 'POST').then(() => { setDirty(false); setState(null); }).catch(onError); }}><LogOut />Log out</button>}
        </div>
      </aside>
      <main>
        {DEMO && <div className="demo"><p><b>Demo.</b> These enquiries are samples. Your changes stay in this browser and show on the website when you open it here.</p><button className="btn small" onClick={async () => { if (await ask({ title: 'Reset the demo?', text: 'All changes you made in this browser will be cleared.', yes: 'Reset' })) { resetDemo(); setDirty(false); setTimeout(() => location.reload()); } }}>Reset demo</button></div>}
        {error && <p className="card bad alert" role="alert">{error}</p>}
        {tab === 'dashboard' ? <Dashboard list={list} act={act} content={state.content} go={go} /> : tab === 'enquiries' ? <Enquiries list={list} act={act} /> : tab === 'account' ? <Account demo={state.demo} onError={onError} />
          : <Editor key={tab} name={tab} saved={state.content[tab]} setDirty={setDirty} onError={onError} onSaved={(d) => setState((s) => s && { ...s, content: { ...s.content, [tab]: d } })} />}
      </main>
    </div>
  );
}
createRoot(document.getElementById('root')!).render(<Admin />);
