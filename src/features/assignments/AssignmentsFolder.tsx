import { SubmissionPanel } from '../submissions/SubmissionPanel';
import { useEffect, useState } from 'react';
import { PdfLinks } from '../files/PdfLinks';
import { redirectFromClassError } from '../classes/class-api';
import { AssignmentForm } from './AssignmentForm';
import { readAssignments, type Assignment } from './assignment-api';
import { AssignmentHistory } from './AssignmentHistory';
import { TeacherAssignmentRoster } from '../submissions/TeacherRoster';

export function AssignmentsFolder({ classId, role, archived = false }: {
  classId: string; role: 'teacher' | 'student'; archived?: boolean;
}) {
  const [items, setItems] = useState<Assignment[]>();
  const [selected, setSelected] = useState<string>();
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const active = items?.find((assignment) => assignment.id === selected);
  const editable = role === 'teacher' && !archived;

  useEffect(() => {
    const controller = new AbortController();
    readAssignments(role, classId, controller.signal).then((data) => setItems(data.assignments)).catch((failure) => {
      if (controller.signal.aborted) return;
      if (!redirectFromClassError(failure, role === 'teacher' ? '/student/classes' : '/teacher/classes')) {
        setError(failure instanceof Error ? failure.message : 'Could not load assignments.');
      }
    });
    return () => controller.abort();
  }, [classId, role]);

  function handleSaved(assignment: Assignment) {
    setItems((previous) => [assignment, ...(previous ?? []).filter((entry) => entry.id !== assignment.id)]);
    setSelected(assignment.id);
    setNotice(assignment.state === 'published' ? 'Assignment published.' : 'Assignment saved.');
  }

  return (
    <section className="class-card" aria-label="Assignments">
      <h2>Assignments</h2>
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      {!items && !error && <p role="status">Loading assignments…</p>}
      {active ? (
        <article>
          <button type="button" onClick={() => setSelected(undefined)}>Back to assignments</button>
          <h3>{active.title}</h3>
          <p className="assignment-instructions">{active.instructions}</p>
          {active.dueAt && <p>Due {new Date(active.dueAt).toLocaleString()}</p>}
          {active.fileId && active.fileName && <PdfLinks fileId={active.fileId} fileName={active.fileName} />}
          {role === 'teacher' && <p className="class-state">{active.state}</p>}
          {role === 'student' && <SubmissionPanel key={active.id} classId={classId} assignmentId={active.id}
            onSubmitted={() => setItems((prior) => prior?.map((entry) => entry.id === active.id ? { ...entry, submitted: true } : entry))} />}
          {role === 'teacher' && active.publishedAt && <>
            <p>{active.submittedCount ?? 0} of {active.studentCount ?? 0} active students submitted</p>
            <TeacherAssignmentRoster classId={classId} assignmentId={active.id} />
            <AssignmentHistory classId={classId} assignmentId={active.id} />
          </>}
          {editable && active.state !== 'withdrawn' && (
            <details className="class-details"><summary>Edit assignment</summary>
              <AssignmentForm key={active.version} classId={classId} previous={active} onSaved={handleSaved} />
            </details>
          )}
        </article>
      ) : (
        <>
          {editable && items && <details className="class-details"><summary>New assignment</summary>
            <AssignmentForm classId={classId} onSaved={handleSaved} />
          </details>}
          {items?.length === 0 && <p>No assignments have been published yet.</p>}
          {items?.map((item) => (
            <article className="class-card class-heading" key={item.id}>
              <div><h3>{item.title}</h3>{role === 'teacher' ? <>
                <p className="class-state">{item.state}</p>
                {item.publishedAt && <p>{item.submittedCount ?? 0} of {item.studentCount ?? 0} active students submitted</p>}
              </> : <p className="class-state">{item.submitted ? 'Submitted' : 'Not submitted'}</p>}</div>
              <button type="button" onClick={() => { setNotice(''); setSelected(item.id); }}>Open {item.title}</button>
            </article>
          ))}
        </>
      )}
    </section>
  );
}