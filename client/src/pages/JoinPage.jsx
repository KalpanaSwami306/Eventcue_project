import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';

export default function JoinPage() {
  const { room } = useParams();
  const navigate = useNavigate();
  return (
    <div className="join-page">
      <header className="header"><div className="brand">EventCue</div></header>
      <main className="join-main">
        <h2>Join Cue</h2>
        <p>Enter your display name to join</p>
        <input placeholder="Your name" id="displayName" />
        <button onClick={() => {
          const name = document.getElementById('displayName').value || 'Guest';
          navigate(`/audience/${room}`, { state: { displayName: name }});
        }}>Join</button>
      </main>
    </div>
  );
}