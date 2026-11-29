import { useEffect, useState, type FormEvent } from 'react';
import { readProfile, saveProfile, type Profile } from './profile-api';
import { workspacePath } from '../session/workspace-path';
import './registration.css';

export function ProfilePage() {
  const [profile, setProfile] = useState<Profile>();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    readProfile(controller.signal).then((current) => {
      setProfile(current);
      setName(current.name);
    }).catch((failure: unknown) => {
      if (controller.signal.aborted) return;
      const timedOut = failure instanceof DOMException && failure.name === 'TimeoutError';
      setError(timedOut ? 'The profile request timed out. Reload and try again.' :
        failure instanceof Error ? failure.message : 'Could not load your profile.');
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, []);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    if (!name.trim()) {
      setError('Enter your name.');
      return;
    }
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const updated = await saveProfile(name.trim());
      setProfile(updated);
      setName(updated.name);
      setNotice('Profile saved.');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not save your profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="registration">
      <section className="registration-content" aria-labelledby="profile-title">
        <div className="registration-form-wrap">
          <h1 id="profile-title">Your profile</h1>
          {loading && <p role="status">Loading profile…</p>}
          {!loading && !profile && <a href="/sign-in">Go to sign in</a>}
          {profile && (
            <div className="registration-actions">
              <a href={workspacePath(profile.role)}>{profile.role === 'teacher' ? 'Back to my classes' : 'Back to all classes'}</a>
            </div>
          )}
          {profile && (
            <form className="registration-form" onSubmit={handleSave}>
              <p>Email: {profile.email}</p>
              <label>Display name<input value={name} onChange={(event) => setName(event.target.value)} maxLength={100} required /></label>
              <button disabled={saving || name === profile.name}>{saving ? 'Saving…' : 'Save profile'}</button>
            </form>
          )}
          <p role="status">{notice}</p>
          {error && <p role="alert" className="registration-error">{error}</p>}
        </div>
      </section>
    </main>
  );
}