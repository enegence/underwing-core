import { useState, useEffect } from 'react';
import type { Switch } from '@underwing/shared';

function pad(n: number) { return String(n).padStart(2, '0'); }

function formatCountdown(ms: number): string {
  if (ms <= 0) return '00:00:00';
  const totalSeconds = Math.floor(ms / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (days > 0) return `${days}d ${pad(hours)}h ${pad(minutes)}m`;
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

interface Props {
  nextSwitch: Switch | null;
  nextActionAt: string | null;
}

// The next thing due, said large: what it is, how long is left, which switch, and the date.
export default function CountdownCard({ nextSwitch, nextActionAt }: Props) {
  const [remaining, setRemaining] = useState<number>(() => nextActionAt ? new Date(nextActionAt).getTime() - Date.now() : 0);

  useEffect(() => {
    if (!nextActionAt) return;
    const target = new Date(nextActionAt).getTime();
    const tick = () => setRemaining(target - Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [nextActionAt]);

  if (!nextSwitch || !nextActionAt) {
    return (
      <div>
        <p className="due"><span>No active switches</span></p>
      </div>
    );
  }

  const isPast = remaining <= 0;
  const tone = isPast ? 'bad' : nextSwitch.status === 'warning' ? 'warn' : undefined;
  const label = nextSwitch.mode === 'heartbeat' ? (nextSwitch.status === 'warning' ? 'Grace expires' : 'Check-in due') : 'Trigger';

  return (
    <div>
      <p className="due">
        <span>{label}</span>
        <strong className={tone}>{isPast ? 'OVERDUE' : formatCountdown(remaining)}</strong>
      </p>
      <p className="which">
        <b>{nextSwitch.name}</b>
        <br />
        <span className="mono">{new Date(nextActionAt).toLocaleString()}</span>
      </p>
    </div>
  );
}
