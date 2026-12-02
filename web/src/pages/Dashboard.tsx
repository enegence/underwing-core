import { useState, useEffect } from 'react';
import type { DashboardSummary } from '@underwing/shared';
import { getDashboard } from '../lib/dashboard';
import CountdownCard from '../components/dashboard/CountdownCard';
import SystemHealthCard from '../components/dashboard/SystemHealthCard';
import SwitchSummaryCards from '../components/dashboard/SwitchSummaryCards';
import { PageHead, PageState, Stamp } from '../components/ui';
import { IconCheck, IconWarn } from '../components/icons';
import { BIRD } from '../lib/brand';

interface Phase3DashboardExtra {
  latestPacket: { id: number; version: number; storageObjectKey: string | null; lastVerifiedAt: string | null; createdAt: string } | null;
  activeReleaseRun: { id: number; status: string; triggeringSwitchId: number } | null;
  recentAuditEvents: { eventType: string; createdAt: string }[];
}

function Phase3StatusCards({ extra }: { extra: Phase3DashboardExtra }) {
  return (
    <div className="g2">
      <div className="cell">
        <h2 className="h2">Latest Packet</h2>
        {extra.latestPacket ? (
          <div className="stack tight">
            <p className="big">v{extra.latestPacket.version}</p>
            <p>
              {extra.latestPacket.storageObjectKey
                ? <Stamp tone="ok">Synced to storage</Stamp>
                : <Stamp tone="warn">Local only</Stamp>}
            </p>
            {extra.latestPacket.lastVerifiedAt && (
              <p className="small">
                Verified {new Date(extra.latestPacket.lastVerifiedAt).toLocaleDateString()}
              </p>
            )}
          </div>
        ) : (
          <p className="bad-text">No packet generated</p>
        )}
      </div>

      <div className="cell">
        <h2 className="h2">Active Release</h2>
        {extra.activeReleaseRun ? (
          <div className="stack tight">
            <p className="bad-text with-icon"><IconWarn size={18} /> Release in progress</p>
            <p className="small">
              Run #{extra.activeReleaseRun.id}: <span className="mono">{extra.activeReleaseRun.status}</span>
            </p>
          </div>
        ) : (
          <p className="ok-text with-icon"><IconCheck size={18} /> No active release</p>
        )}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [summary, setSummary] = useState<(DashboardSummary & Phase3DashboardExtra) | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    load();
    const id = setInterval(load, 30_000);
    return () => clearInterval(id);
  }, []);

  async function load() {
    try {
      const data = await getDashboard() as DashboardSummary & Phase3DashboardExtra;
      setSummary(data);
      setError('');
    } catch {
      setError('Failed to load dashboard');
    }
  }

  if (!summary) {
    return <PageState error={error} />;
  }

  return (
    <>
      <PageHead title={<>Welcome back, {summary.ownerName}</>} />

      <p className="flag">
        <span>
          <strong>Test it before you rely on it.</strong> Verify your deployment, backups, notifications, and packet sync before relying on this system for critical information delivery.
        </span>
      </p>

      {error && <p className="msg err" role="alert" style={{ paddingTop: 14 }}>{error}</p>}

      {summary.activeSwitchCount === 0 ? (
        <div className="empty" style={{ borderBottom: '2px solid var(--ink)' }}>
          <img src={BIRD} alt="" width={104} height={94} />
          <div>
            <h2 className="h2">No active switches</h2>
            <p>
              Go to <strong>Switches</strong> to create and arm your first deadman switch.
            </p>
          </div>
        </div>
      ) : (
        <div className="band">
          <CountdownCard nextSwitch={summary.nextSwitch} nextActionAt={summary.nextActionAt} />
          <SwitchSummaryCards
            activeSwitchCount={summary.activeSwitchCount}
            warningSwitchCount={summary.warningSwitchCount}
            triggeredSwitchCount={summary.triggeredSwitchCount}
          />
        </div>
      )}

      {(summary.latestPacket !== undefined || summary.activeReleaseRun !== undefined) && (
        <Phase3StatusCards extra={summary} />
      )}

      <SystemHealthCard health={summary.health} />

      {!summary.notificationsConfigured && (
        <p className="alert sun" style={{ marginTop: 8 }}>
          <IconWarn size={18} />
          <span>Notifications not configured. Go to <strong>Settings</strong> to add SMTP or Telegram.</span>
        </p>
      )}
    </>
  );
}
