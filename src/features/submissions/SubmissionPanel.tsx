import { useEffect, useRef, useState, type FormEvent } from 'react';
import { requestClassData } from '../classes/class-api';
import { PdfLinks } from '../files/PdfLinks';
import { uploadPdf } from '../files/upload-pdf';
import { assignmentPath } from '../assignments/assignment-api';

interface Receipt {
  fileId: string; fileName: string; submittedAt: string; late: boolean;
}

export function SubmissionPanel({ classId, assignmentId, onSubmitted }: {
  classId: string; assignmentId: string; onSubmitted: () => void;
}) {
  const [receipt, setReceipt] = useState<Receipt | null>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const priorAttempt = useRef<{ file: File; id: string }>(undefined);
  const path = assignmentPath('student', classId, assignmentId) + '/submission';

  useEffect(() => {
    const controller = new AbortController();
    requestClassData<{ submission: Receipt | null }>(path, { signal: controller.signal }).then(({ submission }) => {
      if (!controller.signal.aborted) setReceipt(submission);
    }).catch((failure) => {
      if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : 'Could not load your submission.');
    });
    return () => controller.abort();
  }, [path]);

  async function submitAnswer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || receipt) return;
    const file = new FormData(event.currentTarget).get('answer');
    if (!(file instanceof File) || !file.size) {
      setError('Choose a PDF answer.');
      return;
    }

    setBusy(true);
    setError('');
    try {
      const attempt = priorAttempt.current;
      const unchanged = attempt && attempt.file.name === file.name && attempt.file.size === file.size &&
        attempt.file.lastModified === file.lastModified;
      const id = unchanged ? attempt.id : await uploadPdf(classId, 'answer', file, assignmentId);
      priorAttempt.current = { file, id };
      const { submission } = await requestClassData<{ submission: Receipt }>(path, {
        method: 'POST', body: JSON.stringify({ fileId: id }),
      });
      setReceipt(submission);
      onSubmitted();
    } catch (failure) {
      const result = await requestClassData<{ submission: Receipt | null }>(path).catch(() => undefined);
      if (result?.submission) {
        setReceipt(result.submission);
        onSubmitted();
      } else setError(failure instanceof Error ? failure.message : 'Could not submit your answer.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="class-card" aria-label="Your submission">
      <h3>Your submission</h3>
      {receipt === undefined && !error && <p role="status">Loading your submission…</p>}
      {receipt === null && <form className="class-form" onSubmit={submitAnswer}>
        <label>Answer PDF<input name="answer" type="file" accept=".pdf,application/pdf" required /></label>
        <button disabled={busy}>{busy ? 'Submitting…' : 'Submit assignment'}</button>
      </form>}
      {receipt && <>
        <p role="status">{receipt.late ? 'Submitted late' : 'Submitted'} · {new Date(receipt.submittedAt).toLocaleString()}</p>
        <p>{receipt.fileName}</p>
        <PdfLinks fileId={receipt.fileId} fileName={receipt.fileName} />
      </>}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}