const mongoose = require("mongoose");

const historySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  music: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Music",
    required: true,
  },
  playedAt: {
    type: Date,
    default: Date.now,
  },
  sentiment: {
    type: String,
    enum: ["positive", "neutral", "negative"],
    default: "neutral",
  },
});

module.exports = mongoose.model("History", historySchema);