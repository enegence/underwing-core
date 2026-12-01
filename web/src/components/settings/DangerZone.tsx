import { useId, useState } from 'react';
import { post } from '../../lib/api';
import { IconWarn } from '../icons';

interface DangerActionProps {
  label: string;
  description: string;
  confirmText: string;
  buttonLabel: string;
  onConfirm: () => Promise<void>;
  disabled?: boolean;
  disabledReason?: string;
}

function DangerAction({ label, description, confirmText, buttonLabel, onConfirm, disabled, disabledReason }: DangerActionProps) {
  const inputId = useId();
  const [confirming, setConfirming] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const matches = input.toLowerCase() === confirmText.toLowerCase();

  async function execute() {
    if (!matches) return;
    setLoading(true);
    setResult('');
    try {
      await onConfirm();
      setResult('Done.');
      setConfirming(false);
      setInput('');
    } catch (err) {
      setResult(err instanceof Error ? err.message : 'Failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="sub">
      <div className="action-row">
        <div>
          <h3 className="h3">{label}</h3>
          <p className="text">
            {disabled ? disabledReason : description}
          </p>
        </div>
        <button type="button" disabled={disabled} onClick={() => setConfirming(!confirming)} className="btn danger">
          {buttonLabel}
        </button>
      </div>

      {confirming && !disabled && (
        <div className="confirm">
          <label htmlFor={inputId}>
            Type <strong>{confirmText}</strong> to confirm:
          </label>
          <div className="row">
            <input
              id={inputId}
              className="input bad grow"
              aria-label={`Type ${confirmText} to confirm ${label}`}
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder={confirmText}
              autoFocus
            />
            <button type="button" onClick={execute} disabled={!matches || loading} className="btn danger solid">
              {loading ? 'Working…' : 'Confirm'}
            </button>
          </div>
          {result && (
            <p className="msg err" role="status" style={{ marginTop: 8 }}>
              {result}
            </p>
          )}
        </div>
      )}
    </section>
  );
}

export default function DangerZone() {
  return (
    <div>
      <div className="tray">
        <strong>Before taking any action below, back up your data.</strong>
        <br />
        Back up <code>.env</code> and <code>data/underwing.db</code> together. Neither is useful without the other.
        An install set up before the rename keeps its database at <code>data/aegis.db</code>; use that name instead.
        <br />
        <span className="small">
          Quick backup:{' '}
          <code>
            sqlite3 data/underwing.db ".backup 'backup/underwing.db'"
          </code>
          {' '}and copy <code>.env</code>.
        </span>
      </div>

      <p className="alert" style={{ margin: '16px 0 22px' }}>
        <IconWarn size={18} />
        <span>These actions are irreversible or hard to undo. Proceed with caution.</span>
      </p>

      <DangerAction
        label="Clear Provider Credentials"
        description="Remove stored SMTP/Telegram/S3/Relay credentials from the database. Notifications and Packet Mirror will stop working."
        confirmText="clear credentials"
        buttonLabel="Clear Credentials"
        onConfirm={async () => { await post('/api/settings/danger/clear-credentials', {}); }}
      />

      <DangerAction
        label="Delete Local Packets"
        description="Delete all packet files from the local data directory. Packets stored in S3 are not affected."
        confirmText="delete packets"
        buttonLabel="Delete Packets"
        onConfirm={async () => { await post('/api/settings/danger/delete-packets', {}); }}
      />

      <DangerAction
        label="Factory Reset"
        description="Not yet available in this alpha release."
        confirmText="factory reset"
        buttonLabel="Reset"
        onConfirm={async () => {}}
        disabled={true}
        disabledReason="Factory reset is not available in alpha. Reinstall from scratch to reset."
      />
    </div>
  );
}
