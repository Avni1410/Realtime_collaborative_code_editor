// models/Version.js
const versionSchema = new mongoose.Schema({
  roomId:    { type: String, required: true, index: true },
  yjsUpdate: Buffer,       // Y.encodeStateAsUpdate delta since last snapshot
  plainText: String,
  savedAt:   { type: Date, default: Date.now },
  savedBy:   String,       // optional: socket/user ID
});
// TTL index: auto-delete versions older than 30 days
versionSchema.index({ savedAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });