const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const { setupSocket } = require('./socket');

const app = express();
app.use(express.json());
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: '*' }
});

setupSocket(io);

// Minimal REST endpoints for quick testing
const pollCtrl = require('./controllers/pollController');

app.post('/api/poll', (req, res) => {
  const poll = pollCtrl.createPoll(req.body);
  res.json({ ok: true, poll });
});

app.get('/api/poll/:id', (req, res) => {
  const poll = pollCtrl.getPoll(req.params.id);
  if (!poll) return res.status(404).json({ ok: false });
  res.json({ ok: true, poll });
});

app.get('/health', (req, res) => res.send('ok'));

const PORT = process.env.PORT || 5000;
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is in use. Try another port or stop the process using it.`);
    process.exit(1);
  } else {
    console.error('Server error', err);
    process.exit(1);
  }
});
server.listen(PORT, () => console.log(`EventCue server listening on ${PORT}`));