import { useState, useEffect } from 'react';
import { get } from '../lib/api';
import { PageHead, PageState, Stamp, type Tone } from '../components/ui';
import { IconDownload } from '../components/icons';

interface AuditEvent {
  id: number;
  switchId: number | null;
  eventType: string;
  actorType: string;
  actorId: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

const EVENT_TYPE_TONES: Record<string, Tone> = {
  switch_armed: 'blue',
  switch_cancelled: 'off',
  release_run_created: 'warn',
  cascade_started: 'warn',
  cascade_escalated: 'warn',
  cascade_failed_all_contacts_exhausted: 'bad',
  claim_opened: 'blue',
  claim_accepted: 'ok',
  claim_acknowledged: 'ok',
  release_run_cancelled: 'off',
  packet_generated: 'blue',
  packet_uploaded: 'blue',
};

export default function AuditLog() {
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [filtered, setFiltered] = useState<AuditEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterActor, setFilterActor] = useState('');

  useEffect(() => { load(); }, []);

  useEffect(() => {
    let evts = events;
    if (filterType) evts = evts.filter((e) => e.eventType.includes(filterType));
    if (filterActor) evts = evts.filter((e) => e.actorType === filterActor);
    setFiltered(evts);
  }, [events, filterType, filterActor]);

  async function load() {
    setLoading(true);
    try {
      const data = await get<{ events: AuditEvent[] }>('/api/audit-log?limit=200');
      setEvents(data.events);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }

  function handleExport() {
    window.open('/api/audit-log/export', '_blank');
  }

  if (loading) return <PageState />;
  if (error) return <PageState error={error} />;

  return (
    <>
      <PageHead title="Audit Log">
        <button type="button" className="btn" onClick={handleExport}>
          <IconDownload size={16} /> Export JSON
        </button>
      </PageHead>

      <div className="row filters">
        <input
          type="text"
          className="input grow"
          aria-label="Filter by event type"
          placeholder="Filter by event type…"
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
        />
        <select
          className="input"
          aria-label="Filter by actor"
          value={filterActor}
          onChange={(e) => setFilterActor(e.target.value)}
        >
          <option value="">All actors</option>
          <option value="owner">owner</option>
          <option value="system">system</option>
          <option value="contact">contact</option>
        </select>
        <button
          type="button"
          className="btn quiet"
          onClick={() => { setFilterType(''); setFilterActor(''); }}
        >
          Clear
        </button>
      </div>

      {filtered.length === 0 ? (
        <p className="quiet-state">No events found.</p>
      ) : (
        <div className="table-wrap" role="region" aria-label="Audit events" tabIndex={0}>
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Time</th>
                <th scope="col">Event</th>
                <th scope="col">Actor</th>
                <th scope="col">Switch</th>
                <th scope="col">Metadata</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((evt) => (
                <tr key={evt.id}>
                  <td className="when">
                    {new Date(evt.createdAt).toLocaleString()}
                  </td>
                  <td>
                    <Stamp tone={EVENT_TYPE_TONES[evt.eventType] ?? 'plain'}>
                      {evt.eventType}
                    </Stamp>
                  </td>
                  <td>{evt.actorType}</td>
                  <td>
                    {evt.switchId != null ? `#${evt.switchId}` : 'None'}
                  </td>
                  <td className="meta" title={evt.metadata ? JSON.stringify(evt.metadata) : undefined}>
                    {evt.metadata ? JSON.stringify(evt.metadata) : 'None'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="small" style={{ marginTop: 14 }}>
        Showing {filtered.length} of {events.length} events. All metadata is redacted of PII.
      </p>
    </>
  );
}
