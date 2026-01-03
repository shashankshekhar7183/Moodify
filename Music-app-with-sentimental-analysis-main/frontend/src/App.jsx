import React from 'react'
import { Routes,Route } from 'react-router-dom'
import { MusicPlayerProvider } from './contexts/MusicPlayerContext'
import Login from './pages/login'
import Signup from './pages/signup'
import Dashboard from './pages/dashboard'
import Settings from './pages/settings'
import EmotionDetection from './pages/EmotionDetection'
import PlaylistPage from './pages/PlaylistPage'
import History from './pages/History'
import LikedSongs from './pages/LikedSongs'
import Playlists from './pages/Playlists'
import ArtistPage from './pages/ArtistPage'

const App = () => {
  return (
    <MusicPlayerProvider>
      <div> 
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/Dashboard" element={<Dashboard/>} />
          <Route path="/settings" element={<Settings/>}/>
          <Route path="/detect-emotion" element={<EmotionDetection/>}/>
          <Route path="/history" element={<History/>}/>
          <Route path="/liked-songs" element={<LikedSongs/>}/>
          <Route path="/playlists" element={<Playlists/>}/>
          <Route path="/playlist/:id" element={<PlaylistPage />} />
          <Route path="/album/:id" element={<PlaylistPage />} />
          <Route path="/artist/:id" element={<ArtistPage />} />
        </Routes>
      </div>
    </MusicPlayerProvider>
  )
}

export default App