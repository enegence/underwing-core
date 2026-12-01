import type { Switch } from '@underwing/shared';
import { Stamp, type Tone } from '../ui';

function fmt(iso: string | null): string {
  if (!iso) return 'Not set';
  return new Date(iso).toLocaleString(undefined, {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

interface Props {
  sw: Switch;
  selected: boolean;
  onSelect: () => void;
}

function getNextActionDate(sw: Switch): string | null {
  if (sw.mode === 'heartbeat' && sw.status === 'warning' && sw.nextCheckInDueAt) {
    const graceEnd = new Date(sw.nextCheckInDueAt).getTime() + sw.gracePeriodHours * 3600000;
    return new Date(graceEnd).toISOString();
  }
  return sw.triggerAt ?? sw.nextCheckInDueAt;
}

export function statusTone(status: string): Tone {
  if (status === 'draft' || status === 'cancelled' || status === 'paused') return 'off';
  if (status === 'armed') return 'blue';
  if (status === 'warning') return 'warn';
  if (status === 'completed') return 'ok';
  return 'bad';
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

// One switch as a ruled row on the sheet. The whole row is the button that opens it.
export default function SwitchCard({ sw, selected, onSelect }: Props) {
  return (
    <button type="button" className={`sw${selected ? ' on' : ''}`} aria-pressed={selected} onClick={onSelect}>
      <span className="sw-top">
        <span className="sw-name">{sw.name}</span>
        <Stamp tone={statusTone(sw.status)}>{sw.status}</Stamp>
        <span className="sw-kind">{sw.mode} · {sw.deploymentMode.replace('_', ' ')}</span>
      </span>
      <dl className="facts">
        <Fact label="Next action" value={fmt(getNextActionDate(sw))} />
        <Fact label="Last check-in" value={fmt(sw.lastCheckInAt)} />
        <Fact label="Contacts" value={String(sw.selectedContactIds.length)} />
        <Fact label="Estate items" value={String(sw.selectedEstateItemIds.length)} />
      </dl>
    </button>
  );
}
