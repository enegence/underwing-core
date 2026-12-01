import type { HealthStatus } from '@underwing/shared';
import { Section, Stamp, type Tone } from '../ui';

const STATUS_LABEL: Record<string, string> = {
  ok: 'OK',
  error: 'Error',
  not_configured: 'Not configured',
  degraded: 'Degraded',
};

function toneFor(status: string): Tone {
  if (status === 'ok') return 'ok';
  if (status === 'error') return 'bad';
  if (status === 'not_configured' || status === 'degraded') return 'warn';
  return 'off';
}

function HealthRow({ label, status }: { label: string; status: string }) {
  return (
    <li>
      <span>{label}</span>
      <Stamp tone={toneFor(status)}>{STATUS_LABEL[status] ?? status}</Stamp>
    </li>
  );
}

interface Props {
  health: HealthStatus;
}

export default function SystemHealthCard({ health }: Props) {
  return (
    <Section
      title="System health"
      note={<span className="mono">v{health.version} · up {Math.floor(health.uptime / 3600)}h {Math.floor((health.uptime % 3600) / 60)}m</span>}
    >
      <ul className="ledger">
        <HealthRow label="Database" status={health.database} />
        <HealthRow label="Notifications" status={health.notifications} />
        <HealthRow label="Storage" status={health.storage} />
        <HealthRow label="Relay" status={health.relay} />
      </ul>
    </Section>
  );
}
