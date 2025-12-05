const { generateCode } = require('../utils/generateCode');

const polls = {};      
const sessions = {};   

function createPoll({ title, slides, presenterName }) {
  const id = generateCode();
  const poll = {
    id,
    title: title || 'Untitled Cue',
    presenterName: presenterName || 'Presenter',
    slides: slides || [], 
    createdAt: Date.now()
  };
  polls[id] = poll;
  return poll;
}

function getPoll(id) {
  return polls[id] || null;
}

function createSession(pollId) {
  const poll = getPoll(pollId);
  if (!poll) return null;
  const room = generateCode();
  sessions[room] = {
    room,
    pollId,
    currentIndex: 0,
    started: true,
    votes: {}, 
    participants: {} // socketId -> { displayName, joinAt }
  };
  
  poll.slides.forEach((slide, idx) => {
    sessions[room].votes[idx] = slide.options.map(() => 0);
  });
  return sessions[room];
}

function joinSession(room, socketId, displayName) {
  const s = sessions[room];
  if (!s) return null;
  s.participants[socketId] = { displayName, joinAt: Date.now() };
  return {
    room,
    poll: polls[s.pollId],
    currentIndex: s.currentIndex,
    votes: s.votes[s.currentIndex]
  };
}

function leaveSession(room, socketId) {
  const s = sessions[room];
  if (!s) return;
  delete s.participants[socketId];
}

function submitVote(room, slideIdx, optionIdxs, socketId) {
  // optionIdxs: array of option indexes (for single, array length 1)
  const s = sessions[room];
  if (!s) return { ok: false, reason: 'no_session' };
  const poll = polls[s.pollId];
  const slide = poll.slides[slideIdx];
  if (!slide) return { ok: false, reason: 'invalid_slide' };

  s.participants[socketId] = s.participants[socketId] || { anonymous: true, joinAt: Date.now() };
  // Track per participant per slide votes in participants map to avoid multiple voting
  s.participants[socketId].votes = s.participants[socketId].votes || {};
  if (s.participants[socketId].votes[slideIdx]) {
    return { ok: false, reason: 'already_voted' };
  }

  const indexes = Array.isArray(optionIdxs) ? optionIdxs : [optionIdxs];
  // Respect slide type: if single, only first choice counts
  if (slide.type === 'single') {
    const idx = indexes[0];
    if (typeof idx !== 'number' || idx < 0 || idx >= slide.options.length) {
      return { ok: false, reason: 'invalid_option' };
    }
    s.votes[slideIdx][idx] = (s.votes[slideIdx][idx] || 0) + 1;
    s.participants[socketId].votes[slideIdx] = [idx];
  } else {
    const valid = indexes.filter(i => typeof i === 'number' && i >= 0 && i < slide.options.length);
    if (valid.length === 0) return { ok: false, reason: 'invalid_option' };
    valid.forEach(i => s.votes[slideIdx][i] = (s.votes[slideIdx][i] || 0) + 1);
    s.participants[socketId].votes[slideIdx] = valid;
  }

  return { ok: true, votes: s.votes[slideIdx] };
}

function nextSlide(room) {
  const s = sessions[room];
  if (!s) return null;
  const poll = polls[s.pollId];
  if (s.currentIndex + 1 >= poll.slides.length) return null;
  s.currentIndex += 1;
  return { currentIndex: s.currentIndex, votes: s.votes[s.currentIndex] };
}

function getSession(room) {
  return sessions[room] || null;
}

module.exports = {
  createPoll, getPoll, createSession, joinSession,
  leaveSession, submitVote, nextSlide, getSession
};