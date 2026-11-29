import { redirectFromClassError } from './class-api';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { signOut } from '../session/session-api';
import { ClassFieldsForm, readClassFields } from './ClassFieldsForm';
import { createTeacherClass, listTeacherClasses, type TeacherClass } from './teacher-api';
import './classes.css';

export function TeacherClassesPage() {
  const [classes, setClasses] = useState<TeacherClass[]>();
  const [creating, setCreating] = useState(false);
  const [working, setWorking] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [error, setError] = useState('');
  const attempt = useRef<{ signature: string; key: string }>(undefined);

  useEffect(() => {
    const controller = new AbortController();
    listTeacherClasses(controller.signal).then((result) => setClasses(result.classes)).catch((failure) => {
      if (controller.signal.aborted || redirectFromClassError(failure)) return;
      setLoadFailed(true);
      setError('Could not load your classes. Reload and try again.');
    });
    return () => controller.abort();
  }, []);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (working) return;
    const fields = readClassFields(event.currentTarget);
    const signature = JSON.stringify(fields);
    if (attempt.current?.signature !== signature) attempt.current = { signature, key: crypto.randomUUID() };
    setWorking(true);
    setError('');
    try {
      const result = await createTeacherClass(fields, attempt.current.key);
      window.location.assign('/teacher/classes/' + result.class.id);
    } catch (failure) {
      if (!redirectFromClassError(failure)) setError(failure instanceof Error ? failure.message : 'Could not create the class.');
      setWorking(false);
    }
  }

  return (
    <main className="class-workspace">
      <header className="class-toolbar">
        <a href="/teacher/classes" className="class-brand">Classroom</a>
        <div className="class-actions">
          <a href="/profile/edit">Your profile</a>
          <button type="button" onClick={() => void signOut().then(() => window.location.replace('/sign-in')).catch(() => setError('Could not sign out.'))}>Sign out</button>
        </div>
      </header>
      <section className="class-content">
        <div className="class-heading">
          <h1>My classes</h1>
          {classes && <button onClick={() => setCreating(!creating)} aria-expanded={creating}>{creating ? 'Cancel' : 'Create class'}</button>}
        </div>
        {creating && (
          <form className="class-form" onSubmit={handleCreate}>
            <h2>Create a class draft</h2>
            <ClassFieldsForm />
            <button disabled={working}>{working ? 'Creating…' : 'Create draft'}</button>
          </form>
        )}
        {error && <p role="alert">{error}</p>}
        {!classes && !loadFailed && <p role="status">Loading classes…</p>}
        {classes?.length === 0 && <p>Create your first class to start adding materials.</p>}
        <div className="class-grid">
          {classes?.map((entry) => (
            <article className="class-card" key={entry.id}>
              <span className="class-state">{entry.status}</span>
              <h2><a href={'/teacher/classes/' + entry.id}>{entry.name}</a></h2>
              <p>{entry.subject}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}