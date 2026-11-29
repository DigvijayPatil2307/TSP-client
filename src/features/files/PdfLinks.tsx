import { apiBase } from '../../api/base-url';

export function PdfLinks({ fileId, fileName }: { fileId: string; fileName: string }) {
  const link = apiBase + '/files/' + encodeURIComponent(fileId);
  return (
    <div className="class-actions">
      <a href={link} target="_blank" rel="noopener noreferrer" aria-label={'View ' + fileName}>View PDF</a>
      <a href={link + '?download=1'} aria-label={'Download ' + fileName}>Download PDF</a>
    </div>
  );
}