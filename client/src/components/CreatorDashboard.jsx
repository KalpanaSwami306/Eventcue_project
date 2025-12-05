import React, { useState } from 'react';
import LiveChart from './LiveChart';

function defaultSlide() {
  return { question: 'Your question here', options: ['Option 1','Option 2','Option 3'], type: 'single' };
}

export default function CreatorDashboard({ onStart }) {
  const [title, setTitle] = useState('My Event Cue');
  const [slides, setSlides] = useState([defaultSlide()]);
  const [selectedSlide, setSelectedSlide] = useState(0);

  function addSlide() {
    setSlides(prev => [...prev, defaultSlide()]);
    setSelectedSlide(slides.length);
  }
  function removeSlide(idx) {
    const s = slides.slice();
    s.splice(idx,1);
    setSlides(s);
    setSelectedSlide(Math.max(0, selectedSlide-1));
  }
  function updateSlide(idx, patch) {
    const copy = slides.slice();
    copy[idx] = { ...copy[idx], ...patch };
    setSlides(copy);
  }

  function addOption(idx) {
    const slide = slides[idx];
    updateSlide(idx, { options: [...slide.options, `Option ${slide.options.length+1}`] });
  }
  function removeOption(idx, optIdx) {
    const slide = slides[idx];
    const opts = slide.options.slice();
    opts.splice(optIdx,1);
    updateSlide(idx, { options: opts });
  }

  function startSession() {                                      
    const pollData = { title, slides };
    onStart(pollData);
  }

  const slide = slides[selectedSlide];

  return (
    <div className="creator-wrap">
      <aside className="slides-aside">
        <button onClick={addSlide} className="small">+ Add Slide</button>
        {slides.map((s, i) => (
          <div key={i} className={`thumb ${i===selectedSlide?'active':''}`} onClick={() => setSelectedSlide(i)}>
            <div className="q">{s.question.slice(0,25)}</div>
            <button className="tiny" onClick={(e)=>{ e.stopPropagation(); removeSlide(i); }}>✕</button>
          </div>
        ))}
      </aside>

      <section className="slide-editor">
        <input value={title} onChange={(e)=>setTitle(e.target.value)} className="title-input" />
        <textarea value={slide.question} onChange={(e)=>updateSlide(selectedSlide, { question: e.target.value })} className="question-area" />
        <div className="options-row">
          {slide.options.map((opt, idx) => (
            <div key={idx} className="option-item">
              <input value={opt} onChange={(e)=>{ const opts = slide.options.slice(); opts[idx]=e.target.value; updateSlide(selectedSlide, { options: opts }); }} />
              <button onClick={()=>removeOption(selectedSlide, idx)}>✕</button>
            </div>
          ))}
        </div>
      </section>

      <aside className="controls">
        <div>
          <label><input type="radio" name="type" checked={slide.type==='single'} onChange={()=>updateSlide(selectedSlide, { type:'single' })}/> Single select</label>
          <label><input type="radio" name="type" checked={slide.type==='multi'} onChange={()=>updateSlide(selectedSlide, { type:'multi' })}/> Multiple select</label>
        </div>
        <button className="add-option" onClick={()=>addOption(selectedSlide)}>+ Add option</button>

        <div className="preview">
          <h4>Preview</h4>
          <div className="preview-card">
            <h3>{slide.question}</h3>
            <div className="preview-options">
              {slide.options.map((o, i) => <div key={i} className="preview-opt">{o}</div>)}
            </div>
          </div>
        </div>

        <div style={{marginTop: 20}}>
          <button className="primary" onClick={startSession}>Start</button>
        </div>
      </aside>
    </div>
  );
}