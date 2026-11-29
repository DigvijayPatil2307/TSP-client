import { useEffect, useState } from 'react';
import { signOut } from '../session/session-api';
import { redirectFromClassError } from './class-api';
import { listPublishedClasses, type ClassPage } from './student-api';
import './classes.css';

export function StudentClassesPage() {
  const [page, setPage] = useState<ClassPage>();
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    listPublishedClasses(controller.signal).then(setPage).catch((failure) => {
      if (!controller.signal.aborted && !redirectFromClassError(failure, '/teacher/classes')) {
        setError('Could not load classes. Reload and try again.');
      }
    });
    return () => controller.abort();
  }, []);

  async function handleLoadMore() {
    if (!page?.nextCursor || loadingMore) return;
    setLoadingMore(true);
    setError('');
    try {
      const next = await listPublishedClasses(undefined, page.nextCursor);
      const received = new Set(page.classes.map((entry) => entry.id));
      setPage({ ...next, classes: [...page.classes, ...next.classes.filter((entry) => !received.has(entry.id))] });
    } catch (failure) {
      if (!redirectFromClassError(failure, '/teacher/classes')) setError('Could not load more classes. Try again.');
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <main className="class-workspace">
      <header className="class-toolbar">
        <a className="class-brand" href="/student/classes">Classroom</a>
        <div className="class-actions">
          <a href="/profile/edit">Your profile</a>
          <button onClick={() => void signOut().then(() => window.location.replace('/sign-in')).catch(() => setError('Could not sign out.'))}>Sign out</button>
        </div>
      </header>
      <section className="class-content">
        <h1>All classes</h1>
        {error && <p role="alert">{error}</p>}
        {!page && !error && <p role="status">Loading classes…</p>}
        {page?.classes.length === 0 && <p>Classes will appear here when teachers publish them.</p>}
        <div className="class-grid">
          {page?.classes.map((entry) => (
            <article className="class-card" key={entry.id}>
              <p>{entry.subject}</p>
              <h2><a href={'/student/classes/' + entry.id}>{entry.name}</a></h2>
              <p>{entry.teacherName}</p>
            </article>
          ))}
        </div>
        {page?.nextCursor && <button className="class-tabs" onClick={handleLoadMore} disabled={loadingMore}>{loadingMore ? 'Loading…' : 'Load more classes'}</button>}
      </section>
    </main>
  );
}