import React from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
  className?: string;
}

export const MathText: React.FC<MathTextProps> = ({ text, className }) => {
  // Split on $$...$$ first, then $...$
  const tokens: { type: 'text' | 'display' | 'inline'; value: string }[] = [];
  const regex = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }
    if (match[1] !== undefined) {
      tokens.push({ type: 'display', value: match[1] });
    } else if (match[2] !== undefined) {
      tokens.push({ type: 'inline', value: match[2] });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return (
    <span className={className}>
      {tokens.map((tok, i) => {
        if (tok.type === 'text') {
          const boldParts = tok.value.split(/\*\*([^*]+)\*\*/g);
          return (
            <React.Fragment key={i}>
              {boldParts.map((seg, j) => (j % 2 === 1 ? <strong key={j}>{seg}</strong> : seg))}
            </React.Fragment>
          );
        }
        try {
          const html = katex.renderToString(tok.value, {
            displayMode: tok.type === 'display',
            throwOnError: false,
            strict: false,
          });
          return (
            <span
              key={i}
              className={tok.type === 'display' ? 'block my-2 overflow-x-auto' : 'inline-block align-baseline'}
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        } catch {
          return <code key={i}>{tok.value}</code>;
        }
      })}
    </span>
  );
};
