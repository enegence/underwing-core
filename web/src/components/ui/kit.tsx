import type { ReactNode } from 'react';
import { IconCheck, IconWarn, IconX } from '../icons';

// The shared kit. Every class it uses is defined in index.css.

export type Tone = 'ok' | 'warn' | 'bad' | 'blue' | 'off' | 'plain';

/** A stamp: a ruled rectangle in mono capitals, the status badge of this app. */
export function Stamp({ tone = 'plain', children, wrap }: { tone?: Tone; children: ReactNode; wrap?: boolean }) {
  const classes = ['stamp', tone === 'plain' ? '' : tone, wrap ? 'wrap' : ''].filter(Boolean).join(' ');
  return <span className={classes}>{children}</span>;
}

/** The round mark that starts a line in a checklist: done, needs a look, or not done. */
export function Mark({ state }: { state: 'ok' | 'warn' | 'no' }) {
  return (
    <span className={`tick${state === 'ok' ? '' : ` ${state}`}`} aria-hidden="true">
      {state === 'ok' ? <IconCheck size={12} /> : state === 'warn' ? <IconWarn size={12} /> : <IconX size={12} />}
    </span>
  );
}

/** The head of a sheet: its title, a line of direction, and at most one action. */
export function PageHead({ title, lede, children }: { title: ReactNode; lede?: ReactNode; children?: ReactNode }) {
  return (
    <header className="sh">
      <div>
        <h1 className="title">{title}</h1>
        {lede && <p className="lede">{lede}</p>}
      </div>
      {children}
    </header>
  );
}

/** A section of a sheet: its heading stands in the margin, its content beside the red margin rule. */
export function Section({ title, note, children }: { title: ReactNode; note?: ReactNode; children: ReactNode }) {
  return (
    <section className="sec">
      <div>
        <h2 className="h2">{title}</h2>
        {note && <span className="sec-note">{note}</span>}
      </div>
      <div>{children}</div>
    </section>
  );
}

/** A label above its control. */
export function Field({ label, htmlFor, hint, children }: { label: ReactNode; htmlFor?: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <div className="field">
      {htmlFor ? <label className="label" htmlFor={htmlFor}>{label}</label> : <div className="label">{label}</div>}
      {children}
      {hint && <div className="hint">{hint}</div>}
    </div>
  );
}

/** A line of feedback under a form: what went wrong, or that it worked. */
export function Feedback({ error, success }: { error?: string; success?: string }) {
  return (
    <>
      {error && <div className="msg err" role="alert">{error}</div>}
      {success && <div className="msg ok" role="status">{success}</div>}
    </>
  );
}

/** The words shown while a page fetches its data, or when the fetch failed. */
export function PageState({ error }: { error?: string }) {
  return error
    ? <div className="quiet-state"><p className="alert" role="alert">{error}</p></div>
    : <div className="quiet-state" role="status">Loading…</div>;
}
