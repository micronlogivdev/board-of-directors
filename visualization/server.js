/* Copyright (c) 2026 MicronLogic LLC */
const express = require('express');
const path = require('path');
const fs = require('fs');
const http = require('http');
const { WebSocketServer } = require('ws');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

const SKILL_ROOT = path.resolve(__dirname, '..');
const DECISIONS_FILE = path.join(SKILL_ROOT, 'learning', 'decisions.jsonl');

app.use(express.static(__dirname));

app.get('/api/state', (req, res) => {
  const state = {
    members: {
      opus: { status: 'idle', lastAction: '', tasksToday: 0, costToday: 0 },
      codex: { status: 'idle', lastAction: '', tasksToday: 0, costToday: 0 },
      minimax: { status: 'idle', lastAction: '', tasksToday: 0, costToday: 0 },
      gemini: { status: 'idle', lastAction: '', tasksToday: 0, costToday: 0 },
      kimi: { status: 'idle', lastAction: '', tasksToday: 0, costToday: 0 },
      glm: { status: 'idle', lastAction: '', tasksToday: 0, costToday: 0 }
    },
    stats: { cost: 0, tasks: 0, debates: 0, errors: 0, budget: 5.00 }
  };
  try {
    if (fs.existsSync(DECISIONS_FILE)) {
      const lines = fs.readFileSync(DECISIONS_FILE, 'utf8').trim().split('\n').filter(Boolean);
      const today = new Date().toISOString().slice(0, 10);
      for (const line of lines) {
        try {
          const d = JSON.parse(line);
          if (d.timestamp && d.timestamp.startsWith(today)) {
            state.stats.tasks++;
            if (d.cost) state.stats.cost += d.cost;
            if (d.type === 'debate') state.stats.debates++;
            const member = (d.model || '').toLowerCase();
            if (state.members[member]) {
              state.members[member].tasksToday++;
              if (d.cost) state.members[member].costToday += d.cost;
              state.members[member].lastAction = d.task || d.action || '';
            }
          }
        } catch (e) { /* skip bad lines */ }
      }
    }
  } catch (e) { /* file missing is fine */ }
  state.stats.cost = Math.round(state.stats.cost * 100) / 100;
  res.json(state);
});

app.get('/api/log', (req, res) => {
  const entries = [];
  try {
    if (fs.existsSync(DECISIONS_FILE)) {
      const lines = fs.readFileSync(DECISIONS_FILE, 'utf8').trim().split('\n').filter(Boolean);
      for (const line of lines.slice(-50)) {
        try {
          const d = JSON.parse(line);
          entries.push({ timestamp: d.timestamp, member: d.model || 'system', action: d.task || d.action || 'activity' });
        } catch (e) {}
      }
    }
  } catch (e) {}
  res.json(entries);
});

wss.on('connection', (ws) => {
  console.log('[Board Viz] WebSocket client connected');
  ws.send(JSON.stringify({ type: 'connected', message: 'Board of Directors Visualization - Live Mode Ready' }));
  ws.on('close', () => console.log('[Board Viz] WebSocket client disconnected'));
});

const PORT = process.env.PORT || 3005;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🏛️  Board of Directors Visualization running at http://0.0.0.0:${PORT}`);
});
