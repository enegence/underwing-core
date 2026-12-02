import { useState } from 'react';
import { put } from '../../lib/api';
import { Feedback, Stamp } from '../ui';

interface DeploymentData {
  mode: string;
}

interface Props {
  data: DeploymentData;
  onSaved: () => void;
}

const MODES = [
  {
    id: 'vault',
    label: 'Vault Mode',
    description: 'Packets stay on this server. Release requires this host to be running when the switch fires.',
    limitation: 'No automated release if this host goes offline.',
  },
  {
    id: 'dead_drop',
    label: 'Packet Mirror',
    description: 'Encrypted packets are mirrored to S3-compatible storage. The ciphertext survives if this host is lost.',
    limitation: 'Requires S3 credentials configured.',
  },
  {
    id: 'relay_monitoring',
    label: 'Relay Monitoring',
    description: 'An Underwing Relay service monitors your heartbeats. This does not automatically release. It only tracks.',
    limitation: 'Release execution still depends on this host unless Relay Escrow is also configured.',
  },
  {
    id: 'relay_escrow',
    label: 'Relay Escrow',
    description: 'Relay holds encrypted release material and can execute the release if this host is unavailable.',
    limitation: 'Requires a paired Underwing Relay subscription and full escrow setup.',
  },
];

export default function DeploymentSettings({ data, onSaved }: Props) {
  const [selected, setSelected] = useState(data.mode);
  const [acknowledged, setAcknowledged] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const changed = selected !== data.mode;

  async function handleSave() {
    if (!acknowledged) return;
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await put('/api/settings/deployment', { mode: selected });
      setSuccess('Deployment mode saved.');
      setAcknowledged(false);
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  const selectedMode = MODES.find(m => m.id === selected);

  return (
    <div className="stack">
      <p className="text">
        Deployment mode determines how and where your packets are stored and how release is triggered.
      </p>

      <div className="tiles">
        {MODES.map(mode => {
          const active = selected === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              className="tile"
              aria-pressed={active}
              onClick={() => { setSelected(mode.id); setAcknowledged(false); }}
            >
              <span className="tile-name">
                {mode.label}
                {data.mode === mode.id && <Stamp tone="ok">active</Stamp>}
              </span>
              <span className="tile-text">{mode.description}</span>
              <span className="tile-note">{mode.limitation}</span>
            </button>
          );
        })}
      </div>

      {changed && selectedMode && (
        <label htmlFor="deployment-acknowledgement" className="check">
          <input id="deployment-acknowledgement" type="checkbox" checked={acknowledged} onChange={e => setAcknowledged(e.target.checked)} />
          <span>I understand the limitations of {selectedMode.label} and that this affects how my release will be executed.</span>
        </label>
      )}

      <Feedback error={error} success={success} />

      {changed && (
        <div>
          <button type="button" onClick={handleSave} disabled={!acknowledged || saving} className="btn primary">
            {saving ? 'Saving…' : 'Save Mode'}
          </button>
        </div>
      )}
    </div>
  );
}
