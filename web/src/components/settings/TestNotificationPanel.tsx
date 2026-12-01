import { useState } from 'react';
import { testNotification } from '../../lib/settings';
import { Field } from '../ui';
import { IconCheck, IconX } from '../icons';

export default function TestNotificationPanel() {
  const [channel, setChannel] = useState<'email' | 'telegram'>('email');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  async function sendTest() {
    setSending(true);
    setResult(null);
    try {
      const response = await testNotification({ channel });
      setResult({
        ok: response.ok,
        message: response.message ?? `Test ${channel} sent successfully.`,
      });
    } catch (e) {
      setResult({ ok: false, message: e instanceof Error ? e.message : 'Send failed' });
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      <div className="row bottom">
        <Field label="Channel" htmlFor="test-notification-channel">
          <select id="test-notification-channel" className="input" value={channel} onChange={e => setChannel(e.target.value as 'email' | 'telegram')}>
            <option value="email">Email (SMTP)</option>
            <option value="telegram">Telegram</option>
          </select>
        </Field>

        <button type="button" onClick={sendTest} disabled={sending} className="btn" style={{ minHeight: 46 }}>
          {sending ? 'Sending…' : 'Send test'}
        </button>
      </div>

      {result && (
        <p className={`msg with-icon ${result.ok ? 'ok' : 'err'}`} role="status" style={{ marginTop: 12 }}>
          {result.ok ? <IconCheck size={16} /> : <IconX size={16} />} {result.message}
        </p>
      )}
    </div>
  );
}
