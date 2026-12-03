import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { BIRD, PACKET_DOWNLOAD_NAME, downloadNameFromHeader } from '../../lib/brand';
import { Mark } from '../../components/ui';
import { IconDownload, IconKey, IconWarn } from '../../components/icons';
import { claimPost } from '../../lib/claim';

interface ClaimSummary {
  claimId: number;
  status: string;
  expiresAt: string;
  pinRequired: boolean;
  openedAt: string | null;
  verifiedAt: string | null;
  acceptedAt: string | null;
  packetDownloadedAt: string | null;
  keyViewedAt: string | null;
  acknowledgedAt: string | null;
}

const STEP_NAMES = ['Open claim', 'Verify identity', 'Accept responsibility', 'Access legacy data', 'Acknowledge receipt'];

/** The page a contact lands on: the bird and where they are, then one note of paper. */
function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className="stage claim">
      <header className="stage-top">
        <div className="portal">
          <img src={BIRD} alt="" width={44} height={40} />
          <span>Underwing: Trusted Contact Portal</span>
        </div>
      </header>
      <main className="note-sheet">
        <span className="tape" aria-hidden="true" />
        {children}
      </main>
    </div>
  );
}

function Heading({ children }: { children: React.ReactNode }) {
  return <h1 className="title">{children}</h1>;
}

function Btn({ onClick, disabled, children, main }: { onClick: () => void; disabled?: boolean; children: React.ReactNode; main?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={main ? 'btn go' : 'btn primary'}>
      {children}
    </button>
  );
}

/** Which of the five steps the contact is on, counted from one. */
function currentStep(claim: ClaimSummary): number {
  if (!claim.openedAt) return 1;
  if (!claim.verifiedAt) return 2;
  if (!claim.acceptedAt) return 3;
  if (!claim.keyViewedAt) return 4;
  return 5;
}

const NETWORK_ERROR = 'network';

export default function ClaimPortal() {
  const { token } = useParams<{ token: string }>();
  const [claim, setClaim] = useState<ClaimSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [pin, setPin] = useState('');
  const [step, setStep] = useState<string>('');
  const [keyData, setKeyData] = useState<{ keyBase64: string; algorithm: string } | null>(null);
  const [actionMsg, setActionMsg] = useState('');

  async function loadClaim() {
    if (!token) return;
    try {
      const res = await fetch(`/api/claim/${token}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({})) as { error?: string };
        setError(body.error ?? 'Claim not found or no longer active');
        setLoading(false);
        return;
      }
      const data = await res.json() as ClaimSummary;
      setClaim(data);
      setStep(data.status);
    } catch {
      setError(NETWORK_ERROR);
    }
    setLoading(false);
  }

  useEffect(() => { loadClaim(); }, [token]);

  async function doOpen() {
    if (!token) return;
    setActionMsg('');
    const res = await claimPost(token, 'open');
    if (res.ok) { await loadClaim(); }
    else { setActionMsg('Failed to open claim'); }
  }

  async function doVerify() {
    if (!token) return;
    setActionMsg('');
    const res = await claimPost(token, 'verify', claim?.pinRequired ? { pin } : undefined);
    if (res.ok) {
      setPin('');
      await loadClaim();
    } else {
      const body = await res.json().catch(() => ({})) as { error?: string };
      setActionMsg(body.error ?? 'Verification failed');
    }
  }

  async function doAccept() {
    if (!token) return;
    setActionMsg('');
    const res = await claimPost(token, 'accept');
    if (res.ok) { await loadClaim(); }
    else { setActionMsg('Failed to accept'); }
  }

  async function doDownload() {
    if (!token) return;
    const res = await fetch(`/api/claim/${token}/packet`);
    if (res.ok) {
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = downloadNameFromHeader(res.headers.get('content-disposition'), PACKET_DOWNLOAD_NAME);
      a.click();
      URL.revokeObjectURL(url);
      await loadClaim();
    } else {
      setActionMsg('Packet download failed');
    }
  }

  async function doViewKey() {
    if (!token) return;
    setActionMsg('');
    const res = await claimPost(token, 'key-view');
    if (res.ok) {
      const body = await res.json() as { keyBase64: string; algorithm: string };
      setKeyData(body);
      await loadClaim();
    } else {
      setActionMsg('Key view failed');
    }
  }

  async function doAcknowledge() {
    if (!token) return;
    setActionMsg('');
    const res = await claimPost(token, 'acknowledge');
    if (res.ok) {
      // An acknowledged claim is closed: the server answers 403 to a fresh look-up,
      // so show the finished state from here instead of loading the claim again.
      setClaim(c => (c ? { ...c, acknowledgedAt: new Date().toISOString() } : c));
    } else {
      setActionMsg('Acknowledgement failed');
    }
  }

  if (loading) {
    return <Frame><p className="text" role="status">Loading…</p></Frame>;
  }

  if (error) {
    return (
      <Frame>
        <Heading>{error === NETWORK_ERROR ? 'Could not open this link' : 'This link cannot be opened'}</Heading>
        {/* The server's own words ("Not found") tell a reader nothing; they get a sentence instead. */}
        <p role="alert" className="text" style={{ margin: '20px 0 0' }}>
          {error === NETWORK_ERROR
            ? 'The page could not reach the server. Check your connection and open the link again.'
            : 'It may have run out, been used already, or lost part of its address on the way. Open it again from the message you received. If it still does not open, reply to that message or ask the person who looks after this Underwing.'}
        </p>
      </Frame>
    );
  }

  if (!claim) return null;

  const status = claim.status;
  const expired = new Date(claim.expiresAt) < new Date();

  if (status === 'acknowledged') {
    return (
      <Frame>
        <Heading>Receipt Acknowledged</Heading>
        <p className="lede">You have already acknowledged this claim. Thank you.</p>
      </Frame>
    );
  }

  if (['escalated', 'failed', 'expired'].includes(status) || expired) {
    return (
      <Frame>
        <Heading>Claim No Longer Active</Heading>
        <p className="alert" style={{ marginTop: 20 }}>
          {expired ? 'This claim has expired.' : `Claim status: ${status}.`}
        </p>
      </Frame>
    );
  }

  const stepNow = currentStep(claim);

  return (
    <Frame>
      <Heading>Legacy Release: Trusted Contact</Heading>
      <p className="lede">
        You have been designated as a trusted contact. Please review and acknowledge your responsibilities below.
        This link expires: <strong>{new Date(claim.expiresAt).toLocaleString()}</strong>.
      </p>

      {/* aria-live region for async step messages */}
      <div aria-live="polite" aria-atomic="true" className="sr-only" />

      {!claim.acknowledgedAt && (
        <div className="pips" aria-hidden="true" style={{ marginTop: 26 }}>
          {STEP_NAMES.map((name, i) => (
            <i key={name} className={i + 1 < stepNow ? 'done' : i + 1 === stepNow ? 'now' : undefined} />
          ))}
        </div>
      )}

      {actionMsg && (
        <p id="claim-action-msg" role="alert" aria-live="assertive" className="alert" style={{ marginTop: 18 }}>
          {actionMsg}
        </p>
      )}

      {/* Step 1: Open */}
      {!claim.openedAt && (
        <div className="step-body">
          <h2 className="h2">Step 1 of 5: Open claim</h2>
          <Btn main onClick={doOpen}>I understand, open claim</Btn>
        </div>
      )}

      {/* Step 2: Verify */}
      {claim.openedAt && !claim.verifiedAt && (
        <div className="step-body">
          <h2 className="h2">Step 2 of 5: Verify identity</h2>
          {claim.pinRequired ? (
            <div className="field">
              <label htmlFor="claim-pin" className="label">
                Verification PIN
              </label>
              <input
                id="claim-pin"
                type="password"
                className="input mid"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="PIN"
                aria-required="true"
                aria-describedby={actionMsg ? 'claim-action-msg' : undefined}
              />
            </div>
          ) : (
            <p className="text">Click to confirm your identity and proceed.</p>
          )}
          <Btn main onClick={doVerify}>Verify</Btn>
        </div>
      )}

      {/* Step 3: Accept */}
      {claim.verifiedAt && !claim.acceptedAt && (
        <div className="step-body">
          <h2 className="h2">Step 3 of 5: Accept responsibility</h2>
          <p className="text">
            By accepting, you confirm:
          </p>
          <ul className="said">
            <li>You may receive sensitive legacy/estate information.</li>
            <li>You will handle this information responsibly and securely.</li>
            <li>You understand this constitutes a legal and ethical responsibility.</li>
          </ul>
          <Btn main onClick={doAccept}>I accept responsibility</Btn>
        </div>
      )}

      {/* Step 4: Download + Key View */}
      {claim.acceptedAt && !claim.acknowledgedAt && (
        <div className="step-body">
          <h2 className="h2">Step 4 of 5: Access legacy data</h2>
          <p className="text">Download the encrypted packet and the decryption key:</p>
          <div className="row">
            <Btn onClick={doDownload}><IconDownload size={18} /> Download Packet (.underwing.enc)</Btn>
            <Btn onClick={doViewKey} disabled={!!keyData}>
              <IconKey size={18} /> {keyData ? 'Key Retrieved' : 'View Decryption Key'}
            </Btn>
          </div>
          {keyData && (
            <div className="keybox">
              <p className="bad-text with-icon" style={{ marginBottom: 8 }}>
                <IconWarn size={18} /> This key is shown once. Copy it immediately and store it securely.
              </p>
              <p className="small" style={{ marginBottom: 6 }}>Algorithm: {keyData.algorithm}</p>
              <code>
                {keyData.keyBase64}
              </code>
            </div>
          )}
        </div>
      )}

      {/* Step 5: Acknowledge */}
      {claim.keyViewedAt && !claim.acknowledgedAt && (
        <div className="step-body">
          <h2 className="h2">Step 5 of 5: Acknowledge receipt</h2>
          <p className="text">
            Once you have downloaded and secured the data, acknowledge receipt to complete the process.
          </p>
          <Btn main onClick={doAcknowledge}>Acknowledge receipt</Btn>
        </div>
      )}

      {/* Completed */}
      {claim.acknowledgedAt && (
        <div className="step-body">
          <p className="done-line"><Mark state="ok" /> Receipt acknowledged</p>
          <p className="text">Thank you. The release process is now complete.</p>
        </div>
      )}
    </Frame>
  );
}
