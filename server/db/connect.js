// db/connect.js
const mongoose = require('mongoose');

let connected = false;

async function connectDB() {
  if (connected) return;
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/code-collab', {
    serverSelectionTimeoutMS: 5000,
  });
  connected = true;
  console.log('[MongoDB] Connected');
}

module.exports = { connectDB };