import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import CreatorPage from './pages/CreatorPage';
import LivePresenter from './pages/LivePresenter';
import JoinPage from './pages/JoinPage';
import AudienceView from './pages/AudienceView';
import './styles.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/creator/:room?" element={<CreatorPage />} />
        <Route path="/presenter/:room" element={<LivePresenter />} />
        <Route path="/join/:room" element={<JoinPage />} />
        <Route path="/audience/:room" element={<AudienceView />} />
      </Routes>
    </BrowserRouter>
  );
}

createRoot(document.getElementById('root')).render(<App />);