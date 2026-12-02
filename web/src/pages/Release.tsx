import { useState, useEffect } from 'react';
import { get, post } from '../lib/api';
import { PageHead, PageState, Section, Stamp, type Tone } from '../components/ui';
import { IconCheck, IconX } from '../components/icons';

interface ReleaseStatus {
  activeRun: {
    id: number;
    triggeringSwitchId: number;
    status: string;
    activePacketId: number | null;
    currentContactClaimId: number | null;
    suppressedSwitchIds: number[];
    startedAt: string;
  } | null;
  currentClaim: {
    id: number;
    status: string;
    contactId: number;
    notifiedAt: string | null;
    expiresAt: string;
  } | null;
  claimCount: number;
}

interface RunListItem {
  id: number;
  triggeringSwitchId: number;
  status: string;
  startedAt: string;
  completedAt: string | null;
  cancelledAt: string | null;
}

const RUN_TONE: Record<string, Tone> = {
  active: 'blue', cascade_active: 'bad', completed: 'ok', cancelled: 'off', failed: 'bad',
};

function StatusBadge({ status }: { status: string }) {
  return <Stamp tone={RUN_TONE[status] ?? 'off'}>{status}</Stamp>;
}

export default function Release() {
  const [status, setStatus] = useState<ReleaseStatus | null>(null);
  const [runs, setRuns] = useState<RunListItem[]>([]);
  const [simResult, setSimResult] = useState<{ valid: boolean; issues: string[] } | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState('');

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    try {
      const [s, r] = await Promise.all([
        get<ReleaseStatus>('/api/release/status'),
        get<{ runs: RunListItem[] }>('/api/release/runs'),
      ]);
      setStatus(s);
      setRuns(r.runs.slice().reverse()); // most recent first
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }

  async function cancelRun(id: number) {
    setActionMsg('');
    try {
      await post(`/api/release/runs/${id}/cancel`, {});
      setActionMsg('Release run cancelled.');
      await load();
    } catch (e: unknown) {
      setActionMsg(e instanceof Error ? e.message : 'Cancel failed');
    }
  }

  async function simulate() {
    setSimResult(null);
    try {
      const res = await post<{ valid: boolean; issues: string[] }>('/api/release/simulate', {});
      setSimResult(res);
    } catch (e: unknown) {
      setActionMsg(e instanceof Error ? e.message : 'Simulate failed');
    }
  }

  if (loading) return <PageState />;
  if (error) return <PageState error={error} />;

  return (
    <>
      <PageHead title="Release Management" />

      {actionMsg && (
        <p className="alert" role="status" style={{ marginTop: 16 }}>
          {actionMsg}
        </p>
      )}

      <Section title="Active Release Run">
        {status?.activeRun ? (
          <div className="stack tight">
            <p>
              Run #{status.activeRun.id}: <StatusBadge status={status.activeRun.status} />
            </p>
            <p className="small">
              Triggering switch: #{status.activeRun.triggeringSwitchId}
            </p>
            <p className="small">
              Started: {new Date(status.activeRun.startedAt).toLocaleString()}
            </p>
            {status.currentClaim && (
              <p className="small">
                Current claim: #{status.currentClaim.id} ({status.currentClaim.status}),
                expires {new Date(status.currentClaim.expiresAt).toLocaleString()}
              </p>
            )}
            {status.activeRun.suppressedSwitchIds.length > 0 && (
              <p className="small">
                Suppressed switches: {status.activeRun.suppressedSwitchIds.join(', ')}
              </p>
            )}
            <div>
              <button
                type="button"
                className="btn danger solid"
                style={{ marginTop: 8 }}
                onClick={() => cancelRun(status.activeRun!.id)}
              >
                Cancel Release Run
              </button>
            </div>
          </div>
        ) : (
          <p className="text">No active release run.</p>
        )}
      </Section>

      <Section title="Release Simulation">
        <p className="text" style={{ marginBottom: 14 }}>
          Validate your switch configuration without sending real notifications.
        </p>
        <button type="button" className="btn" onClick={simulate}>
          Run simulation
        </button>
        {simResult && (
          <div className={`alert ${simResult.valid ? 'sage' : ''}`} style={{ marginTop: 14 }}>
            {simResult.valid ? <IconCheck size={18} /> : <IconX size={18} />}
            <div>
              <strong>
                {simResult.valid ? 'Configuration valid' : 'Issues found'}
              </strong>
              {simResult.issues.length > 0 && (
                <ul className="issues">
                  {simResult.issues.map((iss, i) => (
                    <li key={i}>{iss}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </Section>

      <Section title="Run History">
        {runs.length === 0 ? (
          <p className="text">No release runs yet.</p>
        ) : (
          <div className="table-wrap" role="region" aria-label="Release runs" tabIndex={0}>
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Switch</th>
                  <th scope="col">Status</th>
                  <th scope="col">Started</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((r) => (
                  <tr key={r.id}>
                    <td>#{r.id}</td>
                    <td>#{r.triggeringSwitchId}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td className="when">{new Date(r.startedAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>
    </>
  );
}
