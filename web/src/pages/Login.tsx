import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../lib/api';
import { IconArrowRight } from '../components/icons';
import { UnderwingLockup } from '../components/brand';

interface LoginProps {
  onAuth: () => void;
}

export default function Login({ onAuth }: LoginProps) {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [requiresTotp, setRequiresTotp] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ password, ...(requiresTotp ? { totpCode } : {}) }),
        headers: { 'Content-Type': 'application/json' },
      });
      onAuth();
      navigate('/dashboard');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login failed';
      if (msg.toLowerCase().includes('totp') || msg.toLowerCase().includes('2fa')) {
        setRequiresTotp(true);
        setError('TOTP code required');
      } else {
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  }

  const passwordDescribedBy = error && !requiresTotp ? 'login-error' : undefined;
  const totpDescribedBy = error && requiresTotp ? 'login-error' : undefined;

  return (
    <div className="stage">
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {submitting ? 'Logging in…' : ''}
      </div>

      <form onSubmit={handleSubmit} aria-label="Login form" className="note-sheet">
        <span className="tape" aria-hidden="true" />
        <UnderwingLockup width={212} tagline />

        <h1 className="title" style={{ margin: '28px 0 20px' }}>
          Welcome Back
        </h1>

        <div className="stack">
          <div className="field">
            <label htmlFor="login-password" className="label">Passphrase</label>
            <input
              id="login-password"
              type="password"
              className="input"
              autoComplete="current-password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              aria-required="true"
              aria-describedby={passwordDescribedBy}
            />
          </div>

          {requiresTotp && (
            <div className="field">
              <label htmlFor="login-totp" className="label">TOTP code (6 digits)</label>
              <input
                id="login-totp"
                type="text"
                inputMode="numeric"
                className="input code"
                autoComplete="one-time-code"
                value={totpCode}
                onChange={e => setTotpCode(e.target.value)}
                maxLength={6}
                aria-required="true"
                aria-describedby={totpDescribedBy}
                autoFocus
              />
            </div>
          )}

          {error && (
            <div id="login-error" role="alert" aria-live="assertive" className="msg err">
              {error}
            </div>
          )}

          <button type="submit" aria-busy={submitting} disabled={submitting} className="btn go wide">
            {submitting ? 'Logging in…' : <>Log In <IconArrowRight size={20} className="arr" /></>}
          </button>
        </div>
      </form>
    </div>
  );
}
