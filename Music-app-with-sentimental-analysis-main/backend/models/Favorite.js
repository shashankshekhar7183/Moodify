const mongoose = require("mongoose");

const favoriteSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  songId: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  artist: {
    type: String,
    required: true
  },
  album: {
    type: String,
    default: ''
  },
  image: {
    type: String,
    default: ''
  },
  duration: {
    type: Number,
    default: 0
  },
  previewUrl: {
    type: String,
    default: ''
  },
  likedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Create compound index to prevent duplicate likes
favoriteSchema.index({ userId: 1, songId: 1 }, { unique: true });

module.exports = mongoose.model("Favorite", favoriteSchema);
