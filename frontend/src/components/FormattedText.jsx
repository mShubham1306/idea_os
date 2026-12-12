import React from 'react';

function renderInline(text) {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
      return <strong key={i} style={{ color: '#f8fafc', fontWeight: 700 }}>{tok.slice(2, -2)}</strong>;
    }
    if (tok.startsWith('`') && tok.endsWith('`') && tok.length > 2) {
      return (
        <code
          key={i}
          style={{
            background: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid rgba(56, 189, 248, 0.25)',
            padding: '0.1rem 0.35rem',
            borderRadius: '4px',
            fontSize: '0.84em',
            color: '#38bdf8',
          }}
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{tok}</React.Fragment>;
  });
}

export default function FormattedText({ text }) {
  if (!text) return null;
  const lines = String(text).split('\n');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={idx} style={{ height: '0.35rem' }} />;
        }

        if (trimmed.startsWith('### ') || trimmed.startsWith('## ')) {
          const clean = trimmed.replace(/^#{2,3}\s+/, '');
          return (
            <div key={idx} style={{ fontWeight: 700, color: '#38bdf8', marginTop: '0.3rem', fontSize: '0.96rem' }}>
              {renderInline(clean)}
            </div>
          );
        }

        if (trimmed.startsWith('• ') || trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          const clean = trimmed.replace(/^[•\-*]\s+/, '');
          return (
            <div key={idx} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', paddingLeft: '0.25rem' }}>
              <span style={{ color: '#22d3ee', fontWeight: 700 }}>•</span>
              <span>{renderInline(clean)}</span>
            </div>
          );
        }

        return <div key={idx}>{renderInline(line)}</div>;
      })}
    </div>
  );
}
