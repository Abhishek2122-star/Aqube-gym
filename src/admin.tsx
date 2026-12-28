import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import logo from './assets/aqube-logo.webp';
import { DAYS, SECTIONS, type Field } from '../shared/schema.mjs';
import { demoApi, resetDemo } from './demo';
import './index.css';
import './admin.css';

type Row = Record<string, unknown> & { id?: string };
type State = { content: Record<string, Row | Row[]>; demo?: boolean };
type Enquiry = { id: number; created: string; kind: string; name: string; mobile: string; details: Record<string, string>; status: string };

// The server marks this page when it sends it. Without the mark there is no server, so run the demo.
const DEMO = !document.querySelector('meta[name=has-server]') && !import.meta.env.DEV;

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

function Login({ done }: { done: () => void }) {
  const [password, setPassword] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setError('');
    try { await api('login', 'POST', { password }); done(); } catch (x) { setError((x as Error).message); setBusy(false); }
  };
  return (
    <form className="login" onSubmit={submit}>
      <img src={logo} alt="AQube Fitness" /><h1>Admin login</h1>
      <div><label htmlFor="pw">Password</label><input id="pw" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus /></div>
      {error && <p className="bad" role="alert">{error}</p>}
      <button className="btn main" disabled={busy}>Log in</button>
    </form>
  );
}

function Input({ id, field, value, set, fail }: { id: string; field: Field; value: unknown; set: (v: unknown) => void; fail: (e: Error) => void }) {
  const [busy, setBusy] = useState(false);
  const text = String(value ?? '');
  const hint = field.hint && <small>{field.hint}</small>;
  if (field.type === 'bool') return <label className="check" htmlFor={id}><input id={id} type="checkbox" checked={value === true} onChange={(e) => set(e.target.checked)} />{field.label}</label>;
  const label = <label htmlFor={id}>{field.label}{field.required ? ' *' : ''}</label>;
  if (field.type === 'image') {
    const pick = async (file?: File) => {
      if (!file) return; setBusy(true);
      try { set((await api('upload', 'POST', file)).url); } catch (e) { fail(e as Error); } finally { setBusy(false); }
    };
    return (
      <div className="wide">{label}<div className="row">
        {text && <img className="photo" src={text} alt="" />}
        <input id={id} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
        {text && <button type="button" className="btn danger" onClick={() => set('')}>Remove photo</button>}
        <small>{busy ? 'Uploading…' : 'JPG, PNG or WebP, under 6 MB'}</small>
      </div></div>
    );
  }
  if (field.type === 'day') return <div>{label}<select id={id} value={text} onChange={(e) => set(e.target.value)}>{DAYS.map((d) => <option key={d}>{d}</option>)}</select></div>;
  if (field.type === 'lines') return <div className="wide">{label}<textarea id={id} rows={5} value={Array.isArray(value) ? value.join('\n') : ''} onChange={(e) => set(e.target.value.split('\n'))} />{hint}</div>;
  if (field.type === 'area') return <div className="wide">{label}<textarea id={id} rows={3} value={text} onChange={(e) => set(e.target.value)} />{hint}</div>;
  return <div>{label}<input id={id} type={field.type === 'phone' ? 'tel' : field.type === 'url' ? 'url' : 'text'} value={text} placeholder={field.type === 'url' ? 'https://' : ''} onChange={(e) => set(e.target.value)} />{hint}</div>;
}

function Editor({ name, saved, onSaved, setDirty, onError }: { name: string; saved: Row | Row[]; onSaved: (d: Row | Row[]) => void; setDirty: (d: boolean) => void; onError: (e: Error) => void }) {
  const section = SECTIONS[name];
  const [data, setData] = useState(saved); const [changed, setChanged] = useState(false); const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null); const [open, setOpen] = useState('');
  const change = (d: Row | Row[]) => { setData(d); setChanged(true); setDirty(true); setNote(null); };
  const fail = (e: Error) => { if (e instanceof LoggedOut) onError(e); else setNote({ ok: false, text: e.message }); };
  const save = async () => {
    setBusy(true);
    try { const r = await api('content/' + name, 'PUT', { data }); setData(r.data); onSaved(r.data); setChanged(false); setDirty(false); setNote({ ok: true, text: 'Saved. The website is updated.' }); }
    catch (e) { fail(e as Error); } finally { setBusy(false); }
  };
  const form = (row: Row, update: (r: Row) => void, key: string) => <div className="form">{section.fields.map((f) => <Input key={f.key} id={`${key}-${f.key}`} field={f} value={row[f.key]} set={(v) => update({ ...row, [f.key]: v })} fail={fail} />)}</div>;
  const rows = section.list ? (data as Row[]) : [];
  const move = (i: number, by: number) => { const n = [...rows]; [n[i], n[i + by]] = [n[i + by], n[i]]; change(n); };
  const add = () => {
    const id = 'n' + Date.now().toString(36);
    change([...rows, { id, ...Object.fromEntries(section.fields.map((f) => [f.key, f.type === 'bool' ? false : f.type === 'lines' ? [] : f.type === 'day' ? 'Mon' : ''])) }]);
    setOpen(id);
  };
  const side = (r: Row) => name === 'branches' ? (r.open ? 'Open' : 'Coming soon') : name === 'classes' ? `${r.day}, ${r.time}` : String(r.specialty ?? r.price ?? r.date ?? '');
  return (
    <section>
      <div className="top"><h1>{section.title}</h1>{section.list && <button className="btn" onClick={add}>Add {section.item}</button>}</div>
      {section.help && <p className="hint">{section.help}</p>}
      {!section.list && form(data as Row, change, name)}
      {rows.map((r, i) => (
        <details key={r.id} open={open === r.id}>
          <summary onClick={(e) => { e.preventDefault(); setOpen(open === r.id ? '' : r.id!); }}>{String(r[section.name!] || `New ${section.item}`)}<span>{side(r)}</span></summary>
          {open === r.id && <>
            {form(r, (n) => change(rows.map((x) => (x.id === r.id ? n : x))), r.id!)}
            <div className="row" style={{ paddingBottom: 22 }}>
              <button className="btn" disabled={i === 0} onClick={() => move(i, -1)}>Move up</button><button className="btn" disabled={i === rows.length - 1} onClick={() => move(i, 1)}>Move down</button>
              <button className="btn danger" onClick={() => confirm(`Delete this ${section.item}?`) && change(rows.filter((x) => x.id !== r.id))}>Delete</button>
            </div>
          </>}
        </details>
      ))}
      {section.list && !rows.length && <p className="hint">Nothing here yet.</p>}
      <div className="save"><button className="btn main" onClick={save} disabled={busy || !changed}>{busy ? 'Saving…' : 'Save changes'}</button>
        <span role="status" className={note?.ok ? 'ok' : 'bad'}>{note?.text ?? (changed ? 'You have unsaved changes' : '')}</span></div>
    </section>
  );
}

function Enquiries({ onError }: { onError: (e: Error) => void }) {
  const [list, setList] = useState<Enquiry[] | null>(null); const [error, setError] = useState('');
  const load = useCallback(() => api('enquiries').then((l) => { setList(l); setError(''); }).catch((e) => { if (e instanceof LoggedOut) onError(e); else setError(e.message); }), [onError]);
  useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, [load]);
  const act = (p: Promise<unknown>) => p.then(load).catch((e) => { if (e instanceof LoggedOut) onError(e); else setError(e.message); });
  const fresh = list?.filter((e) => e.status === 'new').length ?? 0;
  return (
    <section>
      <div className="top"><h1>Enquiries</h1><span className="hint">{fresh} new</span></div>
      {error && <p className="bad" role="alert">{error}</p>}
      {list?.length === 0 && <p className="hint">No enquiries yet. Requests from the website's trial form will appear here.</p>}
      {list?.map((e) => (
        <article className="enq" key={e.id}>
          <div><p className="row"><strong>{e.name}</strong>{e.status === 'new' && <span className="new">New</span>}</p>
            <p>+{e.mobile}</p><p>{[e.kind === 'trial' ? 'Free trial' : 'New branch alert', ...Object.entries(e.details).map(([k, v]) => `${k}: ${v}`)].join(' · ')}</p>
            <small>{new Date(e.created).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</small></div>
          <div className="row">
            <a className="btn main" target="_blank" rel="noopener" href={`https://wa.me/${e.mobile}?text=${encodeURIComponent(`Hi ${e.name}, this is AQube Fitness. Thank you for your enquiry. When would you like to visit us?`)}`}>WhatsApp</a>
            <a className="btn" href={`tel:+${e.mobile}`}>Call</a>
            <select aria-label={`Status for ${e.name}`} value={e.status} onChange={(x) => act(api('enquiries/' + e.id, 'PATCH', { status: x.target.value }))}><option value="new">New</option><option value="contacted">Contacted</option><option value="joined">Joined</option><option value="closed">Closed</option></select>
            <button className="btn danger" onClick={() => confirm(`Delete the enquiry from ${e.name}?`) && act(api('enquiries/' + e.id, 'DELETE'))}>Delete</button>
          </div>
        </article>
      ))}
    </section>
  );
}

function Account({ demo, onError }: { demo?: boolean; onError: (e: Error) => void }) {
  const [current, setCurrent] = useState(''); const [next, setNext] = useState('');
  const [b, setB] = useState<[boolean, string]>([true, '']);
  const run = async (e: FormEvent, set: (v: [boolean, string]) => void, job: () => Promise<string>) => { e.preventDefault(); try { set([true, await job()]); } catch (x) { if (x instanceof LoggedOut) onError(x); else set([false, (x as Error).message]); } };
  return (
    <section>
      <h1>Account</h1>
      <h2 style={{ margin: '20px 0 8px' }}>WhatsApp (free)</h2>
      <p>When someone sends the website form, WhatsApp opens on their phone with a ready message to your number. The number is under Gym details.</p>
      <p style={{ marginTop: 10 }}>To reply automatically, use the free WhatsApp Business app on that number: Settings, Business tools, Greeting message. Turn it on and paste this:</p>
      <p style={{ margin: '10px 0 26px', padding: 14, background: '#1b1b1b', borderRadius: 6 }}>Thank you for contacting AQube Fitness! We have received your message and will reply shortly. Visit us: 2nd Floor, Majestic Memories, 90 Palkhi Road, Tarawade Vasti, Hadapsar, Pune.</p>
      {demo ? <p className="hint">The real admin panel is protected by a password.</p> : <form className="form" onSubmit={(e) => run(e, setB, async () => { await api('password', 'PUT', { current, next }); setCurrent(''); setNext(''); return 'Password changed. Other devices are logged out.'; })}>
        <h2 className="wide">Change password</h2>
        <div><label htmlFor="cur">Current password</label><input id="cur" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} /></div>
        <div><label htmlFor="nxt">New password</label><input id="nxt" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} /><small>At least 10 characters</small></div>
        <div className="wide row"><button className="btn main">Change password</button><span role="status" className={b[0] ? 'ok' : 'bad'}>{b[1]}</span></div>
      </form>}
    </section>
  );
}

function Admin() {
  const [state, setState] = useState<State | null>(null); const [ready, setReady] = useState(false); const [error, setError] = useState('');
  const [tab, setTab] = useState('enquiries'); const [dirty, setDirty] = useState(false);
  const onError = useCallback((e: Error) => { if (e instanceof LoggedOut) setState(null); else setError(e.message); }, []);
  const load = useCallback(() => { setError(''); return api('state').then(setState).catch(onError).finally(() => setReady(true)); }, [onError]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { const h = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); }; addEventListener('beforeunload', h); return () => removeEventListener('beforeunload', h); }, [dirty]);
  if (!ready) return null;
  if (error && !state) return <div className="adm"><p className="bad" role="alert" style={{ paddingTop: 40 }}>{error}</p></div>;
  if (!state) return <div className="adm"><Login done={load} /></div>;
  const go = (t: string) => { if (t !== tab && (!dirty || confirm('Leave without saving your changes?'))) { setDirty(false); setTab(t); } };
  const tabs = [['enquiries', 'Enquiries'], ...Object.entries(SECTIONS).map(([k, v]) => [k, v.title]), ['account', 'Account']];
  return (
    <div className="adm">
      <header><img src={logo} alt="AQube Fitness" /><a className="btn" href={DEMO ? '../' : '/'} target="_blank">View website</a>{!state.demo && <button className="btn" onClick={() => { if (!dirty || confirm('Leave without saving your changes?')) api('logout', 'POST').then(() => { setDirty(false); setState(null); }).catch(onError); }}>Log out</button>}</header>
      {DEMO && <p className="demo"><span>Demo: changes are saved only in this browser. Open the website in this browser to see them.</span><button className="btn" onClick={() => { if (confirm('Clear all demo changes?')) { resetDemo(); setDirty(false); setTimeout(() => location.reload()); } }}>Reset demo</button></p>}
      <nav aria-label="Sections">{tabs.map(([k, t]) => <button key={k} aria-current={tab === k ? 'page' : undefined} onClick={() => go(k)}>{t}</button>)}</nav>
      <main>{tab === 'enquiries' ? <Enquiries onError={onError} /> : tab === 'account' ? <Account demo={state.demo} onError={onError} />
        : <Editor key={tab} name={tab} saved={state.content[tab]} setDirty={setDirty} onError={onError} onSaved={(d) => setState((s) => s && { ...s, content: { ...s.content, [tab]: d } })} />}</main>
    </div>
  );
}
createRoot(document.getElementById('root')!).render(<Admin />);
