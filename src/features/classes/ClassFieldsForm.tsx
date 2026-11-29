import type { ClassFields } from './teacher-api';

export function readClassFields(form: HTMLFormElement): ClassFields {
  const data = new FormData(form);
  return {
    name: String(data.get('name') ?? '').trim(),
    subject: String(data.get('subject') ?? '').trim(),
    description: String(data.get('description') ?? '').trim(),
  };
}

export function ClassFieldsForm({ value }: { value?: ClassFields }) {
  return (
    <>
      <label>Class name<input name="name" defaultValue={value?.name} maxLength={100} required /></label>
      <label>Subject<input name="subject" defaultValue={value?.subject} maxLength={100} required /></label>
      <label>Description<textarea name="description" defaultValue={value?.description} maxLength={2000} /></label>
    </>
  );
}