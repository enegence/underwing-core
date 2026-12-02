import { useState } from 'react';
import { put } from '../../lib/api';
import { Field, Feedback, Stamp } from '../ui';

interface TelegramStatus {
  configured: boolean;
  hasBotToken: boolean;
  chatId?: string;
}

interface Props {
  status: TelegramStatus;
  onSaved: () => void;
}

export default function TelegramSettingsForm({ status, onSaved }: Props) {
  const [botToken, setBotToken] = useState('');
  const [chatId, setChatId] = useState(status.chatId ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await put('/api/settings/notifications/telegram', { botToken, chatId });
      setBotToken('');
      setSuccess('Telegram settings saved.');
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

      <Field label={<>Bot token{status.hasBotToken ? ' (leave blank to keep existing)' : ''}</>} htmlFor="telegram-bot-token">
        <input id="telegram-bot-token" className="input" type="password" value={botToken} onChange={e => setBotToken(e.target.value)} placeholder={status.hasBotToken ? '••••••••' : '1234567890:ABC...'} />
      </Field>

      <Field label="Chat ID" htmlFor="telegram-chat-id">
        <input id="telegram-chat-id" className="input" value={chatId} onChange={e => setChatId(e.target.value)} placeholder="-1001234567890" required />
      </Field>

      <Feedback error={error} success={success} />

      <div>
        <button type="submit" disabled={saving} className="btn primary">
          {saving ? 'Saving…' : 'Save Telegram'}
        </button>
      </div>
    </form>
  );
}
