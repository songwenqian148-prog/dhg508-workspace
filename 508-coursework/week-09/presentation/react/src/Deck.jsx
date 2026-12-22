import React, { useEffect, useState } from 'react';
import deck from './slides.json';
import Blocks from './Blocks.jsx';

const slides = deck.slides;

export default function Deck() {
  const [i, setI] = useState(0);
  const [notesOn, setNotesOn] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      const k = e.key;
      if (k === 'ArrowRight' || k === 'PageDown' || k === ' ') {
        e.preventDefault(); setI((n) => Math.min(slides.length - 1, n + 1));
      } else if (k === 'ArrowLeft' || k === 'PageUp') {
        e.preventDefault(); setI((n) => Math.max(0, n - 1));
      } else if (k.toLowerCase() === 'n') {
        setNotesOn((v) => !v);
      } else if (k.toLowerCase() === 'f') {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen();
      } else if (k === 'Home') setI(0);
      else if (k === 'End') setI(slides.length - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const s = slides[i];

  return (
    <div className={'deck' + (notesOn ? ' notes-on' : '')} onClick={() => setI((n) => Math.min(slides.length - 1, n + 1))}>
      <section className="slide">
        <div className="kicker">{s.kicker}</div>
        <h1>{s.title}</h1>
        {s.sub && <p className="sub">{s.sub}</p>}
        <div className="body"><Blocks blocks={s.blocks} /></div>
        {s.notes && <div className="notes">{s.notes}</div>}
      </section>
      <div className="bar" style={{ width: ((i + 1) / slides.length) * 100 + '%' }} />
      <div className="pager">{i + 1} / {slides.length}</div>
      <div className="hint">← → 翻页 · N 备注 · F 全屏</div>
    </div>
  );
}
