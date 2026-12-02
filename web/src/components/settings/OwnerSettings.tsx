import { useState } from 'react';
import { put } from '../../lib/api';
import { Field, Feedback } from '../ui';

interface OwnerData {
  displayName: string;
  email: string;
  phone: string | null;
  timezone: string;
}

interface Props {
  data: OwnerData;
  onSaved: () => void;
}

const TIMEZONES = [
  'UTC', 'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
  'America/Toronto', 'America/Vancouver', 'Europe/London', 'Europe/Paris', 'Europe/Berlin',
  'Europe/Amsterdam', 'Asia/Tokyo', 'Asia/Shanghai', 'Asia/Singapore', 'Asia/Kolkata',
  'Australia/Sydney', 'Pacific/Auckland',
];

export default function OwnerSettings({ data, onSaved }: Props) {
  const [displayName, setDisplayName] = useState(data.displayName);
  const [email, setEmail] = useState(data.email);
  const [phone, setPhone] = useState(data.phone ?? '');
  const [timezone, setTimezone] = useState(data.timezone);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await put('/api/settings/owner', {
        displayName,
        email,
        phone: phone.trim() || null,
        timezone,
      });
      setSuccess('Profile saved.');
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form">
      <Field label="Display Name" htmlFor="owner-display-name">
        <input id="owner-display-name" className="input" value={displayName} onChange={e => setDisplayName(e.target.value)} required />
      </Field>
      <Field label="Email" htmlFor="owner-email">
        <input id="owner-email" className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
      </Field>
      <Field label="Phone (optional)" htmlFor="owner-phone">
        <input id="owner-phone" className="input" type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+1 555 000 0000" />
      </Field>
      <Field label="Timezone" htmlFor="owner-timezone">
        <select id="owner-timezone" className="input" value={timezone} onChange={e => setTimezone(e.target.value)}>
          {TIMEZONES.map(tz => (
            <option key={tz} value={tz}>{tz}</option>
          ))}
          {!TIMEZONES.includes(timezone) && <option value={timezone}>{timezone}</option>}
        </select>
      </Field>

      <Feedback error={error} success={success} />

      <div>
        <button type="submit" disabled={saving} className="btn primary">
          {saving ? 'Saving…' : 'Save Profile'}
        </button>
      </div>
    </form>
  );
}
