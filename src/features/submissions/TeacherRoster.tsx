import { useEffect, useState } from 'react';
import { redirectFromClassError } from '../classes/class-api';
import { PdfLinks } from '../files/PdfLinks';
import { readAssignmentRoster, readClassRoster, type AssignmentRoster, type ClassRoster } from './teacher-tracking-api';

function PageControls({ page, hasNext, onChange }: { page: number; hasNext: boolean; onChange: (page: number) => void }) {
  return (
    <nav className="class-actions roster-pagination" aria-label="Roster pages">
      <button type="button" disabled={page === 1} onClick={() => onChange(page - 1)}>Previous page</button>
      <span>Page {page}</span>
      <button type="button" disabled={!hasNext} onClick={() => onChange(page + 1)}>Next page</button>
    </nav>
  );
}

export function TeacherClassRoster({ classId }: { classId: string }) {
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);
  const [roster, setRoster] = useState<ClassRoster>();
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setRoster(undefined);
    setError('');
    readClassRoster(classId, page, controller.signal).then(setRoster).catch((failure) => {
      if (!controller.signal.aborted && !redirectFromClassError(failure, '/teacher/classes')) {
        setError(failure instanceof Error ? failure.message : 'Could not load the student roster.');
      }
    });
    return () => controller.abort();
  }, [classId, page, refresh]);

  return (
    <section className="class-card" aria-labelledby="student-roster-title">
      <div className="class-heading">
        <h2 id="student-roster-title">Students</h2>
        <button type="button" onClick={() => setRefresh((value) => value + 1)}>Refresh roster</button>
      </div>
      {error && <p role="alert">{error}</p>}
      {!roster && !error && <p role="status">Loading students…</p>}
      {roster && <>
        <p>{roster.activeCount} active students · {roster.assignmentCount} published assignments</p>
        {roster.rowCount === 0 ? <p>No students have registered yet.</p> : (
          <ul className="roster-list">
            {roster.students.map((student) => (
              <li key={student.id}>
                <strong>{student.name}</strong>
                <span>{student.active ? `${student.submitted} of ${roster.assignmentCount} assignments submitted` : 'Inactive · historical submissions retained'}</span>
              </li>
            ))}
          </ul>
        )}
        {roster.rowCount > 25 && <PageControls page={page} hasNext={roster.hasNext} onChange={setPage} />}
      </>}
    </section>
  );
}

export function TeacherAssignmentRoster({ classId, assignmentId }: { classId: string; assignmentId: string }) {
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);
  const [roster, setRoster] = useState<AssignmentRoster>();
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setRoster(undefined);
    setError('');
    readAssignmentRoster(classId, assignmentId, page, controller.signal).then(setRoster).catch((failure) => {
      if (!controller.signal.aborted && !redirectFromClassError(failure, '/teacher/classes')) {
        setError(failure instanceof Error ? failure.message : 'Could not load assignment submissions.');
      }
    });
    return () => controller.abort();
  }, [classId, assignmentId, page, refresh]);

  return (
    <section className="class-card" aria-labelledby="assignment-roster-title">
      <div className="class-heading">
        <h3 id="assignment-roster-title">Student submissions</h3>
        <button type="button" onClick={() => setRefresh((value) => value + 1)}>Refresh submissions</button>
      </div>
      {error && <p role="alert">{error}</p>}
      {!roster && !error && <p role="status">Loading submissions…</p>}
      {roster && <>
        <p>{roster.submittedCount} of {roster.activeCount} active students submitted</p>
        {roster.rowCount === 0 ? <p>No students have registered yet.</p> : (
          <ul className="roster-list">
            {roster.students.map((student) => (
              <li key={student.id}>
                <strong>{student.name}</strong>
                <span>{!student.active ? 'Inactive · historical submission' : student.submission_id
                  ? `${student.late ? 'Submitted late' : 'Submitted'} · ${student.submittedAt ? new Date(student.submittedAt).toLocaleString() : ''}`
                  : 'Pending'}</span>
                {student.fileId && student.fileName && <PdfLinks fileId={student.fileId} fileName={student.fileName} />}
              </li>
            ))}
          </ul>
        )}
        {roster.rowCount > 25 && <PageControls page={page} hasNext={roster.hasNext} onChange={setPage} />}
      </>}
    </section>
  );
}
