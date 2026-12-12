const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
const page = fs.readFileSync(path.join(__dirname, 'public', 'index.html'));

const server = http.createServer((req, res) => {
  if (req.url === '/healthz') { res.writeHead(200); return res.end('ok'); }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
  res.end(page);
});

const wss = new WebSocketServer({ server, maxPayload: 1024 });
const rooms = new Map(); // code -> { round, winnerId, winnerName, clients:Set }

const cleanCode = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
const cleanName = s => String(s || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 20) || 'Jugador';

function broadcast(room) {
  const msg = JSON.stringify({
    type: 'state',
    round: room.round,
    winnerId: room.winnerId,
    winnerName: room.winnerName,
    players: room.clients.size
  });
  for (const c of room.clients) if (c.readyState === 1) c.send(msg);
}

function leave(ws) {
  const room = ws.room;
  if (!room) return;
  room.clients.delete(ws);
  ws.room = null;
  if (room.clients.size === 0) rooms.delete(room.code);
  else broadcast(room);
}

wss.on('connection', ws => {
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });

  ws.on('message', raw => {
    let m;
    try { m = JSON.parse(raw); } catch { return; }

    if (m.type === 'join') {
      const code = cleanCode(m.room);
      if (!code) return;
      leave(ws);
      let room = rooms.get(code);
      if (!room) {
        room = { code, round: 0, winnerId: null, winnerName: '', clients: new Set() };
        rooms.set(code, room);
      }
      ws.room = room;
      ws.pid = String(m.id || '').slice(0, 40);
      ws.pname = cleanName(m.name);
      room.clients.add(ws);
      broadcast(room);
      return;
    }

    const room = ws.room;
    if (!room) return;

    if (m.type === 'press') {
      // Node procesa los mensajes de a uno: el primero en llegar gana.
      if (!room.winnerId) {
        room.winnerId = ws.pid;
        room.winnerName = ws.pname;
        broadcast(room);
      }
    } else if (m.type === 'reset') {
      room.round += 1;
      room.winnerId = null;
      room.winnerName = '';
      broadcast(room);
    }
  });

  ws.on('close', () => leave(ws));
  ws.on('error', () => leave(ws));
});

// Detecta conexiones muertas (celus que se apagan o pierden señal)
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) { ws.terminate(); continue; }
    ws.isAlive = false;
    ws.ping();
  }
}, 25000);

server.listen(PORT, () => console.log('Buzzer escuchando en puerto ' + PORT));
