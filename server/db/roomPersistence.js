// db/roomPersistence.js
const Y = require('yjs');
const Room = require('../models/Room');

/**
 * Load a room's Yjs state from MongoDB and apply it to the given ydoc.
 * Returns true if state was found, false if this is a brand-new room.
 */
async function loadRoom(roomId, ydoc) {
  const doc = await Room.findOne({ roomId }).lean();
  if (!doc || !doc.yjsState) return false;

  // yjsState is stored as Buffer; convert to Uint8Array for Yjs
  const update = new Uint8Array(doc.yjsState);
  Y.applyUpdate(ydoc, update);
  console.log(`[DB] Loaded room "${roomId}" (${update.byteLength} bytes)`);
  return true;
}

/**
 * Serialize current ydoc state and upsert into MongoDB.
 */
async function saveRoom(roomId, ydoc) {
  const update   = Y.encodeStateAsUpdate(ydoc);           // Uint8Array
  const buffer   = Buffer.from(update);                    // MongoDB-safe
  const text     = ydoc.getText('monaco').toString();      // plain text snapshot

  await Room.findOneAndUpdate(
    { roomId },
    { yjsState: buffer, plainText: text, lastUpdated: new Date() },
    { upsert: true, new: true }
  );
  console.log(`[DB] Saved room "${roomId}" (${buffer.byteLength} bytes)`);
}

module.exports = { loadRoom, saveRoom };