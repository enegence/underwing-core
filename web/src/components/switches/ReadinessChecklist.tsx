import type { SwitchReadiness, ReadinessCheck } from '@underwing/shared';
import { Mark, Stamp, type Tone } from '../ui';
import { IconArrowRight } from '../icons';

function markFor(status: string): 'ok' | 'warn' | 'no' {
  if (status === 'ready') return 'ok';
  if (status === 'warning') return 'warn';
  return 'no';
}

function toneFor(status: string): Tone {
  if (status === 'ready') return 'ok';
  if (status === 'warning') return 'warn';
  if (status === 'not_ready') return 'bad';
  return 'plain';
}

function CheckItem({ check }: { check: ReadinessCheck }) {
  return (
    <li>
      <Mark state={markFor(check.status)} />
      <div>
        <b className={check.required ? undefined : 'plain'}>{check.label}</b>
        {!check.required && <span className="optional">(optional)</span>}
        {check.message && <span className="why">{check.message}</span>}
        {check.resolutionHint && check.status !== 'ready' && (
          <span className="fix"><IconArrowRight size={14} /> {check.resolutionHint}</span>
        )}
      </div>
    </li>
  );
}

interface Props {
  readiness: SwitchReadiness;
}

export default function ReadinessChecklist({ readiness }: Props) {
  return (
    <div>
      <h3 className="h3">
        Readiness: <Stamp tone={toneFor(readiness.status)}>{readiness.status.replace('_', ' ')}</Stamp>
      </h3>
      <ul className="checks">
        {readiness.checks.map(c => <CheckItem key={c.id} check={c} />)}
      </ul>
    </div>
  );
}
