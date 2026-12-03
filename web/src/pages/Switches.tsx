import { useState, useEffect, useRef } from 'react';
import { get, del } from '../lib/api';
import type { Switch, SwitchReadiness } from '@underwing/shared';
import SwitchCard from '../components/switches/SwitchCard';
import SwitchForm from '../components/switches/SwitchForm';
import ReadinessChecklist from '../components/switches/ReadinessChecklist';
import SwitchActionButtons from '../components/switches/SwitchActionButtons';
import { PageHead, PageState } from '../components/ui';
import { IconPlus } from '../components/icons';
import { BIRD } from '../lib/brand';

export default function Switches() {
  const [switches, setSwitches] = useState<Switch[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [readiness, setReadiness] = useState<SwitchReadiness | null>(null);
  const [view, setView] = useState<'list' | 'create' | 'edit'>('list');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const selected = switches.find(s => s.id === selectedId) ?? null;
  const panelRef = useRef<HTMLDivElement>(null);

  // On a narrow screen the opened switch sits under the list, so bring it into view when one is chosen.
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || selectedId === null) return;
    if (panel.getBoundingClientRect().top > window.innerHeight * 0.6) {
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      panel.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    }
  }, [selectedId]);

  useEffect(() => { loadSwitches(); }, []);

  async function loadSwitches() {
    setLoading(true);
    try {
      const data = await get<Switch[]>('/api/switches');
      setSwitches(data);
    } catch {
      setError('Failed to load switches');
    } finally {
      setLoading(false);
    }
  }

  async function selectSwitch(sw: Switch) {
    setSelectedId(sw.id);
    setView('list');
    setReadiness(null);
    try {
      const r = await get<SwitchReadiness>(`/api/switches/${sw.id}/readiness`);
      setReadiness(r);
    } catch { /* non-fatal */ }
  }

  function updateSwitch(updated: Switch) {
    setSwitches(prev => prev.map(s => s.id === updated.id ? updated : s));
    setSelectedId(updated.id);
    selectSwitch(updated);
  }

  async function deleteSelected() {
    if (!selected) return;
    if (!confirm(`Delete switch "${selected.name}"?`)) return;
    try {
      await del(`/api/switches/${selected.id}`);
      setSwitches(prev => prev.filter(s => s.id !== selected.id));
      setSelectedId(null);
      setReadiness(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed');
    }
  }

  if (loading) {
    return <PageState />;
  }

  const showDetail = Boolean(selected) && view !== 'create';

  return (
    <>
      <PageHead title="Switches">
        {view !== 'create' && (
          <button
            type="button"
            className="btn"
            onClick={() => { setView('create'); setSelectedId(null); setReadiness(null); }}
          ><IconPlus size={16} /> New Switch</button>
        )}
      </PageHead>

      {error && <p className="alert" role="alert" style={{ marginTop: 16 }}>{error}</p>}

      {view === 'create' && (
        <div className="panel">
          <h2 className="h2" style={{ marginBottom: 16 }}>Create Switch</h2>
          <SwitchForm
            onSaved={sw => { setSwitches(prev => [...prev, sw]); setView('list'); selectSwitch(sw); }}
            onCancel={() => setView('list')}
          />
        </div>
      )}

      <div className={`split${showDetail ? ' two' : ''}`}>
        <div>
          {switches.length === 0 && view !== 'create' ? (
            <div className="empty">
              <img src={BIRD} alt="" width={104} height={94} />
              <div>
                <h2 className="h2">No switches yet</h2>
                <p>Create a switch, and Underwing starts keeping watch.</p>
              </div>
            </div>
          ) : (
            switches.map(sw => (
              <SwitchCard
                key={sw.id}
                sw={sw}
                selected={sw.id === selectedId}
                onSelect={() => selectSwitch(sw)}
              />
            ))
          )}
        </div>

        {selected && view !== 'create' && (
          <div className="panel" ref={panelRef}>
            {view === 'edit' ? (
              <>
                <h2 className="h2" style={{ marginBottom: 16 }}>Edit Switch</h2>
                <SwitchForm
                  existing={selected}
                  onSaved={sw => { updateSwitch(sw); setView('list'); }}
                  onCancel={() => setView('list')}
                />
              </>
            ) : (
              <>
                <div className="panel-head">
                  <h2 className="h2">{selected.name}</h2>
                  <div className="row">
                    <button type="button" onClick={() => setView('edit')} className="btn sm">Edit</button>
                    <button type="button" onClick={deleteSelected} className="btn sm danger">Delete</button>
                  </div>
                </div>

                <SwitchActionButtons
                  sw={selected}
                  onUpdate={updateSwitch}
                  onError={setError}
                />

                {readiness && <ReadinessChecklist readiness={readiness} />}
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
}
