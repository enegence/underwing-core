import { useState, useEffect } from 'react';
import { get, post, put } from '../../lib/api';
import type { Switch, Contact, EstateItem } from '@underwing/shared';
import { Field } from '../ui';

const DEPLOYMENT_COPY: Record<string, string> = {
  vault: 'Vault Mode stores and organizes your legacy information locally. It does not guarantee automated release if this machine is offline, destroyed, inaccessible, or unable to notify your contacts.',
  dead_drop: 'Packet Mirror uploads an encrypted packet to S3-compatible storage. Your release material survives server loss, but automated notification may still require this host.',
  relay_monitoring: 'Relay Monitoring lets Underwing Relay detect when you go offline and send alerts. Final release may still require your local host.',
  relay_escrow: 'Relay Escrow enables Underwing Relay to execute your release policy if you remain offline beyond your threshold. Requires explicit trust acknowledgement.',
  hosted: 'Hosted mode delegates full release management to Underwing servers. No local host required.',
};

interface Props {
  existing?: Switch;
  onSaved: (sw: Switch) => void;
  onCancel: () => void;
}

export default function SwitchForm({ existing, onSaved, onCancel }: Props) {
  const [name, setName] = useState(existing?.name ?? '');
  const [mode, setMode] = useState<'trip' | 'heartbeat'>(existing?.mode ?? 'heartbeat');
  const [deploymentMode, setDeploymentMode] = useState<string>(existing?.deploymentMode ?? 'vault');
  const [triggerAt, setTriggerAt] = useState(existing?.triggerAt ? existing.triggerAt.slice(0, 16) : '');
  const [heartbeatIntervalDays, setHeartbeatIntervalDays] = useState(String(existing?.heartbeatIntervalDays ?? 7));
  const [warningWindowDays, setWarningWindowDays] = useState(String(existing?.warningWindowDays ?? 3));
  const [gracePeriodHours, setGracePeriodHours] = useState(String(existing?.gracePeriodHours ?? 72));
  const [selectedContactIds, setSelectedContactIds] = useState<number[]>(existing?.selectedContactIds ?? []);
  const [selectedEstateItemIds, setSelectedEstateItemIds] = useState<number[]>(existing?.selectedEstateItemIds ?? []);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [estateItems, setEstateItems] = useState<EstateItem[]>([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([get<Contact[]>('/api/contacts'), get<EstateItem[]>('/api/estate-items')])
      .then(([contactRows, estateRows]) => {
        setContacts(Array.isArray(contactRows) ? contactRows : []);
        setEstateItems(Array.isArray(estateRows) ? estateRows : []);
      })
      .catch(() => {
        setContacts([]);
        setEstateItems([]);
      });
  }, []);

  function toggleId<T extends number>(ids: T[], id: T): T[] {
    return ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id];
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);
    const payload = {
      name,
      mode,
      deploymentMode,
      triggerAt: mode === 'trip' && triggerAt ? new Date(triggerAt).toISOString() : undefined,
      heartbeatIntervalDays: mode === 'heartbeat' ? parseInt(heartbeatIntervalDays) : undefined,
      warningWindowDays: parseInt(warningWindowDays),
      gracePeriodHours: parseInt(gracePeriodHours),
      selectedContactIds,
      selectedEstateItemIds,
    };
    try {
      const saved = existing
        ? await put<Switch>(`/api/switches/${existing.id}`, payload)
        : await post<Switch>('/api/switches', payload);
      onSaved(saved);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form">
      <Field label="Name" htmlFor="switch-name">
        <input id="switch-name" className="input" value={name} onChange={e => setName(e.target.value)} required placeholder="e.g. Primary switch" />
      </Field>

      <div className="cols">
        <Field label="Mode" htmlFor="switch-mode">
          <select id="switch-mode" className="input" value={mode} onChange={e => setMode(e.target.value as 'trip' | 'heartbeat')}>
            <option value="heartbeat">Heartbeat</option>
            <option value="trip">Trip (date-based)</option>
          </select>
        </Field>
        <Field label="Deployment mode" htmlFor="switch-deployment-mode">
          <select id="switch-deployment-mode" className="input" value={deploymentMode} onChange={e => setDeploymentMode(e.target.value)}>
            <option value="vault">Vault</option>
            <option value="dead_drop">Packet Mirror</option>
            <option value="relay_monitoring">Relay Monitoring</option>
            <option value="relay_escrow">Relay Escrow</option>
            <option value="hosted">Hosted</option>
          </select>
        </Field>
      </div>

      <p className="tray">{DEPLOYMENT_COPY[deploymentMode]}</p>

      {mode === 'trip' && (
        <Field label="Trigger date/time" htmlFor="switch-trigger-at">
          <input id="switch-trigger-at" className="input mid" type="datetime-local" value={triggerAt} onChange={e => setTriggerAt(e.target.value)} required />
        </Field>
      )}

      {mode === 'heartbeat' && (
        <Field label="Heartbeat interval (days)" htmlFor="switch-heartbeat-interval-days">
          <input id="switch-heartbeat-interval-days" className="input narrow" type="number" min={1} max={365} value={heartbeatIntervalDays} onChange={e => setHeartbeatIntervalDays(e.target.value)} required />
        </Field>
      )}

      <div className="cols">
        <Field label="Warning window (days)" htmlFor="switch-warning-window-days">
          <input id="switch-warning-window-days" className="input" type="number" min={0} value={warningWindowDays} onChange={e => setWarningWindowDays(e.target.value)} />
        </Field>
        <Field label="Grace period (hours)" htmlFor="switch-grace-period-hours">
          <input id="switch-grace-period-hours" className="input" type="number" min={1} value={gracePeriodHours} onChange={e => setGracePeriodHours(e.target.value)} />
        </Field>
      </div>

      {contacts.length > 0 && (
        <Field label="Contacts to notify">
          <div className="chips">
            {contacts.map(c => {
              const active = selectedContactIds.includes(c.id);
              return (
                <label key={c.id} className={`chip${active ? ' on' : ''}`}>
                  <input type="checkbox" checked={active} onChange={() => setSelectedContactIds(toggleId(selectedContactIds, c.id))} />
                  {c.fullName}
                </label>
              );
            })}
          </div>
        </Field>
      )}

      {estateItems.length > 0 && (
        <Field label="Estate items to include">
          <div className="chips">
            {estateItems.map(item => {
              const active = selectedEstateItemIds.includes(item.id);
              return (
                <label key={item.id} className={`chip${active ? ' on' : ''}`}>
                  <input type="checkbox" checked={active} onChange={() => setSelectedEstateItemIds(toggleId(selectedEstateItemIds, item.id))} />
                  {item.category}: {item.title}
                </label>
              );
            })}
          </div>
        </Field>
      )}

      {error && <div className="msg err" role="alert">{error}</div>}

      <div className="row end">
        <button type="button" onClick={onCancel} className="btn">Cancel</button>
        <button type="submit" disabled={saving} className="btn primary">
          {saving ? 'Saving…' : existing ? 'Save changes' : 'Create switch'}
        </button>
      </div>
    </form>
  );
}
