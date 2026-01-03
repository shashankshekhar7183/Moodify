# Music App with Sentimental Analysis

A music streaming application with emotion-based music recommendations.

## Setup Instructions

### Backend Setup
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the backend folder with your Spotify credentials:
   ```
   SPOTIFY_CLIENT_ID=your_spotify_client_id_here
   SPOTIFY_CLIENT_SECRET=your_spotify_client_secret_here
   ```

4. Start the backend server:
   ```bash
   npm start
   ```

### Frontend Setup
1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

## Spotify API Setup
1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard/)
2. Create a new app
3. Add redirect URI: `http://localhost:5173/callback`
4. Copy your Client ID and Client Secret to the `.env` file

## Team Members
- [Your Name] - Backend & API Integration
- [Team Member 2] - Frontend UI
- [Team Member 3] - Database Design
- [Team Member 4] - Authentication
- [Team Member 5] - Sentimental Analysis
- [Team Member 6] - Testing & Documentation

## Features
- User authentication (login/signup)
- Spotify API integration
- Responsive dashboard
- Music recommendations
- Toast notifications
- Mobile-friendly design 