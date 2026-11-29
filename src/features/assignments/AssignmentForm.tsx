import { useState, type FormEvent } from 'react';
import { uploadPdf } from '../files/upload-pdf';
import { saveAssignment, type Assignment, type AssignmentState } from './assignment-api';

function localDate(iso: string | null | undefined) {
  if (!iso) return '';
  const value = new Date(iso);
  return new Date(value.getTime() - value.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export function AssignmentForm({ classId, previous, onSaved }: {
  classId: string; previous?: Assignment; onSaved: (assignment: Assignment) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) ?? '').trim();
    const button = (event.nativeEvent as SubmitEvent).submitter;
    const state = (button?.getAttribute('value') || previous?.state || 'draft') as AssignmentState;
    const dueAt = value('dueAt') ? new Date(value('dueAt')).toISOString() : null;
    if (state === 'published' && dueAt && Date.parse(dueAt) < Date.now() &&
        (!previous || previous.state !== 'published' || previous.dueAt !== dueAt) &&
        !window.confirm('This due date has passed. Publish anyway?')) return;
    if (state === 'withdrawn' && !window.confirm('Withdraw this assignment and close new submissions?')) return;

    setBusy(true);
    setError('');
    try {
      const file = data.get('attachment');
      let fileId: string | null | undefined = data.get('removeFile') ? null : undefined;
      if (file instanceof File && file.size) fileId = await uploadPdf(classId, 'assignment', file);
      const { assignment } = await saveAssignment(classId, {
        title: value('title'), instructions: value('instructions'), state, dueAt, fileId,
      }, previous);
      form.reset();
      onSaved(assignment);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not save the assignment.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="class-form" onSubmit={onSubmit}>
      <label>Assignment title<input name="title" defaultValue={previous?.title} maxLength={150} required /></label>
      <label>Instructions<textarea name="instructions" defaultValue={previous?.instructions} maxLength={6000} required /></label>
      <label>Due date (optional)<input name="dueAt" type="datetime-local" defaultValue={localDate(previous?.dueAt)} /></label>
      <label>PDF attachment (optional)<input name="attachment" type="file" accept=".pdf,application/pdf" /></label>
      {previous?.fileId && <label className="inline-check"><input name="removeFile" type="checkbox" /> Remove existing attachment</label>}
      <div className="class-actions">
        <button value={previous?.state ?? 'draft'} disabled={busy}>{busy ? 'Saving…' : !previous ? 'Save draft' : 'Save changes'}</button>
        {previous?.state !== 'published' && <button value="published" disabled={busy}>Publish assignment</button>}
        {previous && <button value="withdrawn" disabled={busy}>Withdraw assignment</button>}
      </div>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}