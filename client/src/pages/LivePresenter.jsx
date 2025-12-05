import React, { useEffect, useState } from 'react';
import { socket } from '../utils/socket';
import { useParams, useLocation } from 'react-router-dom';
import LiveChart from '../components/LiveChart';

export default function LivePresenter() {
  const { room } = useParams();
  const location = useLocation();
  const [poll, setPoll] = useState(location.state?.poll || null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [votes, setVotes] = useState([]);

  useEffect(() => {
    if (!room) return;
    // join as presenter (no displayName needed)
    socket.emit('join_room', { room, displayName: 'presenter' }, (res) => {
      if (res.ok) {
        setPoll(res.poll);
        setCurrentIndex(res.currentIndex);
        setVotes(res.votes || []);
      } else {
        alert('Session not found');
      }
    });

    socket.on('update_votes', ({ slideIdx, votes }) => {
      if (slideIdx === currentIndex) setVotes(votes);
    });

    socket.on('slide_changed', ({ currentIndex, votes }) => {
      setCurrentIndex(currentIndex);
      setVotes(votes || []);
    });

    return () => {
      socket.off('update_votes');
      socket.off('slide_changed');
    };
  }, [room]);

  function next() {
    socket.emit('next_slide', { room }, (res) => {
      if (!res.ok) alert(res.reason || 'Cannot next');
    });
  }

  if (!poll) return <div>Loading...</div>;
  const slide = poll.slides[currentIndex];

  return (
    <div>
      <header className="header"><div className="brand">EventCue</div></header>
      <main className="presenter">
        <div className="presenter-main">
          <h2>{slide.question}</h2>
          <LiveChart labels={slide.options} data={votes} />
        </div>
        <div className="presenter-controls">
          <div>Slide {currentIndex+1} of {poll.slides.length}</div>
          {currentIndex+1 < poll.slides.length && <button className="primary" onClick={next}>Next</button>}
          <div style={{marginTop:10}}>Share URL for audience: <code>{window.location.origin}/join/{room}</code></div>
        </div>
      </main>
    </div>
  );
}