const mongoose = require("mongoose");

const playHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  songId: {
    type: String,
    required: true,
  },
  songName: {
    type: String,
    required: true,
    trim: true,
  },
  artist: {
    type: String,
    required: true,
    trim: true,
  },
  emotion: {
    type: String,
    enum: ["happy", "sad", "energetic", "calm", "angry", "surprised", "fearful", "disgusted", "neutral"],
    default: "neutral",
  },
  genre: {
    type: String,
    trim: true,
  },
  playedAt: {
    type: Date,
    default: Date.now,
  },
});

// Index for faster queries
playHistorySchema.index({ userId: 1, playedAt: -1 });

module.exports = mongoose.model("PlayHistory", playHistorySchema);

