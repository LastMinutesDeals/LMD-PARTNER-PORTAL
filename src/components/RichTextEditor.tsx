'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Bold, Italic, Underline, List, AlignLeft, AlignCenter, AlignRight } from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  rows?: number;
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
  placeholder = "Enter text here...",
  className = "",
  rows = 4
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [selection, setSelection] = useState({ start: 0, end: 0 });

  // Update selection when textarea focus/blur
  const handleSelectionChange = () => {
    if (textareaRef.current) {
      setSelection({
        start: textareaRef.current.selectionStart,
        end: textareaRef.current.selectionEnd
      });
    }
  };

  // Apply formatting to selected text
  const applyFormatting = (before: string, after: string) => {
    if (!textareaRef.current) return;

    const textarea = textareaRef.current;
    const { start, end } = selection;
    const selectedText = value.substring(start, end);
    
    if (selectedText) {
      const newText = value.substring(0, start) + before + selectedText + after + value.substring(end);
      onChange(newText);
      
      // Set cursor position after formatting
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + before.length, end + before.length);
        setSelection({ start: start + before.length, end: end + before.length });
      }, 0);
    } else {
      // If no text selected, insert formatting markers at cursor
      const newText = value.substring(0, start) + before + after + value.substring(start);
      onChange(newText);
      
      // Set cursor position between formatting markers
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + before.length, start + before.length);
        setSelection({ start: start + before.length, end: start + before.length });
      }, 0);
    }
  };

  // Formatting functions
  const formatBold = () => applyFormatting('**', '**');
  const formatItalic = () => applyFormatting('*', '*');
  const formatUnderline = () => applyFormatting('__', '__');
  const formatStrikethrough = () => applyFormatting('~~', '~~');
  const insertLineBreak = () => {
    if (!textareaRef.current) return;
    const { start } = selection;
    const newText = value.substring(0, start) + '\n' + value.substring(start);
    onChange(newText);
    
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + 1, start + 1);
      setSelection({ start: start + 1, end: start + 1 });
    }, 0);
  };

  return (
    <div className={`rich-text-editor ${className}`}>
      {/* Toolbar */}
      <div className="flex items-center gap-1 p-2 bg-gray-50 border border-gray-300 rounded-t-lg border-b-0">
        <button
          type="button"
          onClick={formatBold}
          className="p-2 hover:bg-gray-200 rounded transition-colors"
          title="Bold (Ctrl+B)"
        >
          <Bold size={16} />
        </button>
        <button
          type="button"
          onClick={formatItalic}
          className="p-2 hover:bg-gray-200 rounded transition-colors"
          title="Italic (Ctrl+I)"
        >
          <Italic size={16} />
        </button>
        <button
          type="button"
          onClick={formatUnderline}
          className="p-2 hover:bg-gray-200 rounded transition-colors"
          title="Underline (Ctrl+U)"
        >
          <Underline size={16} />
        </button>
        <button
          type="button"
          onClick={formatStrikethrough}
          className="p-2 hover:bg-gray-200 rounded transition-colors"
          title="Strikethrough"
        >
          <span className="text-sm font-bold line-through">S</span>
        </button>
        <div className="w-px h-6 bg-gray-300 mx-2"></div>
        <button
          type="button"
          onClick={insertLineBreak}
          className="p-2 hover:bg-gray-200 rounded transition-colors"
          title="Line Break"
        >
          <span className="text-sm">↵</span>
        </button>
      </div>

      {/* Textarea */}
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onSelect={handleSelectionChange}
        onFocus={handleSelectionChange}
        placeholder={placeholder}
        rows={rows}
        className="w-full border border-gray-300 rounded-b-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
      />

      {/* Formatting Help */}
      <div className="mt-2 text-xs text-gray-500">
        <p>Formatting: <strong>**bold**</strong> <em>*italic*</em> <u>__underline__</u> <del>~~strikethrough~~</del></p>
      </div>
    </div>
  );
};

export default RichTextEditor;
