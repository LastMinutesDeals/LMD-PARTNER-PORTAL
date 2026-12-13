'use client';

interface RichTextContentProps {
  content: string;
  className?: string;
  /** When true, always treat content as HTML. When false, detect from content. */
  asHtml?: boolean;
}

/**
 * Renders description content as HTML (from Quill) or plain text.
 * Use for product/variant descriptions that may be rich HTML or plain text.
 */
export default function RichTextContent({ content, className = '', asHtml }: RichTextContentProps) {
  if (!content || !content.trim()) return null;

  const isHtml = asHtml ?? (content.trim().startsWith('<') && content.includes('>'));

  if (isHtml) {
    return (
      <div
        className={`prose prose-sm max-w-full text-gray-800 break-words ${className}`}
        dangerouslySetInnerHTML={{ __html: content }}
      />
    );
  }

  return (
    <div className={`text-gray-800 whitespace-pre-wrap ${className}`}>
      {content}
    </div>
  );
}
