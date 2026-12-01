import { useState } from 'react';
import { apiFetch } from '../lib/api';
import { UnderwingLockup } from '../components/brand';
import TrustBadges from '../components/brand/TrustBadges';
import { IconArrowLeft, IconArrowRight } from '../components/icons';

const DEPLOYMENT_MODES = [
  {
    id: 'vault',
    label: 'Vault Mode',
    description: 'Store and organize your legacy information locally. Notifications are sent when the switch triggers.',
    limitation: 'Vault Mode is local planning and storage. If this machine is offline, destroyed, or inaccessible at trigger time, automated release may not occur.',
  },
  {
    id: 'dead_drop',
    label: 'Packet Mirror',
    description: 'Encrypted packets are mirrored to S3-compatible storage so the ciphertext survives local server loss.',
    limitation: 'Contacts can download encrypted packets from S3, but cannot decrypt them if the decryption key is unavailable (server offline with no relay escrow).',
  },
  {
    id: 'relay_monitoring',
    label: 'Relay Monitoring',
    description: 'An Underwing Relay service monitors your heartbeat and alerts if it stops. Does not provide automated release.',
    limitation: 'Relay Monitoring tracks heartbeats only. It does not execute release or provide key escrow.',
  },
  {
    id: 'relay_escrow',
    label: 'Relay Escrow',
    description: 'Encrypted key material is held by an Underwing Relay service and released to contacts on trigger.',
    limitation: 'Relay Escrow requires a configured and trusted Relay provider. Your security depends on the Relay operator.',
  },
] as const;

type DeploymentMode = typeof DEPLOYMENT_MODES[number]['id'];

interface SetupData {
  displayName: string;
  email: string;
  phone: string;
  timezone: string;
  password: string;
  confirmPassword: string;
  deploymentMode: DeploymentMode;
  acknowledgedGeneral: boolean;
  acknowledgedMode: boolean;
}

interface SetupProps {
  onSetupComplete: () => void;
}

function FieldError({ id, msg }: { id?: string; msg: string }) {
  return msg ? (
    <p id={id} role="alert" aria-live="assertive" className="msg err">
      {msg}
    </p>
  ) : null;
}

function Label({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="label">
      {children}
    </label>
  );
}

function Input({ id, value, onChange, type = 'text', placeholder, required, describedBy, autoComplete }: {
  id: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string;
  required?: boolean; describedBy?: string; autoComplete?: string;
}) {
  return (
    <input
      id={id}
      type={type}
      className="input"
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      autoComplete={autoComplete}
      aria-required={required ? 'true' : undefined}
      aria-describedby={describedBy}
      aria-invalid={describedBy ? 'true' : undefined}
    />
  );
}

function Back({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="btn quiet" onClick={onClick}>
      <IconArrowLeft size={16} className="arr back" /> Back
    </button>
  );
}

function Next({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="btn primary" onClick={onClick}>
      Next <IconArrowRight size={16} className="arr" />
    </button>
  );
}

export default function Setup({ onSetupComplete }: SetupProps) {
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [data, setData] = useState<SetupData>({
    displayName: '',
    email: '',
    phone: '',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    password: '',
    confirmPassword: '',
    deploymentMode: 'vault',
    acknowledgedGeneral: false,
    acknowledgedMode: false,
  });
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof SetupData, string>>>({});

  function set<K extends keyof SetupData>(k: K, v: SetupData[K]) {
    setData(d => ({ ...d, [k]: v }));
    setFieldErrors(e => ({ ...e, [k]: '' }));
  }

  const selectedMode = DEPLOYMENT_MODES.find(m => m.id === data.deploymentMode)!;

  // ─── Step validation ────────────────────────────────────────────────────────

  function validateProfile(): boolean {
    const errs: Partial<Record<keyof SetupData, string>> = {};
    if (!data.displayName.trim()) errs.displayName = 'Name is required';
    if (!data.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errs.email = 'Valid email required';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function validateSecurity(): boolean {
    const errs: Partial<Record<keyof SetupData, string>> = {};
    if (data.password.length < 12) errs.password = 'Password must be at least 12 characters';
    if (data.password !== data.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function validateAck(): boolean {
    const errs: Partial<Record<keyof SetupData, string>> = {};
    if (!data.acknowledgedGeneral) errs.acknowledgedGeneral = 'You must acknowledge this before continuing';
    if (!data.acknowledgedMode) errs.acknowledgedMode = 'You must acknowledge the deployment mode limitation';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function nextStep() {
    setError('');
    if (step === 1 && !validateProfile()) return;
    if (step === 2 && !validateSecurity()) return;
    if (step === 4 && !validateAck()) return;
    setStep(s => s + 1);
  }

  async function submit() {
    if (!validateAck()) return;
    setSubmitting(true);
    setError('');
    try {
      await apiFetch('/api/setup', {
        method: 'POST',
        body: JSON.stringify({
          displayName: data.displayName,
          email: data.email,
          phone: data.phone || undefined,
          password: data.password,
          timezone: data.timezone,
          deploymentMode: data.deploymentMode,
        }),
        headers: { 'Content-Type': 'application/json' },
      });
      onSetupComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Setup failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const steps = ['Welcome', 'Profile', 'Security', 'Deployment', 'Acknowledge', 'Review'];

  return (
    <div className="stage">
      {/* aria-live region for async status */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {submitting ? 'Creating your account…' : ''}
      </div>

      <header className="stage-top">
        <UnderwingLockup width={178} />
        <div className="setup-prog">
          <h1 className="h3">Underwing Core Setup</h1>
          <div role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={steps.length} aria-label={`Step ${step + 1} of ${steps.length}: ${steps[step]}`} className="pips">
            {steps.map((s, i) => (
              <i key={s} aria-hidden="true" className={i < step ? 'done' : i === step ? 'now' : undefined} />
            ))}
          </div>
          <p aria-hidden="true" className="step-line">
            Step {step + 1} of {steps.length}: {steps[step]}
          </p>
        </div>
      </header>

      <main className="note-sheet wide">
        <span className="tape" aria-hidden="true" />

        {/* ── Step 0: Welcome ─────────────────────────────────────────────── */}
        {step === 0 && (
          <div className="stack loose">
            <div>
              <h2 className="title big">
                What happens <span className="hl">after you&apos;re gone?</span>
              </h2>
              <p className="lede" style={{ marginTop: 16 }}>
                Underwing Core is a privacy-first digital legacy release system.<br />
                Your estate info, delivered to trusted people, automatically.<br />
                If you don&apos;t check in, it knows.
              </p>
            </div>

            <TrustBadges />

            {/* Retained legal disclaimer */}
            <div className="tray">
              <strong>Underwing Core is not:</strong>
              <ul>
                <li>A will or legal document</li>
                <li>A password manager</li>
                <li>A guarantee of delivery under all conditions</li>
                <li>A professional estate planning service</li>
              </ul>
            </div>

            <div>
              <button type="button" className="btn go" onClick={nextStep}>
                Set Up Your Switch <IconArrowRight size={20} className="arr" />
              </button>
            </div>
          </div>
        )}

        {/* ── Step 1: Profile ─────────────────────────────────────────────── */}
        {step === 1 && (
          <div>
            <h2 className="title">Owner Profile</h2>
            <div className="form" style={{ marginTop: 22 }}>
              <div className="field">
                <Label htmlFor="setup-displayName">Display name *</Label>
                <Input id="setup-displayName" value={data.displayName} onChange={v => set('displayName', v)} placeholder="Your name" autoComplete="name" required describedBy={fieldErrors.displayName ? 'err-displayName' : undefined} />
                <FieldError id="err-displayName" msg={fieldErrors.displayName ?? ''} />
              </div>
              <div className="field">
                <Label htmlFor="setup-email">Email *</Label>
                <Input id="setup-email" value={data.email} onChange={v => set('email', v)} type="email" placeholder="you@example.com" autoComplete="email" required describedBy={fieldErrors.email ? 'err-email' : undefined} />
                <FieldError id="err-email" msg={fieldErrors.email ?? ''} />
              </div>
              <div className="field">
                <Label htmlFor="setup-phone">Phone (optional)</Label>
                <Input id="setup-phone" value={data.phone} onChange={v => set('phone', v)} type="tel" placeholder="+1 555 000 0000" autoComplete="tel" />
              </div>
              <div className="field">
                <Label htmlFor="setup-timezone">Timezone</Label>
                <Input id="setup-timezone" value={data.timezone} onChange={v => set('timezone', v)} placeholder="UTC" />
              </div>
            </div>
            <div className="actions">
              <Back onClick={() => setStep(s => s - 1)} />
              <span className="sp" />
              <Next onClick={nextStep} />
            </div>
          </div>
        )}

        {/* ── Step 2: Security ────────────────────────────────────────────── */}
        {step === 2 && (
          <div>
            <h2 className="title">Security</h2>
            <p className="lede" style={{ marginTop: 12 }}>
              Choose a strong password. Underwing Core does not have password recovery. If you lose it, you&apos;ll need
              to reset the database. We recommend a passphrase of 4+ random words.
            </p>
            <div className="form" style={{ marginTop: 22 }}>
              <div className="field">
                <Label htmlFor="setup-password">Password (min 12 characters) *</Label>
                <Input id="setup-password" value={data.password} onChange={v => set('password', v)} type="password" placeholder="••••••••••••" autoComplete="new-password" required describedBy={fieldErrors.password ? 'err-password' : undefined} />
                <FieldError id="err-password" msg={fieldErrors.password ?? ''} />
              </div>
              <div className="field">
                <Label htmlFor="setup-confirmPassword">Confirm password *</Label>
                <Input id="setup-confirmPassword" value={data.confirmPassword} onChange={v => set('confirmPassword', v)} type="password" placeholder="••••••••••••" autoComplete="new-password" required describedBy={fieldErrors.confirmPassword ? 'err-confirmPassword' : undefined} />
                <FieldError id="err-confirmPassword" msg={fieldErrors.confirmPassword ?? ''} />
              </div>
            </div>
            <div className="actions">
              <Back onClick={() => setStep(s => s - 1)} />
              <span className="sp" />
              <Next onClick={nextStep} />
            </div>
          </div>
        )}

        {/* ── Step 3: Deployment mode ─────────────────────────────────────── */}
        {step === 3 && (
          <div>
            <h2 className="title">Deployment Mode</h2>
            <p className="lede" style={{ margin: '12px 0 22px' }}>
              Choose how Underwing Core releases your information. You can change this later in Settings.
            </p>
            <div role="radiogroup" aria-label="Deployment mode" className="tiles one">
              {DEPLOYMENT_MODES.map(mode => {
                const selected = data.deploymentMode === mode.id;
                return (
                  <div
                    key={mode.id}
                    role="radio"
                    aria-checked={selected}
                    tabIndex={selected ? 0 : -1}
                    className="tile"
                    onClick={() => set('deploymentMode', mode.id)}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set('deploymentMode', mode.id); } }}
                  >
                    <div className="tile-name">{mode.label}</div>
                    <div className="tile-text">{mode.description}</div>
                  </div>
                );
              })}
            </div>
            <div className="actions">
              <Back onClick={() => setStep(s => s - 1)} />
              <span className="sp" />
              <Next onClick={nextStep} />
            </div>
          </div>
        )}

        {/* ── Step 4: Acknowledgements ─────────────────────────────────────── */}
        {step === 4 && (
          <div>
            <h2 className="title">Acknowledgements</h2>

            <div className="alert sun" style={{ margin: '22px 0 20px' }}>
              <div>
                <strong>Selected: {selectedMode.label}</strong>
                <p style={{ marginTop: 4 }}>{selectedMode.limitation}</p>
              </div>
            </div>

            <div className="stack">
              <div className="stack tight">
                <label htmlFor="ack-general" className="check">
                  <input
                    id="ack-general"
                    type="checkbox"
                    checked={data.acknowledgedGeneral}
                    onChange={e => set('acknowledgedGeneral', e.target.checked)}
                    aria-required="true"
                    aria-describedby={fieldErrors.acknowledgedGeneral ? 'err-ack-general' : undefined}
                  />
                  <span>
                    I understand Underwing Core is not a will, legal service, password manager, or guarantee of delivery.
                    Release reliability depends on the deployment mode and configured services.
                  </span>
                </label>
                <FieldError id="err-ack-general" msg={fieldErrors.acknowledgedGeneral ?? ''} />
              </div>

              <div className="stack tight">
                <label htmlFor="ack-mode" className="check">
                  <input
                    id="ack-mode"
                    type="checkbox"
                    checked={data.acknowledgedMode}
                    onChange={e => set('acknowledgedMode', e.target.checked)}
                    aria-required="true"
                    aria-describedby={fieldErrors.acknowledgedMode ? 'err-ack-mode' : undefined}
                  />
                  <span>
                    I understand the limitations of {selectedMode.label} described above.
                  </span>
                </label>
                <FieldError id="err-ack-mode" msg={fieldErrors.acknowledgedMode ?? ''} />
              </div>
            </div>

            <div className="actions">
              <Back onClick={() => setStep(s => s - 1)} />
              <span className="sp" />
              <Next onClick={nextStep} />
            </div>
          </div>
        )}

        {/* ── Step 5: Review + Submit ──────────────────────────────────────── */}
        {step === 5 && (
          <div>
            <h2 className="title">Review &amp; Create Account</h2>
            <dl className="kv" style={{ margin: '22px 0', paddingBottom: 22, borderBottom: '1px solid var(--line-2)' }}>
              <dt>Name</dt><dd>{data.displayName}</dd>
              <dt>Email</dt><dd>{data.email}</dd>
              {data.phone && <><dt>Phone</dt><dd>{data.phone}</dd></>}
              <dt>Timezone</dt><dd>{data.timezone}</dd>
              <dt>Password</dt><dd>{'•'.repeat(Math.min(data.password.length, 12))}</dd>
              <dt>Mode</dt><dd>{selectedMode.label}</dd>
            </dl>

            {error && (
              <div role="alert" aria-live="assertive" className="alert">
                {error}
              </div>
            )}

            <div className="actions">
              <Back onClick={() => setStep(s => s - 1)} />
              <span className="sp" />
              <button type="button" className="btn primary" onClick={submit} disabled={submitting} aria-busy={submitting}>
                {submitting ? 'Creating account…' : <>Create account <IconArrowRight size={16} className="arr" /></>}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
