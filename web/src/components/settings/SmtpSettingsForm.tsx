import { useState } from 'react';
import { put } from '../../lib/api';
import { Field, Feedback, Stamp } from '../ui';

interface SmtpStatus {
  configured: boolean;
  hasPassword: boolean;
  host?: string;
  port?: number;
  user?: string;
  fromEmail?: string;
  secure?: boolean;
}

interface Props {
  status: SmtpStatus;
  onSaved: () => void;
}

export default function SmtpSettingsForm({ status, onSaved }: Props) {
  const [host, setHost] = useState(status.host ?? '');
  const [port, setPort] = useState(String(status.port ?? 587));
  const [user, setUser] = useState(status.user ?? '');
  const [password, setPassword] = useState('');
  const [fromEmail, setFromEmail] = useState(status.fromEmail ?? '');
  const [secure, setSecure] = useState(status.secure ?? false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await put('/api/settings/notifications/smtp', { host, port: parseInt(port), user, password, fromEmail, secure });
      setPassword('');
      setSuccess('SMTP settings saved.');
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form">
      <div>
        <Stamp tone={status.configured ? 'ok' : 'warn'}>{status.configured ? 'Configured' : 'Not configured'}</Stamp>
      </div>

      <div className="cols wide-first">
        <Field label="Host" htmlFor="smtp-host">
          <input id="smtp-host" className="input" value={host} onChange={e => setHost(e.target.value)} placeholder="smtp.example.com" required />
        </Field>
        <Field label="Port" htmlFor="smtp-port">
          <input id="smtp-port" className="input" type="number" value={port} onChange={e => setPort(e.target.value)} required />
        </Field>
      </div>

      <Field label="Username" htmlFor="smtp-user">
        <input id="smtp-user" className="input" value={user} onChange={e => setUser(e.target.value)} placeholder="user@example.com" required />
      </Field>

      <Field label={<>Password{status.hasPassword ? ' (leave blank to keep existing)' : ''}</>} htmlFor="smtp-password">
        <input id="smtp-password" className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder={status.hasPassword ? '••••••••' : 'Enter password'} />
      </Field>

      <Field label="From email" htmlFor="smtp-from-email">
        <input id="smtp-from-email" className="input" type="email" value={fromEmail} onChange={e => setFromEmail(e.target.value)} required />
      </Field>

      <label htmlFor="smtp-secure" className="check">
        <input id="smtp-secure" type="checkbox" checked={secure} onChange={e => setSecure(e.target.checked)} />
        <span>Use TLS/SSL</span>
      </label>

      <Feedback error={error} success={success} />

      <div>
        <button type="submit" disabled={saving} className="btn primary">
          {saving ? 'Saving…' : 'Save SMTP'}
        </button>
      </div>
    </form>
  );
}
