import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { socket } from '../utils/socket';
import CreatorDashboard from '../components/CreatorDashboard';

export default function CreatorPage() {
  const navigate = useNavigate();

  const handleStart = async (pollData) => {
    // emit to server to create poll + session
    socket.emit('create_poll', pollData, (res) => {
      if (res && res.ok) {
        // navigate to presenter view for created room
        navigate(`/presenter/${res.session.room}`, { state: { poll: res.poll }});
      } else {
        alert('Could not create poll');
      }
    });
  };

  return (
    <div>
      <header className="header"><div className="brand">EventCue</div></header>
      <CreatorDashboard onStart={handleStart} />
    </div>
  );
}