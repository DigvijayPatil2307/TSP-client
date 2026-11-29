import { useState, type FormEvent } from 'react';
import { registerStudent, resendVerification } from './registration-api';
import './registration.css';

const genericError = 'We couldn’t reach the classroom. Check your connection and try again.';

export function RegistrationPage() {
  const [email, setEmail] = useState('');
  const [pending, setPending] = useState(false);
  const [working, setWorking] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (working) return;
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') ?? '').trim();
    const address = String(data.get('email') ?? '').trim();
    if (!name) {
      setError('Enter your name.');
      return;
    }
    setWorking(true);
    setError('');
    try {
      await registerStudent(name, address, String(data.get('password') ?? ''));
      setEmail(address);
      setPending(true);
    } catch (failure) {
      setError(failure instanceof TypeError ? genericError : (failure as Error).message);
    } finally {
      setWorking(false);
    }
  }

  async function handleResend() {
    if (working) return;
    setWorking(true);
    setNotice('');
    setError('');
    try {
      await resendVerification(email);
      setNotice('If the address can receive a verification email, a new link is on its way.');
    } catch (failure) {
      setError(failure instanceof TypeError ? genericError : (failure as Error).message);
    } finally {
      setWorking(false);
    }
  }

  return (
    <main className="registration">
      <aside className="registration-intro">
        <a className="registration-brand" href="/">Classroom</a>
        <div>
          <p className="registration-caption">Student workspace</p>
          <h2>Class notes and assignments in one place.</h2>
          <p>Open your classes, keep track of assignments, and submit your work.</p>
        </div>
      </aside>
      <section className="registration-content" aria-labelledby="registration-title">
        <div className="registration-form-wrap">
          <h1 id="registration-title">{pending ? 'Check your email' : 'Create your student account'}</h1>
          {pending ? (
            <>
              <p>If a verification link can be sent to <strong>{email}</strong>, it will arrive shortly. Open it before signing in.</p>
              <div className="registration-actions">
                <button type="button" onClick={handleResend} disabled={working}>
                  {working ? 'Sending…' : 'Resend verification email'}
                </button>
                <a href="/sign-in">Go to sign in</a>
              </div>
            </>
          ) : (
            <>
              <p>Use an email address you can access to verify your account.</p>
              <form className="registration-form" onSubmit={handleRegister}>
                <label>Full name<input name="name" autoComplete="name" maxLength={100} required /></label>
                <label>Email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
                <label>Password<input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} aria-describedby="password-length" required /></label>
                <p className="registration-hint" id="password-length">Use at least 8 characters.</p>
                <button disabled={working}>{working ? 'Creating account…' : 'Create account'}</button>
              </form>
              <p>Already registered? <a href="/sign-in">Sign in</a></p>
            </>
          )}
          <p role="status" aria-live="polite">{notice}</p>
          {error && <p className="registration-error" role="alert">{error}</p>}
        </div>
      </section>
    </main>
  );
}