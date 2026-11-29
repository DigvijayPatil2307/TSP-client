import { useEffect, useState } from 'react';
import { redirectFromClassError } from '../classes/class-api';
import { readAssignmentHistory, type AssignmentHistoryEntry } from './assignment-api';

export function AssignmentHistory({ classId, assignmentId }: { classId: string; assignmentId: string }) {
  const [history, setHistory] = useState<AssignmentHistoryEntry[]>();
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    readAssignmentHistory(classId, assignmentId, controller.signal).then(({ history: entries }) => setHistory(entries)).catch((failure) => {
      if (!controller.signal.aborted && !redirectFromClassError(failure, '/teacher/classes')) {
        setError(failure instanceof Error ? failure.message : 'Could not load assignment history.');
      }
    });
    return () => controller.abort();
  }, [classId, assignmentId]);

  return (
    <details className="class-details">
      <summary>Assignment history</summary>
      {error && <p role="alert">{error}</p>}
      {!history && !error && <p role="status">Loading assignment history…</p>}
      {history?.map((entry, index) => (
        <article className="history-entry" key={entry.version}>
          <h4>Version {entry.version}{index === 0 ? ' · current' : ''}</h4>
          <p>Saved {new Date(entry.changedAt).toLocaleString()} · {entry.snapshot.state}</p>
          <p><strong>{entry.snapshot.title}</strong></p>
          <p className="assignment-instructions">{entry.snapshot.instructions}</p>
          {entry.snapshot.dueAt && <p>Due {new Date(entry.snapshot.dueAt).toLocaleString()}</p>}
          {entry.snapshot.fileName && <p>Attachment: {entry.snapshot.fileName}</p>}
        </article>
      ))}
    </details>
  );
}
