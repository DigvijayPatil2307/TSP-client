import { AssignmentsFolder } from '../assignments/AssignmentsFolder';
import { NotesFolder } from '../notes/NotesFolder';
import { TeacherClassRoster } from '../submissions/TeacherRoster';
import { redirectFromClassError } from './class-api';
import { useEffect, useState, type FormEvent } from 'react';
import { ClassFieldsForm, readClassFields } from './ClassFieldsForm';
import { readTeacherClass, updateTeacherClass, type ClassStatus, type TeacherClass } from './teacher-api';
import './classes.css';

const sections = ['Notes', 'Assignments', 'Students'] as const;

export function TeacherClassPage({ classId }: { classId: string }) {
  const [entry, setEntry] = useState<TeacherClass>();
  const [section, setSection] = useState<(typeof sections)[number]>('Notes');
  const [working, setWorking] = useState(false);
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    readTeacherClass(classId, controller.signal).then((result) => setEntry(result.class)).catch((failure) => {
      if (controller.signal.aborted || redirectFromClassError(failure)) return;
      setError(failure instanceof Error ? failure.message : 'Could not load this class.');
    });
    return () => controller.abort();
  }, [classId]);

  async function handleUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!entry || working) return;
    const button = (event.nativeEvent as SubmitEvent).submitter;
    const status = (button?.getAttribute('value') ?? entry.status) as ClassStatus;
    if (status === 'archived' && !confirmArchive) {
      setConfirmArchive(true);
      return;
    }
    setError('');
    setNotice('');
    setWorking(true);
    try {
      const result = await updateTeacherClass(entry.id, entry.version, readClassFields(event.currentTarget), status);
      setEntry(result.class);
      setConfirmArchive(false);
      setNotice(status !== entry.status ? `Class ${status}.` : 'Class details saved.');
    } catch (failure) {
      if (!redirectFromClassError(failure)) setError(failure instanceof Error ? failure.message : 'Could not update this class.');
    } finally {
      setWorking(false);
    }
  }

  return (
    <main className="class-workspace">
      <header className="class-toolbar"><a className="class-brand" href="/teacher/classes">My classes</a></header>
      <section className="class-content">
        {error && <p role="alert">{error}</p>}
        {notice && <p role="status">{notice}</p>}
        {!entry && !error && <p role="status">Loading class…</p>}
        {entry && (
          <>
            <div className="class-heading"><h1>{entry.name}</h1><span className="class-state">{entry.status}</span></div>
            <p>{entry.subject}</p>
            {entry.status !== 'archived' && (
              <details className="class-details">
                <summary>Edit or publish class</summary>
                <form key={entry.version} className="class-form" onSubmit={handleUpdate}>
                  <ClassFieldsForm value={entry} />
                  <div className="class-actions">
                    <button value={entry.status} disabled={working}>Save details</button>
                    {entry.status === 'draft' && <button value="published" disabled={working}>Publish class</button>}
                    <button value="archived" disabled={working}>{confirmArchive ? 'Confirm archive' : 'Archive class'}</button>
                  </div>
                  {confirmArchive && <p>This will remove the class from All Classes and preserve its records.</p>}
                </form>
              </details>
            )}
            <nav className="class-actions class-tabs" aria-label="Class sections">
              {sections.map((item) => <button key={item} aria-pressed={item === section} onClick={() => setSection(item)}>{item}</button>)}
            </nav>
            {section === 'Notes' ? <NotesFolder classId={classId} role="teacher" archived={entry.status === 'archived'} /> : section === 'Assignments' ? <AssignmentsFolder classId={classId} role="teacher" archived={entry.status === 'archived'} /> : <TeacherClassRoster classId={classId} />}
          </>
        )}
      </section>
    </main>
  );
}