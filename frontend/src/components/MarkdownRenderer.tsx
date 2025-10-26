import React from 'react';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export function MarkdownRenderer({ content, className = '' }: MarkdownRendererProps) {
  // Simple markdown parser for basic formatting
  const parseMarkdown = (text: string): React.ReactNode[] => {
    const lines = text.split('\n');
    const elements: React.ReactNode[] = [];
    let currentListItems: string[] = [];
    let inCodeBlock = false;
    let codeBlockContent: string[] = [];

    const flushList = () => {
      if (currentListItems.length > 0) {
        elements.push(
          <ul key={`list-${elements.length}`} className="list-disc list-inside space-y-1 my-2 ml-4">
            {currentListItems.map((item, index) => (
              <li key={index} className="text-foreground">
                {parseInlineMarkdown(item)}
              </li>
            ))}
          </ul>
        );
        currentListItems = [];
      }
    };

    const flushCodeBlock = () => {
      if (codeBlockContent.length > 0) {
        elements.push(
          <pre key={`code-${elements.length}`} className="bg-accent border border-border rounded-lg p-4 my-3 overflow-x-auto">
            <code className="text-sm text-foreground font-mono">
              {codeBlockContent.join('\n')}
            </code>
          </pre>
        );
        codeBlockContent = [];
        inCodeBlock = false;
      }
    };

    lines.forEach((line, index) => {
      // Handle code blocks
      if (line.trim().startsWith('```')) {
        if (inCodeBlock) {
          flushCodeBlock();
        } else {
          flushList();
          inCodeBlock = true;
        }
        return;
      }

      if (inCodeBlock) {
        codeBlockContent.push(line);
        return;
      }

      // Handle headers
      if (line.startsWith('### ')) {
        flushList();
        elements.push(
          <h3 key={index} className="text-lg font-semibold text-foreground mt-4 mb-2">
            {parseInlineMarkdown(line.substring(4))}
          </h3>
        );
        return;
      }

      if (line.startsWith('## ')) {
        flushList();
        elements.push(
          <h2 key={index} className="text-xl font-bold text-foreground mt-4 mb-2">
            {parseInlineMarkdown(line.substring(3))}
          </h2>
        );
        return;
      }

      if (line.startsWith('# ')) {
        flushList();
        elements.push(
          <h1 key={index} className="text-2xl font-bold text-foreground mt-4 mb-2">
            {parseInlineMarkdown(line.substring(2))}
          </h1>
        );
        return;
      }

      // Handle list items
      if (line.trim().startsWith('- ') || line.trim().startsWith('• ')) {
        flushCodeBlock();
        currentListItems.push(line.trim().substring(2));
        return;
      }

      // Handle numbered lists
      if (/^\d+\.\s/.test(line.trim())) {
        flushList();
        flushCodeBlock();
        const match = line.match(/^(\d+)\.\s(.+)$/);
        if (match) {
          elements.push(
            <div key={index} className="flex items-start gap-2 my-1">
              <span className="text-primary font-semibold min-w-[2rem]">{match[1]}.</span>
              <span className="text-foreground">{parseInlineMarkdown(match[2])}</span>
            </div>
          );
        }
        return;
      }

      // Handle regular paragraphs
      flushList();
      flushCodeBlock();
      
      if (line.trim()) {
        elements.push(
          <p key={index} className="text-foreground leading-relaxed my-2">
            {parseInlineMarkdown(line)}
          </p>
        );
      } else {
        elements.push(<br key={index} />);
      }
    });

    // Flush any remaining content
    flushList();
    flushCodeBlock();

    return elements;
  };

  const parseInlineMarkdown = (text: string): React.ReactNode => {
    const parts: React.ReactNode[] = [];
    let currentIndex = 0;

    // Handle bold text (**text** or __text__)
    const boldRegex = /(\*\*|__)(.*?)\1/g;
    let lastIndex = 0;
    let match;

    while ((match = boldRegex.exec(text)) !== null) {
      // Add text before the match
      if (match.index > lastIndex) {
        parts.push(text.slice(lastIndex, match.index));
      }
      
      // Add bold text
      parts.push(
        <strong key={`bold-${currentIndex}`} className="font-semibold text-foreground">
          {match[2]}
        </strong>
      );
      
      lastIndex = match.index + match[0].length;
      currentIndex++;
    }

    // Add remaining text
    if (lastIndex < text.length) {
      parts.push(text.slice(lastIndex));
    }

    // Handle italic text (*text* or _text_)
    const italicRegex = /(\*|_)(.*?)\1/g;
    const processedParts: React.ReactNode[] = [];

    parts.forEach((part, index) => {
      if (typeof part === 'string') {
        let partLastIndex = 0;
        let italicMatch;

        while ((italicMatch = italicRegex.exec(part)) !== null) {
          // Add text before the match
          if (italicMatch.index > partLastIndex) {
            processedParts.push(part.slice(partLastIndex, italicMatch.index));
          }
          
          // Add italic text
          processedParts.push(
            <em key={`italic-${index}-${currentIndex}`} className="italic text-foreground">
              {italicMatch[2]}
            </em>
          );
          
          partLastIndex = italicMatch.index + italicMatch[0].length;
          currentIndex++;
        }

        // Add remaining text
        if (partLastIndex < part.length) {
          processedParts.push(part.slice(partLastIndex));
        }
      } else {
        processedParts.push(part);
      }
    });

    // Handle inline code (`code`)
    const codeRegex = /`([^`]+)`/g;
    const finalParts: React.ReactNode[] = [];

    processedParts.forEach((part, index) => {
      if (typeof part === 'string') {
        let codeLastIndex = 0;
        let codeMatch;

        while ((codeMatch = codeRegex.exec(part)) !== null) {
          // Add text before the match
          if (codeMatch.index > codeLastIndex) {
            finalParts.push(part.slice(codeLastIndex, codeMatch.index));
          }
          
          // Add inline code
          finalParts.push(
            <code key={`code-${index}-${currentIndex}`} className="bg-accent border border-border rounded px-1 py-0.5 text-sm font-mono text-foreground">
              {codeMatch[1]}
            </code>
          );
          
          codeLastIndex = codeMatch.index + codeMatch[0].length;
          currentIndex++;
        }

        // Add remaining text
        if (codeLastIndex < part.length) {
          finalParts.push(part.slice(codeLastIndex));
        }
      } else {
        finalParts.push(part);
      }
    });

    return finalParts.length > 0 ? finalParts : text;
  };

  return (
    <div className={`markdown-content ${className}`}>
      {parseMarkdown(content)}
    </div>
  );
}

