import { useState, type FormEvent } from 'react';
import { signIn } from './session-api';
import { workspaceReturnPath } from './workspace-path';
import '../registration/registration.css';

export function SignInPage() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const query = new URLSearchParams(window.location.search);
  const verificationFailed = query.has('error') && query.get('verified') === '1';
  const returning = !verificationFailed && query.get('verified') === '1';

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      const profile = await signIn(String(form.get('email') ?? '').trim(), String(form.get('password') ?? ''));
      window.location.assign(workspaceReturnPath(query.get('returnTo'), profile.role));
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Sign-in failed.');
      setBusy(false);
    }
  }

  return (
    <main className="registration">
      <aside className="registration-intro">
        <a className="registration-brand" href="/">Classroom</a>
        <div><h2>Class notes, assignments, and student work.</h2></div>
      </aside>
      <section className="registration-content" aria-labelledby="sign-in-title">
        <div className="registration-form-wrap">
          <h1 id="sign-in-title">Sign in to Classroom</h1>
          {verificationFailed && <p role="alert">This verification link is invalid or expired. Please request a new one.</p>}
          {returning && <p role="status">Sign in using the email you verified.</p>}
          <form className="registration-form" onSubmit={handleSignIn}>
            <label>Email<input name="email" type="email" autoComplete="email" required /></label>
            <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
            <button disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          </form>
          <div className="registration-actions"><a href="/forgot-password">Forgot password?</a><a href="/verify-email">Resend verification email</a></div>
          <p>New student? <a href="/register">Create an account</a></p>
          {error && <p className="registration-error" role="alert">{error}</p>}
        </div>
      </section>
    </main>
  );
}