# Emotion-Based Music Detection Setup Guide

## Overview
This feature allows users to play music based on their facial emotions detected through their webcam.

## Features Implemented

1. **Facial Emotion Detection**
   - Uses face-api.js library for real-time emotion detection
   - Detects 7 emotions: happy, sad, angry, surprised, fearful, disgusted, neutral
   - Webcam integration with real-time detection

2. **Emotion to Music Mapping**
   - Happy → Happy upbeat pop music
   - Sad → Sad emotional ballads
   - Angry → Energetic rock/metal
   - Surprised → Exciting energetic music
   - Fearful → Calm peaceful ambient
   - Disgusted → Alternative indie
   - Neutral → Chill relaxing music

3. **Automatic Music Playback**
   - Automatically searches and plays music matching detected emotion
   - Integrates with existing Spotify API and music player
   - Shows detected emotion with visual feedback

## Setup Instructions

### 1. Install Dependencies

```bash
cd frontend
npm install face-api.js
```

### 2. Access the Feature

- Navigate to `/detect-emotion` route
- Or click "Emotion Detection" in the sidebar
- Or use the link in Settings navbar

### 3. Using the Feature

1. **Start Camera**: Click "Start Camera" button and allow webcam access
2. **Detect Emotion**: 
   - Click "Detect Now" for one-time detection
   - Or click "Start Detection" for continuous detection (every 3 seconds)
3. **Music Playback**: Music matching your emotion will automatically start playing
4. **Stop**: Click the X button to stop the camera

## How It Works

1. **Model Loading**: 
   - First loads models from CDN (automatic)
   - Falls back to local models if CDN fails
   - Models are loaded once on page load

2. **Emotion Detection**:
   - Captures video frame from webcam
   - Analyzes facial expressions using face-api.js
   - Determines dominant emotion from 7 possible emotions

3. **Music Selection**:
   - Maps detected emotion to music genre/mood
   - Searches Spotify API for matching tracks
   - Selects a random track from results
   - Automatically plays in the music player

## Technical Details

### Dependencies
- `face-api.js`: Facial recognition and emotion detection
- Uses existing Spotify API integration
- Integrates with MusicPlayerContext

### Emotion Detection Models
- Tiny Face Detector: Fast face detection
- Face Landmark 68: Facial feature detection
- Face Recognition: Face identification
- Face Expression: Emotion classification

### API Endpoints Used
- `GET /api/spotify/search?q={emotion_query}`: Search for music by emotion

## Troubleshooting

### Models Not Loading
- Check internet connection (CDN requires internet)
- Models will try to load from local `/models` folder as fallback
- See `frontend/public/models/README.md` for local setup

### Webcam Not Working
- Check browser permissions for camera access
- Ensure webcam is not being used by another application
- Try refreshing the page and allowing permissions again

### No Face Detected
- Ensure good lighting
- Position face clearly in front of camera
- Remove obstructions (glasses, masks, etc.)

### Music Not Playing
- Check Spotify API credentials in backend `.env`
- Ensure backend server is running
- Check browser console for errors

## Future Enhancements

- Save emotion history
- Create emotion-based playlists
- Voice emotion detection
- Multiple emotion detection
- Emotion intensity tracking

