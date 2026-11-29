import { useEffect, useState } from 'react';
import { readProfile } from '../registration/profile-api';
import { workspacePath } from './workspace-path';
import '../registration/registration.css';

export function OpenWorkspacePage() {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    readProfile(controller.signal).then(({ role }) => {
      if (!controller.signal.aborted) window.location.replace(workspacePath(role));
    }).catch(() => {
      if (!controller.signal.aborted) setFailed(true);
    });
    return () => controller.abort();
  }, []);

  return (
    <main className="registration single-column">
      <section className="registration-content" aria-label="Open your workspace">
        <div className="registration-form-wrap">
          {failed ? (
            <>
              <p role="alert">Could not open your workspace. Sign in again or reload this page.</p>
              <a href="/sign-in">Go to sign in</a>
            </>
          ) : <p role="status">Opening your workspace…</p>}
        </div>
      </section>
    </main>
  );
}