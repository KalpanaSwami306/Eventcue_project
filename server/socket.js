// const { createSession, joinSession, leaveSession, submitVote, nextSlide, getSession, getPoll } = require('./controllers/pollController'); // getPoll not defined earlier? use getPoll import
// Fix the import below to include getPoll from pollController

const pollCtrl = require('./controllers/pollController');

function setupSocket(io) {
  io.on('connection', (socket) => {
    console.log('socket connected', socket.id);

    socket.on('create_poll', (data, cb) => {
      // data: { title, slides, presenterName }
      // For simplicity, create poll then session immediately
      const poll = pollCtrl.createPoll(data);
      const session = pollCtrl.createSession(poll.id);
      socket.join(session.room);
      // return creator urls — one for creator, one for audience
      const creatorUrl = `/creator/${session.room}`;
      const audienceUrl = `/join/${session.room}`;
      cb && cb({ ok: true, poll, session, creatorUrl, audienceUrl });
      // broadcast initial state to room
      io.to(session.room).emit('session_started', { poll, currentIndex: session.currentIndex });
    });

    socket.on('join_room', (data, cb) => {
      // data: { room, displayName }
      const join = pollCtrl.joinSession(data.room, socket.id, data.displayName);
      if (!join) return cb && cb({ ok: false, reason: 'no_session' });
      socket.join(data.room);
      // send initial state to joining socket
      cb && cb({ ok: true, poll: join.poll, currentIndex: join.currentIndex, votes: join.votes, room: data.room });
      // notify presenter about a new participant count
      const s = pollCtrl.getSession(data.room);
      io.to(data.room).emit('participant_update', { count: Object.keys(s.participants).length });
    });

    socket.on('vote', (data, cb) => {
      // data: { room, slideIdx, optionIdxs }
      const res = pollCtrl.submitVote(data.room, data.slideIdx, data.optionIdxs, socket.id);
      if (!res.ok) return cb && cb({ ok: false, reason: res.reason });
      // broadcast updated votes for this slide to room
      io.to(data.room).emit('update_votes', { slideIdx: data.slideIdx, votes: res.votes });
      cb && cb({ ok: true });
    });

    socket.on('next_slide', (data, cb) => {
      // data: { room }
      const res = pollCtrl.nextSlide(data.room);
      if (!res) return cb && cb({ ok: false, reason: 'no_more_slides' });
      io.to(data.room).emit('slide_changed', { currentIndex: res.currentIndex, votes: res.votes });
      cb && cb({ ok: true, currentIndex: res.currentIndex });
    });

    socket.on('disconnecting', () => {
      // remove from all rooms
      const rooms = Array.from(socket.rooms).filter(r => r !== socket.id);
      rooms.forEach(room => {
        pollCtrl.leaveSession(room, socket.id);
        const s = pollCtrl.getSession(room);
        if (s) io.to(room).emit('participant_update', { count: Object.keys(s.participants).length });
      });
      console.log('socket disconnecting', socket.id);
    });
  });
}

module.exports = { setupSocket };