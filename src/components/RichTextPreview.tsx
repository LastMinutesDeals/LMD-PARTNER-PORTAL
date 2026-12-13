'use client';

import React from 'react';

interface RichTextPreviewProps {
  content: string;
  className?: string;
}

const RichTextPreview: React.FC<RichTextPreviewProps> = ({ content, className = '' }) => {
  if (!content) return null;

  // Function to parse and format the text (same as frontend)
  const formatText = (text: string) => {
    if (!text) return '';

    // Split by newlines first
    const lines = text.split('\n');
    
    return lines.map((line, lineIndex) => {
      if (!line.trim()) {
        // Empty line - render as paragraph break
        return <div key={`line-${lineIndex}`} className="h-4"></div>;
      }

      // Process inline formatting
      let formattedLine = line;
      
      // Handle bold text (**text**)
      formattedLine = formattedLine.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold">$1</strong>');
      
      // Handle italic text (*text*)
      formattedLine = formattedLine.replace(/\*(.*?)\*/g, '<em class="italic">$1</em>');
      
      // Handle underlined text (__text__)
      formattedLine = formattedLine.replace(/__(.*?)__/g, '<u class="underline">$1</u>');
      
      // Handle strikethrough text (~~text~~)
      formattedLine = formattedLine.replace(/~~(.*?)~~/g, '<del class="line-through opacity-70">$1</del>');
      
      // Handle links [text](url)
      formattedLine = formattedLine.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-blue-600 hover:text-blue-800 underline transition-colors">$1</a>');

      return (
        <div 
          key={`line-${lineIndex}`} 
          className="mb-2 last:mb-0"
          dangerouslySetInnerHTML={{ __html: formattedLine }} 
        />
      );
    });
  };

  return (
    <div className={`rich-text-preview bg-gray-50 border border-gray-200 rounded-lg p-4 ${className}`}>
      <div className="text-sm font-medium text-gray-700 mb-2">Preview:</div>
      <div className="text-gray-800 leading-relaxed">
        {formatText(content)}
      </div>
    </div>
  );
};

export default RichTextPreview;
