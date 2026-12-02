import { useState } from 'react';
import { put } from '../../lib/api';
import { Field, Feedback } from '../ui';

interface PacketsData {
  retentionDays: number | null;
}

interface Props {
  data: PacketsData;
  onSaved: () => void;
}

export default function PacketSettings({ data, onSaved }: Props) {
  const [retentionDays, setRetentionDays] = useState(
    data.retentionDays != null ? String(data.retentionDays) : '',
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const days = retentionDays.trim() === '' ? null : parseInt(retentionDays, 10);
      await put('/api/settings/packets', { retentionDays: days });
      setSuccess('Packet settings saved.');
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="stack">
      <p className="text">
        Packets are encrypted archives of your estate information built by the worker.
        Retention controls how long old packets are kept after a new one is generated.
      </p>

      <form onSubmit={handleSubmit} className="form">
        <Field
          label="Retention Days (blank = keep forever)"
          htmlFor="packet-retention-days"
          hint={retentionDays ? <>Old packets deleted after {retentionDays} days</> : undefined}
        >
          <input
            id="packet-retention-days"
            className="input narrow"
            type="number"
            min={0}
            max={3650}
            value={retentionDays}
            onChange={e => setRetentionDays(e.target.value)}
            placeholder="e.g. 90"
          />
        </Field>

        <Feedback error={error} success={success} />

        <div>
          <button type="submit" disabled={saving} className="btn primary">
            {saving ? 'Saving…' : 'Save Packets'}
          </button>
        </div>
      </form>
    </div>
  );
}
