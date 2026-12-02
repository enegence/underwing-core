import { useEffect, useState } from 'react';
import { get, post, del } from '../../lib/api';
import { DEFAULT_RELAY_URL, HOSTED_SITE_HOST, HOSTED_SITE_URL } from '../../lib/brand';
import { Field, Feedback, Stamp } from '../ui';
import { IconCheck, IconX } from '../icons';

interface RelayData {
  enabled: boolean;
  relayUrl?: string | null;
  apiKeyConfigured: boolean;
  lastHeartbeatAt?: string | null;
  lastHeartbeatError?: string | null;
  connectionId?: string | null;
}

interface SwitchSummary { id: number; name: string; deploymentMode: string }

/** POST /api/settings/relay/escrow-upload response (server/src/routes/settings.ts). */
interface EscrowUploadResult {
  relayPacketId: string;
  version: number;
  duplicate: boolean;
  keyId: string;
  releaseKey: string;
}

const UPLOAD_ERRORS: Record<string, string> = {
  relay_not_linked: 'Link this instance to Underwing Relay first.',
  switch_not_relay_escrow: 'That switch is not in Relay Escrow mode.',
  switch_not_found: 'Switch not found.',
  packet_unavailable: 'Could not build a packet for this switch. Check that it has contacts and estate items selected.',
  packet_build_failed: 'Could not build a packet for this switch. Check that it has contacts and estate items selected.',
  relay_unreachable: 'Underwing Relay could not be reached. Check your connection and try again.',
  relay_rejected: 'Underwing Relay rejected the upload.',
};

interface Props {
  data: RelayData;
  onSaved: () => void;
}

export default function RelaySettings({ data, onSaved }: Props) {
  const [relayUrl, setRelayUrl] = useState('');
  const [linkCode, setLinkCode] = useState('');
  const [linking, setLinking] = useState(false);
  const [testing, setTesting] = useState(false);
  const [unlinking, setUnlinking] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [testResult, setTestResult] = useState('');
  const [escrowSwitches, setEscrowSwitches] = useState<SwitchSummary[]>([]);
  const [escrowSwitchId, setEscrowSwitchId] = useState<number | ''>('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [upload, setUpload] = useState<EscrowUploadResult | null>(null);

  useEffect(() => {
    if (!data.enabled) return;
    get<SwitchSummary[]>('/api/switches')
      .then((list) => {
        const escrow = list.filter((sw) => sw.deploymentMode === 'relay_escrow');
        setEscrowSwitches(escrow);
        if (escrow.length > 0) setEscrowSwitchId(escrow[0].id);
      })
      .catch(() => setEscrowSwitches([]));
  }, [data.enabled]);

  async function handleEscrowUpload() {
    if (escrowSwitchId === '') return;
    setUploading(true);
    setUploadError('');
    setUpload(null);
    try {
      setUpload(await post<EscrowUploadResult>('/api/settings/relay/escrow-upload', { switchId: escrowSwitchId }));
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      setUploadError(UPLOAD_ERRORS[code] ?? (code || 'Upload failed'));
    } finally {
      setUploading(false);
    }
  }

  async function handleLinkExchange(e: React.FormEvent) {
    e.preventDefault();
    setLinking(true);
    setError('');
    setSuccess('');
    try {
      await post('/api/settings/relay/link-exchange', {
        relayUrl: relayUrl.trim(),
        code: linkCode.trim(),
      });
      setRelayUrl('');
      setLinkCode('');
      setSuccess('Relay linked successfully.');
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Link failed');
    } finally {
      setLinking(false);
    }
  }

  async function handleTest() {
    setTesting(true);
    setTestResult('');
    try {
      const result = await post<{ ok: boolean; message?: string }>('/api/settings/relay/test', {});
      setTestResult(result.ok ? 'Heartbeat sent' : `${result.message ?? 'Test failed'}`);
    } catch (err) {
      setTestResult(err instanceof Error ? err.message : 'Test failed');
    } finally {
      setTesting(false);
    }
  }

  async function handleUnlink() {
    if (!confirm('Unlink this Relay connection? You will need to generate a new link code to reconnect.')) return;
    setUnlinking(true);
    setError('');
    setSuccess('');
    try {
      await del('/api/settings/relay/unlink');
      setSuccess('Relay unlinked.');
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unlink failed');
    } finally {
      setUnlinking(false);
    }
  }

  return (
    <div className="stack">
      <div className="row">
        <Stamp tone={data.enabled ? 'ok' : 'warn'} wrap>
          {data.enabled ? `Connected: ${data.relayUrl}` : 'Not connected'}
        </Stamp>
        {data.connectionId && <span className="small">connection: {data.connectionId}</span>}
        {data.lastHeartbeatAt && <span className="small">last heartbeat: {new Date(data.lastHeartbeatAt).toLocaleString()}</span>}
        {data.enabled && data.lastHeartbeatError && <span className="msg err">last heartbeat failed: {data.lastHeartbeatError.replace('http_', 'HTTP ')}</span>}
      </div>
      {data.enabled && (
        <p className="small">
          This instance sends a heartbeat to Relay automatically every few minutes while the server is running.
        </p>
      )}

      <p className="tray">
        To connect to Underwing Relay: create or log in to an account at{' '}
        <a href={HOSTED_SITE_URL} target="_blank" rel="noreferrer">
          {HOSTED_SITE_HOST}
        </a>
        , go to your account settings, and generate a link code. Paste the code and the Relay URL below.
        The link code is single-use and expires in 10 minutes.
      </p>

      {!data.enabled ? (
        <form onSubmit={handleLinkExchange} className="form">
          <Field label="Relay URL" htmlFor="relay-url">
            <input id="relay-url" className="input" type="url" value={relayUrl} onChange={e => setRelayUrl(e.target.value)} placeholder={DEFAULT_RELAY_URL} required />
          </Field>

          <Field label={<>Link Code (from {HOSTED_SITE_HOST})</>} htmlFor="relay-link-code">
            <input id="relay-link-code" className="input" type="text" value={linkCode} onChange={e => setLinkCode(e.target.value)} placeholder="Paste your link code here" required />
          </Field>

          <Feedback error={error} success={success} />

          <div>
            <button type="submit" disabled={linking} className="btn primary">
              {linking ? 'Linking…' : 'Link Relay'}
            </button>
          </div>
        </form>
      ) : (
        <div className="stack">
          <Feedback error={error} success={success} />

          <div className="row">
            <button type="button" onClick={handleTest} disabled={testing} className="btn">
              {testing ? 'Testing…' : 'Send Heartbeat'}
            </button>

            <button type="button" onClick={handleUnlink} disabled={unlinking} className="btn danger">
              {unlinking ? 'Unlinking…' : 'Unlink Relay'}
            </button>

            {testResult && (
              <span className={`msg with-icon ${testResult === 'Heartbeat sent' ? 'ok' : 'err'}`} role="status">
                {testResult === 'Heartbeat sent' ? <IconCheck size={16} /> : <IconX size={16} />} {testResult}
              </span>
            )}
          </div>

          <section className="sub" style={{ marginTop: 8 }}>
            <h3 className="h3">Relay Escrow packet</h3>
            <p className="text" style={{ marginBottom: 12 }}>
              Relay Escrow lets Underwing Relay release your packet if this server goes offline. Upload the current packet for a Relay Escrow switch,
              then in the Underwing Relay web app open Relay → Escrow, choose this packet, and paste the release key below as the escrow material.
              Re-upload and update escrow after you change the switch&apos;s contents.
            </p>
            {escrowSwitches.length === 0 ? (
              <p className="small">
                No switch uses Relay Escrow yet. Set a switch&apos;s deployment mode to Relay Escrow to upload its packet.
              </p>
            ) : (
              <div className="row bottom">
                <Field label="Switch" htmlFor="escrow-switch">
                  <select id="escrow-switch" className="input" value={escrowSwitchId} onChange={(e) => setEscrowSwitchId(Number(e.target.value))}>
                    {escrowSwitches.map((sw) => <option key={sw.id} value={sw.id}>{sw.name}</option>)}
                  </select>
                </Field>
                <button type="button" onClick={handleEscrowUpload} disabled={uploading} className="btn primary" style={{ minHeight: 46 }}>
                  {uploading ? 'Uploading…' : 'Upload packet to Relay'}
                </button>
              </div>
            )}
            {uploadError && <p className="msg err" role="alert" style={{ marginTop: 10 }}>{uploadError}</p>}
            {upload && (
              <div className="stack tight" style={{ marginTop: 14 }}>
                <p className="msg ok">
                  {upload.duplicate ? 'Relay already had this packet.' : `Uploaded as version ${upload.version}.`} Relay packet: {upload.relayPacketId}
                </p>
                <Field label="Release key (paste into Underwing Relay as escrow material)" htmlFor="escrow-release-key">
                  <input id="escrow-release-key" className="input key" readOnly value={upload.releaseKey} onFocus={(e) => e.currentTarget.select()} />
                </Field>
                <p className="msg err">
                  Anyone with this key and the packet can read it. Paste it only into Underwing Relay, then close this page.
                </p>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
