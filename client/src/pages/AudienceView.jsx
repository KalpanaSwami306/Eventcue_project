import React, { useEffect, useState } from 'react';
import { socket } from '../utils/socket';
import { useParams, useLocation } from 'react-router-dom';
import LiveChart from '../components/LiveChart';

export default function AudienceView() {
  const { room } = useParams();
  const location = useLocation();
  const displayName = location.state?.displayName || 'Guest';
  const [poll, setPoll] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [votes, setVotes] = useState([]);
  const [voted, setVoted] = useState(false);

  useEffect(() => {
    socket.emit('join_room', { room, displayName }, (res) => {
      if (!res.ok) return alert('No such session');
      setPoll(res.poll);
      setCurrentIndex(res.currentIndex);
      setVotes(res.votes || []);
    });

    socket.on('update_votes', ({ slideIdx, votes }) => {
      if (slideIdx === currentIndex) setVotes(votes);
    });

    socket.on('slide_changed', ({ currentIndex, votes }) => {
      setCurrentIndex(currentIndex);
      setVotes(votes || []);
      setVoted(false); // reset voted state when slide changes
    });

    return () => {
      socket.off('update_votes');
      socket.off('slide_changed');
    };
  }, [room]);

  if (!poll) return <div>Loading...</div>;
  const slide = poll.slides[currentIndex];

  function submitVote(optionIdx) {
    if (voted) return;
    const payload = {
      room,
      slideIdx: currentIndex,
      optionIdxs: slide.type === 'single' ? [optionIdx] : [optionIdx]
    };
    socket.emit('vote', payload, (res) => {
      if (res.ok) setVoted(true);
      else if (res.reason === 'already_voted') setVoted(true);
      else alert('Vote failed: ' + (res.reason || 'error'));
    });
  }

  function toggleMulti(idx) {
    // For multi-choice simple toggle implementation: collects choices locally then submits as set
    // For simplicity: submit on each toggle and mark voted
    if (voted) return;
    submitVote(idx);
  }

  return (
    <div>
      <header className="header"><div className="brand">EventCue</div></header>
      <main className="audience">
        <h3>{slide.question}</h3>
        <div className="audience-options">
          {slide.options.map((o, i) => (
            <button key={i} className={`aud-btn ${voted ? 'disabled':''}`} onClick={() => {
              if (slide.type === 'single') submitVote(i); else toggleMulti(i);
            }}>
              {o}
            </button>
          ))}
        </div>

        <LiveChart labels={slide.options} data={votes} />
        <div className="status">{voted ? 'Vote recorded. Thank you!' : 'Select an option'}</div>
      </main>
    </div>
  );
}