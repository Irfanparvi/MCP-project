import type { ReactNode } from 'react';

interface ChatMessageBodyProps {
  content: string;
  isUser: boolean;
}

function renderInlineFormatting(text: string, isUser: boolean): ReactNode[] {
  // Supports **bold** and `inline code` safely without dangerouslySetInnerHTML
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong
          key={idx}
          className={isUser ? 'font-semibold text-white' : 'font-semibold text-slate-900'}
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className={`rounded px-1.5 py-0.5 font-mono text-[12px] ${
            isUser
              ? 'bg-teal-800/80 text-teal-50'
              : 'bg-slate-100 text-teal-900'
          }`}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

export function ChatMessageBody({ content, isUser }: ChatMessageBodyProps) {
  const paragraphs = content.split(/\n{2,}/);

  return (
    <div className="space-y-2.5 text-sm leading-relaxed break-words">
      {paragraphs.map((block, blockIndex) => {
        const lines = block.split('\n');
        const isBulletList =
          lines.length > 0 && lines.every((l) => /^[-*•]\s+/.test(l.trim()));

        if (isBulletList) {
          return (
            <ul key={blockIndex} className="list-disc space-y-1 pl-5">
              {lines.map((line, lineIdx) => (
                <li key={lineIdx}>
                  {renderInlineFormatting(
                    line.trim().replace(/^[-*•]\s+/, ''),
                    isUser
                  )}
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={blockIndex}>
            {lines.map((line, lineIdx) => (
              <span key={lineIdx}>
                {renderInlineFormatting(line, isUser)}
                {lineIdx < lines.length - 1 && <br />}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
