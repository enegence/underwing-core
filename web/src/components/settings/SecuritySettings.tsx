import { useState } from 'react';
import { post } from '../../lib/api';
import { Field, Stamp } from '../ui';

interface SecurityData {
  totpEnabled: boolean;
}

interface Props {
  data: SecurityData;
  onSaved: () => void;
}

type TotpMode = 'idle' | 'setup' | 'disable';

interface SetupState {
  secret: string;
  otpauthUrl: string;
}

export default function SecuritySettings({ data, onSaved }: Props) {
  const [mode, setMode] = useState<TotpMode>('idle');
  const [setup, setSetup] = useState<SetupState | null>(null);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function startSetup() {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await post<{ secret: string; otpauthUrl: string }>('/api/security/totp/start', {});
      setSetup(res);
      setMode('setup');
      setCode('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start setup');
    } finally {
      setLoading(false);
    }
  }

  async function confirmSetup() {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await post('/api/security/totp/confirm', { code });
      setSuccess('TOTP enabled.');
      setMode('idle');
      setSetup(null);
      setCode('');
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid code');
    } finally {
      setLoading(false);
    }
  }

  async function disableTotp() {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await post('/api/security/totp/disable', { password, code });
      setSuccess('TOTP disabled.');
      setMode('idle');
      setCode('');
      setPassword('');
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to disable TOTP');
    } finally {
      setLoading(false);
    }
  }

  function cancel() {
    setMode('idle');
    setSetup(null);
    setCode('');
    setPassword('');
    setError('');
  }

  return (
    <div>
      <section className="sub">
        <div className="action-row">
          <div>
            <h3 className="h3">Two-Factor Authentication</h3>
            <p>
              <Stamp tone={data.totpEnabled ? 'ok' : 'warn'}>
                {data.totpEnabled ? 'Enabled: TOTP required on login' : 'Not enabled'}
              </Stamp>
            </p>
          </div>
          {mode === 'idle' && (
            <button
              type="button"
              onClick={() => data.totpEnabled ? setMode('disable') : startSetup()}
              disabled={loading}
              aria-busy={loading}
              aria-label={data.totpEnabled ? 'Disable two-factor authentication' : 'Enable two-factor authentication'}
              className={`btn ${data.totpEnabled ? 'danger' : 'primary'}`}
            >
              {loading ? '…' : data.totpEnabled ? 'Disable' : 'Enable'}
            </button>
          )}
        </div>

        {mode === 'setup' && setup && (
          <div className="form" style={{ marginTop: 16 }}>
            <p className="text">
              Enter this secret in your authenticator app, or open the link below on the device that has the app.
            </p>

            <Field label="Manual entry secret">
              <div className="keybox">
                <code aria-label="TOTP manual entry secret">
                  {setup.secret}
                </code>
              </div>
            </Field>

            <Field label="Or open in app">
              <div className="keybox">
                <a href={setup.otpauthUrl} aria-label="Open TOTP configuration in authenticator app">
                  {setup.otpauthUrl}
                </a>
              </div>
            </Field>

            <Field label="Enter 6-digit code to confirm" htmlFor="totp-setup-code">
              <input
                id="totp-setup-code"
                className="input code narrow"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                aria-required="true"
                aria-describedby={error ? 'totp-setup-error' : undefined}
                autoFocus
              />
            </Field>

            {error && (
              <div id="totp-setup-error" role="alert" aria-live="assertive" className="msg err">
                {error}
              </div>
            )}

            <div className="row">
              <button type="button" onClick={confirmSetup} disabled={code.length !== 6 || loading} aria-busy={loading} className="btn primary">
                {loading ? 'Verifying…' : 'Activate TOTP'}
              </button>
              <button type="button" onClick={cancel} className="btn">
                Cancel
              </button>
            </div>
          </div>
        )}

        {mode === 'disable' && (
          <div className="form" style={{ marginTop: 16 }}>
            <p className="alert">
              Disabling TOTP removes the second factor from your login. Confirm with your password and current TOTP code.
            </p>

            <Field label="Passphrase" htmlFor="totp-disable-password">
              <input
                id="totp-disable-password"
                className="input mid"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Your login passphrase"
                aria-required="true"
                aria-describedby={error ? 'totp-disable-error' : undefined}
              />
            </Field>

            <Field label="Current TOTP code" htmlFor="totp-disable-code">
              <input
                id="totp-disable-code"
                className="input code narrow"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                aria-required="true"
                aria-describedby={error ? 'totp-disable-error' : undefined}
              />
            </Field>

            {error && (
              <div id="totp-disable-error" role="alert" aria-live="assertive" className="msg err">
                {error}
              </div>
            )}

            <div className="row">
              <button type="button" onClick={disableTotp} disabled={!password || code.length !== 6 || loading} aria-busy={loading} className="btn danger solid">
                {loading ? 'Disabling…' : 'Disable TOTP'}
              </button>
              <button type="button" onClick={cancel} className="btn">
                Cancel
              </button>
            </div>
          </div>
        )}

        <div aria-live="polite" aria-atomic="true">
          {success && mode === 'idle' && (
            <p className="msg ok" style={{ marginTop: 10 }}>{success}</p>
          )}
        </div>
      </section>

      <section className="sub">
        <h3 className="h3">Active Session</h3>
        <p className="text">
          Your current session is active. Sessions expire after 30 days of inactivity.
          Logging out will revoke this session immediately.
        </p>
      </section>

      <section className="sub">
        <h3 className="h3">Change Passphrase</h3>
        <p className="text">
          Password change is not available in this version. Reinstall with a new passphrase if needed.
        </p>
      </section>
    </div>
  );
}
