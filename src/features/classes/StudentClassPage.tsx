import { AssignmentsFolder } from '../assignments/AssignmentsFolder';
import { NotesFolder } from '../notes/NotesFolder';
import { useEffect, useState } from 'react';
import { redirectFromClassError } from './class-api';
import { readPublishedClass, type PublishedClass } from './student-api';
import './classes.css';

export function StudentClassPage({ classId }: { classId: string }) {
  const [entry, setEntry] = useState<PublishedClass>();
  const [section, setSection] = useState<'Notes' | 'Assignments'>('Notes');
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    readPublishedClass(classId, controller.signal).then((result) => setEntry(result.class)).catch((failure) => {
      if (!controller.signal.aborted && !redirectFromClassError(failure, '/teacher/classes')) {
        setError(failure instanceof Error ? failure.message : 'Could not load this class.');
      }
    });
    return () => controller.abort();
  }, [classId]);

  return (
    <main className="class-workspace">
      <header className="class-toolbar"><a className="class-brand" href="/student/classes">All classes</a></header>
      <section className="class-content">
        {error && <p role="alert">{error}</p>}
        {!entry && !error && <p role="status">Loading class…</p>}
        {entry && (
          <>
            <p>{entry.subject} · {entry.teacherName}</p>
            <h1>{entry.name}</h1>
            {entry.description && <p>{entry.description}</p>}
            <nav className="class-actions class-tabs" aria-label="Class folders">
              {(['Notes', 'Assignments'] as const).map((item) => <button key={item} aria-pressed={item === section} onClick={() => setSection(item)}>{item}</button>)}
            </nav>
            {section === 'Notes' ? <NotesFolder classId={classId} role="student" /> : <AssignmentsFolder classId={classId} role="student" />}
          </>
        )}
      </section>
    </main>
  );
}