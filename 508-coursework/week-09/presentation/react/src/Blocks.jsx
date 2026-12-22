import React from 'react';

/* 把 **粗体** 与 `代码` 渲染出来，其余原样 */
function fmt(text) {
  if (!text) return null;
  const parts = String(text).split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**')) return <b key={i}>{p.slice(2, -2)}</b>;
    if (p.startsWith('`') && p.endsWith('`')) return <code key={i}>{p.slice(1, -1)}</code>;
    return <React.Fragment key={i}>{p}</React.Fragment>;
  });
}

function Block({ b }) {
  switch (b.type) {
    case 'p':
      return <p>{fmt(b.text)}</p>;
    case 'note':
      return <p className="note">{fmt(b.text)}</p>;
    case 'strip':
      return <div className="strip">{b.items.map((t, i) => <span key={i}>{fmt(t)}</span>)}</div>;
    case 'cols':
      return (
        <div className={'cols c' + Math.min(b.cols.length, 3)}>
          {b.cols.map((c, i) => (
            <div className="card" key={i}>
              <h3>{fmt(c.title)}</h3>
              <ul>{(c.items || []).map((t, j) => <li key={j}>{fmt(t)}</li>)}</ul>
            </div>
          ))}
        </div>
      );
    case 'q':
      return (
        <div className="q">
          <span className="qn">Q{b.n}</span>
          <b>{fmt(b.label)}</b>
          <p>{fmt(b.text)}</p>
        </div>
      );
    case 'quote':
      return (
        <blockquote>
          {fmt(b.text)}
          {b.src ? <em>{fmt(b.src)}</em> : null}
        </blockquote>
      );
    case 'table':
      return (
        <table>
          <thead><tr>{b.head.map((h, i) => <th key={i}>{fmt(h)}</th>)}</tr></thead>
          <tbody>
            {b.rows.map((r, i) => (
              <tr key={i}>{r.map((c, j) => <td key={j}>{fmt(c)}</td>)}</tr>
            ))}
          </tbody>
        </table>
      );
    case 'img':
      return (
        <div className="shot"><img src={b.src} alt={b.alt || ''} /></div>
      );
    default:
      return null;
  }
}

export default function Blocks({ blocks }) {
  return <>{blocks.map((b, i) => <Block b={b} key={i} />)}</>;
}
