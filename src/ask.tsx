import { useEffect, useRef, useState } from 'react';
import { TriangleAlert } from 'lucide-react';

type Question = { title: string; text: string; yes: string; no?: string };
let show: ((q: Question, answer: (ok: boolean) => void) => void) | null = null;

/** Asks in our own pop-up instead of the browser's. True when the person agrees. */
export const ask = (q: Question) => new Promise<boolean>((answer) => (show ? show(q, answer) : answer(false)));
export const askLeave = () => ask({ title: 'Leave without saving?', text: 'Your changes on this page will be lost.', yes: 'Leave without saving', no: 'Keep editing' });

/** The pop-up itself. Put it on the page once. */
export function AskBox() {
  const box = useRef<HTMLDialogElement>(null);
  const [now, setNow] = useState<{ q: Question; answer: (ok: boolean) => void } | null>(null);
  useEffect(() => { show = (q, answer) => setNow({ q, answer }); return () => { show = null; }; }, []);
  useEffect(() => { if (now) box.current?.showModal(); }, [now]);
  if (!now) return null;
  const close = (ok: boolean) => { box.current?.close(); setNow(null); now.answer(ok); };
  return (
    <dialog ref={box} className="ask" aria-labelledby="ask-title" aria-describedby="ask-text" onCancel={(e) => { e.preventDefault(); close(false); }} onClick={(e) => { if (e.target === e.currentTarget) close(false); }}>
      <div>
        <span className="tile"><TriangleAlert /></span>
        <h2 id="ask-title">{now.q.title}</h2>
        <p id="ask-text">{now.q.text}</p>
        <div className="row"><button className="btn main" autoFocus onClick={() => close(false)}>{now.q.no ?? 'Cancel'}</button><button className="btn yes" onClick={() => close(true)}>{now.q.yes}</button></div>
      </div>
    </dialog>
  );
}
