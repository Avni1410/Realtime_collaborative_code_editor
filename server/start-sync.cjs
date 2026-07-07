// const WebSocket = require('ws');
// const http = require('http');

// const port = 1234;
// const server = http.createServer((req, res) => {
//   res.writeHead(200);
//   res.end('Collaborative Server is Running');
// });

// const wss = new WebSocket.Server({ server });

// // This Map will store rooms: { "room-name": Set(connections) }
// const rooms = new Map();

// wss.on('connection', (conn, req) => {
//   // Extract room name from URL (e.g., "/room-1" -> "room-1")
//   const roomName = req.url.slice(1) || 'default';
  
//   console.log(`✨ User joined room: ${roomName}`);

//   // Add user to the specific room
//   if (!rooms.has(roomName)) {
//     rooms.set(roomName, new Set());
//   }
//   rooms.get(roomName).add(conn);

//   conn.on('message', (message) => {
//     // Only broadcast to people in the SAME room
//     const clientsInRoom = rooms.get(roomName);
//     if (clientsInRoom) {
//       clientsInRoom.forEach((client) => {
//         if (client !== conn && client.readyState === WebSocket.OPEN) {
//           // Send the Yjs update only to roommates
//           client.send(message);
//         }
//       });
//     }
//   });

//   conn.on('close', () => {
//     const clientsInRoom = rooms.get(roomName);
//     if (clientsInRoom) {
//       clientsInRoom.delete(conn);
//       if (clientsInRoom.size === 0) {
//         rooms.delete(roomName); // Clean up empty rooms
//       }
//     }
//     console.log(`❌ User left room: ${roomName}`);
//   });
// });

// server.listen(port, () => {
//   console.log(`🚀 Server running at http://localhost:${port}`);
//   console.log(`✅ Manual Room Isolation is ACTIVE.`);
// });
// //node start-sync.cjs

'use strict';

const http = require('http');
const WebSocket = require('ws');
const Y = require('yjs');
const { setupWSConnection, docs } = require('y-websocket/bin/utils');

const { connectDB } = require('./db/connect');
const { loadRoom, saveRoom } = require('./db/roomPersistence');

const HOST = 'localhost';
const PORT = 1234;

// Store debounce timers per room
const saveTimers = new Map();
const DEBOUNCE_MS = 3000;

// Debounced save function
function scheduleSave(roomId, ydoc) {
  if (saveTimers.has(roomId)) {
    clearTimeout(saveTimers.get(roomId));
  }

  const timer = setTimeout(async () => {
    saveTimers.delete(roomId);
    try {
      await saveRoom(roomId, ydoc);
      console.log(`[DB] Saved room: ${roomId}`);
    } catch (err) {
      console.error(`[DB] Save failed for room "${roomId}":`, err.message);
    }
  }, DEBOUNCE_MS);

  saveTimers.set(roomId, timer);
}

// Create HTTP server
const server = http.createServer((req, res) => {
  res.writeHead(200);
  res.end('Yjs WebSocket server running');
});

const wss = new WebSocket.Server({ server });

wss.on('connection', async (ws, req) => {
  const roomId = req.url.slice(1).split('?')[0] || 'default';
  console.log(`✨ User connected to room: ${roomId}`);

  // let ydoc = docs.get(roomId);

  // // If room not in memory → create + load from DB
  // if (!ydoc) {
  //   ydoc = new Y.Doc();
  //   docs.set(roomId, ydoc);

  //   try {
  //     await loadRoom(roomId, ydoc);
  //     console.log(`[DB] Loaded room: ${roomId}`);
  //   } catch (err) {
  //     console.error(`[DB] Load failed for room "${roomId}":`, err.message);
  //   }
  // }

  setupWSConnection(ws, req);

const ydoc = docs.get(roomId);

if (ydoc && !ydoc._loadedFromDB) {
  try {
    await loadRoom(roomId, ydoc);
    ydoc._loadedFromDB = true;
    console.log(`[DB] Loaded room: ${roomId}`);
  } catch (err) {
    console.error(`[DB] Load failed for room "${roomId}":`, err.message);
  }
}

if (ydoc) {
  ydoc.on('update', () => {
    scheduleSave(roomId, ydoc);
  });
}


  // Setup Yjs WebSocket handling
  //setupWSConnection(ws, req);

  const managedDoc = docs.get(roomId);

  if (managedDoc) {
    managedDoc.on('update', () => {
      scheduleSave(roomId, managedDoc);
    });
  }

  ws.on('close', () => {
    console.log(`❌ User disconnected from room: ${roomId}`);
  });
});

// Graceful shutdown
async function flushAll() {
  console.log('[Shutdown] Saving all rooms...');

  const promises = [];

  for (const [roomId, timer] of saveTimers.entries()) {
    clearTimeout(timer);
    const doc = docs.get(roomId);
    if (doc) {
      promises.push(saveRoom(roomId, doc));
    }
  }

  await Promise.allSettled(promises);
  console.log('[Shutdown] Done');
  process.exit(0);
}

process.on('SIGINT', flushAll);
process.on('SIGTERM', flushAll);

// Start server
async function start() {
  await connectDB();

  server.listen(PORT, HOST, () => {
    console.log(`🚀 Server running at ws://${HOST}:${PORT}`);
  });
}

start();