import { useEffect, useState, type FormEvent } from 'react';
import { redirectFromClassError } from '../classes/class-api';
import { PdfLinks } from '../files/PdfLinks';
import { uploadPdf } from '../files/upload-pdf';
import { readNotes, saveClassNote, type Note } from './notes-api';

export function NotesFolder({ classId, role, archived = false }: {
  classId: string; role: 'teacher' | 'student'; archived?: boolean;
}) {
  const [notes, setNotes] = useState<Note[]>();
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [working, setWorking] = useState(false);
  const canEdit = role === 'teacher' && !archived;

  useEffect(() => {
    const controller = new AbortController();
    readNotes(role, classId, controller.signal).then((data) => setNotes(data.notes)).catch((failure) => {
      if (controller.signal.aborted) return;
      if (!redirectFromClassError(failure, role === 'teacher' ? '/student/classes' : '/teacher/classes')) {
        setError(failure instanceof Error ? failure.message : 'Could not load notes.');
      }
    });
    return () => controller.abort();
  }, [classId, role]);

  async function handleSave(event: FormEvent<HTMLFormElement>, note?: Note) {
    event.preventDefault();
    if (working) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const title = String(data.get('title') ?? '').trim();
    const file = data.get('file');
    const action = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value');
    setError('');
    setNotice('');
    if (!title || (!note && (!(file instanceof File) || !file.size))) {
      setError('Enter a title and choose a PDF.');
      return;
    }
    setWorking(true);
    try {
      const id = file instanceof File && file.size ? await uploadPdf(classId, 'note', file) : undefined;
      const published = action === 'unpublish' ? false : action === 'republish' ? true : undefined;
      const { note: saved } = await saveClassNote(classId, title, id, note, published);
      setNotes((current) => note ? current?.map((item) => item.id === note.id ? saved : item) : [saved, ...(current ?? [])]);
      form.reset();
      setNotice(note ? 'Note updated.' : 'Note published.');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not save the note.');
    } finally {
      setWorking(false);
    }
  }

  return (
    <section className="class-card" aria-label="Notes">
      <h2>Notes</h2>
      {canEdit && notes && (
        <details className="class-details">
          <summary>Upload notes</summary>
          <form className="class-form" onSubmit={handleSave}>
            <label>Note title<input name="title" maxLength={150} required /></label>
            <label>PDF file<input name="file" type="file" accept=".pdf,application/pdf" required /></label>
            <button disabled={working}>Publish note</button>
          </form>
        </details>
      )}
      {!notes && !error && <p role="status">Loading notes…</p>}
      {notes?.length === 0 && <p>No notes have been published yet.</p>}
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      {notes?.map((note) => (
        <article className="class-card" key={note.id}>
          <h3>{note.title}</h3>
          <p>{note.fileName} · {new Date(note.publishedAt).toLocaleDateString()}</p>
          {!note.published && <p>Unpublished</p>}
          <PdfLinks fileId={note.fileId} fileName={note.fileName} />
          {canEdit && (
            <details className="class-details">
              <summary>Edit note</summary>
              <form key={note.version} className="class-form" onSubmit={(event) => void handleSave(event, note)}>
                <label>Note title<input name="title" defaultValue={note.title} maxLength={150} required /></label>
                <label>Replace PDF<input name="file" type="file" accept=".pdf,application/pdf" /></label>
                <div className="class-actions">
                  <button disabled={working}>Save note</button>
                  <button value={note.published ? 'unpublish' : 'republish'} disabled={working}>
                    {note.published ? 'Unpublish note' : 'Republish note'}
                  </button>
                </div>
              </form>
            </details>
          )}
        </article>
      ))}
    </section>
  );
}