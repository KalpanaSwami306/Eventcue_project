import React from 'react';
import { useNavigate } from 'react-router-dom';
// import './home.css';

export default function Home() {
  const navigate = useNavigate();
  return (
    <div className="page">
      <header className="header">
        <div className="brand">EventCue</div>
      </header>
      <main className="hero">
        <h1>Welcome to EventCue</h1>
        <p>A free tool for creating live polls for all events</p>
        <button className="primary" onClick={() => navigate('/creator')}>Create Cue</button>
      </main>
    </div>
  );
}