import React from 'react';

export function parseMarkdown(text: string): React.ReactNode[] {
  if (!text) return [];
  
  const lines = text.split('\n');
  let inCodeBlock = false;
  let codeBlockContent: string[] = [];
  const elements: React.ReactNode[] = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Code block toggle
    if (line.trim().startsWith('```')) {
      if (inCodeBlock) {
        inCodeBlock = false;
        const code = codeBlockContent.join('\n');
        codeBlockContent = [];
        elements.push(
          <pre key={`code-${i}`} style={{ background: 'var(--bg-tertiary)', padding: '1rem', borderRadius: 'var(--radius-sm)', overflowX: 'auto', margin: '1rem 0' }}>
            <code style={{ fontFamily: 'monospace', fontSize: '0.9em', color: 'var(--text-primary)' }}>{code}</code>
          </pre>
        );
      } else {
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlockContent.push(line);
      continue;
    }

    // Headers
    if (line.startsWith('# ')) {
      elements.push(<h1 key={`h1-${i}`} style={{ fontSize: '2rem', fontWeight: 800, margin: '1.5rem 0 1rem 0', color: 'var(--text-primary)' }}>{parseInline(line.slice(2))}</h1>);
      continue;
    }
    if (line.startsWith('## ')) {
      elements.push(<h2 key={`h2-${i}`} style={{ fontSize: '1.5rem', fontWeight: 700, margin: '1.25rem 0 0.75rem 0', color: 'var(--text-primary)' }}>{parseInline(line.slice(3))}</h2>);
      continue;
    }
    if (line.startsWith('### ')) {
      elements.push(<h3 key={`h3-${i}`} style={{ fontSize: '1.25rem', fontWeight: 700, margin: '1.25rem 0 0.5rem 0', color: 'var(--text-primary)' }}>{parseInline(line.slice(4))}</h3>);
      continue;
    }

    // Blockquote
    if (line.startsWith('> ')) {
      elements.push(
        <blockquote key={`bq-${i}`} style={{ borderLeft: '4px solid var(--primary)', paddingLeft: '1rem', color: 'var(--text-secondary)', fontStyle: 'italic', margin: '1rem 0' }}>
          {parseInline(line.slice(2))}
        </blockquote>
      );
      continue;
    }

    // Unordered List
    if (line.startsWith('- ') || line.startsWith('* ')) {
      elements.push(
        <ul key={`ul-${i}`} style={{ marginLeft: '1.5rem', marginBottom: '0.5rem', listStyleType: 'disc' }}>
          <li style={{ marginBottom: '0.25rem', color: 'var(--text-secondary)' }}>{parseInline(line.slice(2))}</li>
        </ul>
      );
      continue;
    }

    // Ordered List
    const numMatch = line.match(/^(\d+)\.\s(.*)/);
    if (numMatch) {
      elements.push(
        <ol key={`ol-${i}`} style={{ marginLeft: '1.5rem', marginBottom: '0.5rem' }}>
          <li style={{ marginBottom: '0.25rem', color: 'var(--text-secondary)' }}>{parseInline(numMatch[2])}</li>
        </ol>
      );
      continue;
    }

    // Empty line
    if (line.trim() === '') {
      elements.push(<div key={`empty-${i}`} style={{ height: '0.75rem' }} />);
      continue;
    }

    // Standard paragraph
    elements.push(<p key={`p-${i}`} style={{ marginBottom: '0.75rem', lineHeight: '1.65', color: 'var(--text-secondary)' }}>{parseInline(line)}</p>);
  }

  return elements;
}

function parseInline(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  let remaining = text;
  let keyCounter = 0;

  while (remaining.length > 0) {
    const boldIndex = remaining.indexOf('**');
    const codeIndex = remaining.indexOf('`');
    const italicIndex = remaining.indexOf('*');

    // Find the closest token
    const indices = [
      { type: 'bold', index: boldIndex },
      { type: 'code', index: codeIndex },
      { type: 'italic', index: italicIndex }
    ].filter(x => x.index !== -1).sort((a, b) => a.index - b.index);

    if (indices.length === 0) {
      parts.push(remaining);
      break;
    }

    const nextToken = indices[0];
    
    // Add text before token
    if (nextToken.index > 0) {
      parts.push(remaining.substring(0, nextToken.index));
    }

    remaining = remaining.substring(nextToken.index);
    const key = `inline-${keyCounter++}`;

    if (nextToken.type === 'bold') {
      const closeIndex = remaining.indexOf('**', 2);
      if (closeIndex !== -1) {
        parts.push(<strong key={key} style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{remaining.substring(2, closeIndex)}</strong>);
        remaining = remaining.substring(closeIndex + 2);
      } else {
        parts.push('**');
        remaining = remaining.substring(2);
      }
    } else if (nextToken.type === 'code') {
      const closeIndex = remaining.indexOf('`', 1);
      if (closeIndex !== -1) {
        parts.push(<code key={key} style={{ background: 'var(--bg-tertiary)', padding: '0.2rem 0.4rem', borderRadius: '4px', fontFamily: 'monospace', fontSize: '0.9em', color: 'var(--primary)' }}>{remaining.substring(1, closeIndex)}</code>);
        remaining = remaining.substring(closeIndex + 1);
      } else {
        parts.push('`');
        remaining = remaining.substring(1);
      }
    } else if (nextToken.type === 'italic') {
      const closeIndex = remaining.indexOf('*', 1);
      if (closeIndex !== -1) {
        parts.push(<em key={key} style={{ fontStyle: 'italic' }}>{remaining.substring(1, closeIndex)}</em>);
        remaining = remaining.substring(closeIndex + 1);
      } else {
        parts.push('*');
        remaining = remaining.substring(1);
      }
    }
  }

  return parts;
}
