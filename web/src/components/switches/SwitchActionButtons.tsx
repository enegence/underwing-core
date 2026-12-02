import { post } from '../../lib/api';
import type { Switch } from '@underwing/shared';

interface Props {
  sw: Switch;
  onUpdate: (updated: Switch) => void;
  onError: (msg: string) => void;
}

const ARMABLE = new Set(['draft', 'paused']);
const PAUSABLE = new Set(['armed', 'warning']);
const CANCELLABLE = new Set(['draft', 'armed', 'paused', 'warning']);
const CHECKIN = new Set(['armed', 'warning']);

export default function SwitchActionButtons({ sw, onUpdate, onError }: Props) {
  async function act(action: string) {
    try {
      const updated = await post<Switch>(`/api/switches/${sw.id}/${action}`, {});
      onUpdate(updated);
    } catch (e) {
      onError(e instanceof Error ? e.message : 'Action failed');
    }
  }

  return (
    <div className="row">
      <button type="button" className="btn primary" disabled={!CHECKIN.has(sw.status)} onClick={() => act('check-in')}>Check In</button>
      <button type="button" className="btn" disabled={!ARMABLE.has(sw.status)} onClick={() => act('arm')}>Arm</button>
      <button type="button" className="btn" disabled={!PAUSABLE.has(sw.status)} onClick={() => act('pause')}>Pause</button>
      <button type="button" className="btn danger" disabled={!CANCELLABLE.has(sw.status)} onClick={() => act('cancel')}>Cancel</button>
      <button type="button" className="btn quiet" onClick={() => act('evaluate')} title="Force evaluation (dev/test)">Evaluate</button>
    </div>
  );
}
