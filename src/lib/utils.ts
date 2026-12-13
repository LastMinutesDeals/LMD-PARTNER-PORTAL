import { type ClassValue, clsx } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/**
 * Normalizes HTML from Quill editor before saving:
 * - Removes redundant outer <p> wrapper (e.g. <p><p>...</p></p> -> <p>...</p>)
 * - Strips inline style attributes from <span> (Quill adds default colors that bloat storage)
 * - Removes empty <p></p> paragraphs
 */
export function normalizeQuillHtml(html: string): string {
  if (!html || typeof html !== 'string') return html;
  let out = html.trim();
  if (!out) return out;

  // Strip inline styles from spans (Quill often adds style="background-color: rgb(255,255,255); color: rgb(51,51,51);")
  out = out.replace(/<span\s+style="[^"]*">/gi, '<span>');

  // Remove empty paragraphs
  out = out.replace(/<p>\s*<\/p>/gi, '');

  // Unwrap redundant outer <p> when content starts with <p> (double-wrapped by Quill/paste)
  while (
    out.startsWith('<p>') &&
    out.endsWith('</p>') &&
    (out.startsWith('<p><p') || out.startsWith('<p>\n<p') || out.startsWith('<p> <p'))
  ) {
    out = out.slice(3, -4).trim();
  }

  return out.trim();
}

/**
 * Converts HTML to plain text (e.g. for showing in a textarea when stored value was rich HTML).
 */
export function stripHtmlToText(html: string): string {
  if (!html || typeof html !== 'string') return html;
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .trim();
} 
/** AVIF is accepted in pickers but stored as JPEG: re-encode via canvas. Other files pass through. */
export async function avifToJpg(file: File): Promise<File> {
  if (file.type !== 'image/avif') return file;
  const bmp = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = bmp.width;
  canvas.height = bmp.height;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff'; // JPEG has no alpha
  ctx.fillRect(0, 0, bmp.width, bmp.height);
  ctx.drawImage(bmp, 0, 0);
  const blob = await new Promise<Blob | null>(r => canvas.toBlob(r, 'image/jpeg', 0.92));
  if (!blob) throw new Error('Failed to convert AVIF to JPG');
  return new File([blob], file.name.replace(/\.avif$/i, '') + '.jpg', { type: 'image/jpeg' });
}
