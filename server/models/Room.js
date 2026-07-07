// models/Room.js
const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      required: true,
      unique: true,
      index: true,          // fast lookup on every join
    },
    yjsState: {
      type: Buffer,          // Uint8Array serialized via Y.encodeStateAsUpdate()
      default: null,
    },
    plainText: {
      type: String,          // derived from ydoc.getText('monaco').toString()
      default: '',
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }      // adds createdAt automatically — free version history hook
);

module.exports = mongoose.model('Room', roomSchema);