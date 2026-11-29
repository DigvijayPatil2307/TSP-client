import { useEffect, useState, type FormEvent } from 'react';
import { submitRecovery } from './recovery-api';
import { readResetLink } from './reset-link';
import '../registration/registration.css';

type RecoveryMode = 'verify' | 'forgot' | 'reset';

export function RecoveryPage({ mode }: { mode: RecoveryMode }) {
  const [link] = useState(() => readResetLink(window.location.search));
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState('');
  const reset = mode === 'reset';
  const verifying = mode === 'verify';
  const canSubmit = !reset || Boolean(link.token);

  useEffect(() => {
    if (mode === 'reset' && window.location.search) {
      window.history.replaceState(null, '', '/reset-password');
    }
  }, [mode]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !canSubmit) return;
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    const email = String(fields.get('email') ?? '').trim();
    try {
      if (reset && link.token) {
        const newPassword = String(fields.get('password') ?? '');
        if (newPassword !== fields.get('confirmPassword')) throw new Error('Passwords do not match.');
        await submitRecovery('reset-password', { newPassword, token: link.token });
      } else {
        await submitRecovery(verifying ? 'send-verification-email' : 'request-password-reset', { email });
      }
      setComplete(true);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Try again.');
    } finally {
      setBusy(false);
    }
  }

  const title = reset ? 'Set a new password' : verifying ? 'Resend verification email' : 'Reset your password';
  return (
    <main className="registration single-column">
      <section className="registration-content" aria-labelledby="recovery-title">
        <div className="registration-form-wrap">
          <h1 id="recovery-title">{title}</h1>
          {complete ? (
            <p role="status">
              {reset ? 'Password updated. Sign in with your new password.' : 'If the account is eligible, a new link will arrive by email.'}
            </p>
          ) : canSubmit ? (
            <form className="registration-form" onSubmit={handleSubmit}>
              {reset ? (
                <>
                  <label>New password<input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required /></label>
                  <label>Confirm password<input name="confirmPassword" type="password" autoComplete="new-password" minLength={8} maxLength={128} required /></label>
                </>
              ) : <label>Email<input name="email" type="email" autoComplete="email" required /></label>}
              <button disabled={busy}>{busy ? 'Please wait…' : reset ? 'Save new password' : 'Send email'}</button>
            </form>
          ) : <p role="alert">This password link is missing, expired, or already used.</p>}
          {error && <p className="registration-error" role="alert">{error}</p>}
          <div className="registration-actions">
            {reset && !complete && <a href="/forgot-password">Request a new link</a>}
            <a href="/sign-in">Back to sign in</a>
          </div>
        </div>
      </section>
    </main>
  );
}