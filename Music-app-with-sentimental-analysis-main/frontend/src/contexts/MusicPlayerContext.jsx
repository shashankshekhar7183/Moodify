import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';

export const MusicPlayerContext = createContext();

export const useMusicPlayer = () => {
  const context = useContext(MusicPlayerContext);
  if (!context) {
    throw new Error('useMusicPlayer must be used within MusicPlayerProvider');
  }
  return context;
};

export const MusicPlayerProvider = ({ children }) => {
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showSpotifyEmbed, setShowSpotifyEmbed] = useState(false);
  const [spotifyTrackId, setSpotifyTrackId] = useState(null);
  
  const audioRef = useRef(null);

  // Initialize audio element
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.addEventListener('timeupdate', handleTimeUpdate);
      audioRef.current.addEventListener('loadedmetadata', handleLoadedMetadata);
      audioRef.current.addEventListener('ended', handleTrackEnd);
      audioRef.current.addEventListener('error', handleError);
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.removeEventListener('timeupdate', handleTimeUpdate);
        audioRef.current.removeEventListener('loadedmetadata', handleLoadedMetadata);
        audioRef.current.removeEventListener('ended', handleTrackEnd);
        audioRef.current.removeEventListener('error', handleError);
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Update audio source when track changes
  useEffect(() => {
    if (currentTrack && audioRef.current) {
      // Use preview URL if available
      const previewUrl = currentTrack.preview_url;
      
      if (previewUrl) {
        audioRef.current.src = previewUrl;
        audioRef.current.volume = volume;
        audioRef.current.load();
        
        // Wait for audio to be ready, then play if isPlaying is true
        const handleCanPlay = () => {
          if (isPlaying) {
            audioRef.current.play().catch(err => {
              console.error('Error playing audio:', err);
              setIsPlaying(false);
              if (err.name !== 'AbortError') {
                toast.error('Unable to play this track');
              }
            });
          }
        };
        
        audioRef.current.addEventListener('canplay', handleCanPlay);
        
        // If already loaded, play immediately
        if (audioRef.current.readyState >= 3 && isPlaying) {
          audioRef.current.play().catch(err => {
            console.error('Error playing audio:', err);
            setIsPlaying(false);
            if (err.name !== 'AbortError') {
              toast.error('Unable to play this track');
            }
          });
        }
        
        return () => {
          audioRef.current.removeEventListener('canplay', handleCanPlay);
        };
      } else {
        // No preview URL - show Spotify embed player
        setIsPlaying(false);
        const trackName = currentTrack.name || 'This track';
        
        if (currentTrack.external_urls?.spotify) {
          // Extract track ID from Spotify URL
          const spotifyUrl = currentTrack.external_urls.spotify;
          const trackId = spotifyUrl.split('/').pop().split('?')[0];
          
          // Show Spotify embed player
          setSpotifyTrackId(trackId);
          setShowSpotifyEmbed(true);
          
          toast.success(
            `Playing "${trackName}" in Spotify player`,
            {
              duration: 3000,
              icon: '🎵',
            }
          );
        } else {
          toast.error(
            `No preview available for "${trackName}"`,
            {
              duration: 4000,
            }
          );
        }
      }
    }
  }, [currentTrack, volume, isPlaying]);

  // Handle play/pause
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(err => {
          console.error('Error playing audio:', err);
          setIsPlaying(false);
          if (err.name !== 'AbortError') {
            toast.error('Unable to play this track');
          }
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleTrackEnd = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    // Auto-play next track if available
    if (queue.length > 0 && currentIndex < queue.length - 1) {
      playNext();
    }
  };

  const handleError = (e) => {
    console.error('Audio error:', e);
    setIsPlaying(false);
  };

  // Save play history to backend
  const savePlayHistory = async (track) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.log('No token found, skipping history save');
        return; // User not logged in
      }

      // Get current emotion from localStorage (set by emotion detection)
      const currentEmotion = localStorage.getItem('currentEmotion') || 'neutral';

      // Extract track information
      const songId = track.id || track._id || '';
      const songName = track.name || track.title || 'Unknown Track';
      const artist = track.artists?.[0]?.name || track.artist || 'Unknown Artist';
      const genre = track.genre || track.album?.genre || '';

      // Map emotion to match backend enum
      const emotionMap = {
        happy: 'happy',
        sad: 'sad',
        angry: 'energetic',
        surprised: 'energetic',
        fearful: 'calm',
        disgusted: 'neutral',
        neutral: 'neutral',
      };
      const mappedEmotion = emotionMap[currentEmotion.toLowerCase()] || 'neutral';

      console.log('Saving play history:', { songId, songName, artist, emotion: mappedEmotion, genre });

      // Call API to save history
      const response = await fetch('http://localhost:5000/api/history/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          songId,
          songName,
          artist,
          emotion: mappedEmotion,
          genre,
        }),
      });

      const data = await response.json();
      
      if (response.ok && data.success) {
        console.log('Play history saved successfully:', data.data);
      } else {
        console.error('Failed to save play history:', data.message || 'Unknown error');
      }
    } catch (error) {
      console.error('Error saving play history:', error);
      // Silently fail - don't interrupt playback
    }
  };

  const playTrack = (track, trackList = [], index = 0) => {
    // Stop current audio to prevent AbortError
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    
    setCurrentTrack(track);
    setQueue(trackList.length > 0 ? trackList : [track]);
    setCurrentIndex(index);
    setIsPlaying(true);
    setCurrentTime(0);
    
    // Save play history when track starts playing
    savePlayHistory(track);
  };

  const togglePlayPause = () => {
    if (currentTrack) {
      setIsPlaying(!isPlaying);
    }
  };

  const playNext = () => {
    if (queue.length > 0 && currentIndex < queue.length - 1) {
      const nextIndex = currentIndex + 1;
      const nextTrack = queue[nextIndex];
      setCurrentIndex(nextIndex);
      setCurrentTrack(nextTrack);
      setIsPlaying(true);
      setCurrentTime(0);
      // Save play history for next track
      savePlayHistory(nextTrack);
    }
  };

  const playPrevious = () => {
    if (queue.length > 0 && currentIndex > 0) {
      const prevIndex = currentIndex - 1;
      const prevTrack = queue[prevIndex];
      setCurrentIndex(prevIndex);
      setCurrentTrack(prevTrack);
      setIsPlaying(true);
      setCurrentTime(0);
      // Save play history for previous track
      savePlayHistory(prevTrack);
    } else if (audioRef.current) {
      // Restart current track if at the beginning
      audioRef.current.currentTime = 0;
    }
  };

  const seekTo = (time) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const changeVolume = (newVolume) => {
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  const formatTime = (seconds) => {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const value = {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    queue,
    currentIndex,
    showSpotifyEmbed,
    spotifyTrackId,
    setShowSpotifyEmbed,
    playTrack,
    togglePlayPause,
    playNext,
    playPrevious,
    seekTo,
    changeVolume,
    formatTime,
  };

  return (
    <MusicPlayerContext.Provider value={value}>
      {children}
      {showSpotifyEmbed && spotifyTrackId && (
        <SpotifyEmbedModal
          trackId={spotifyTrackId}
          trackName={currentTrack?.name || 'Track'}
          onClose={() => {
            setShowSpotifyEmbed(false);
            setSpotifyTrackId(null);
          }}
        />
      )}
    </MusicPlayerContext.Provider>
  );
};

// Spotify Embed Player Modal Component
const SpotifyEmbedModal = ({ trackId, trackName, onClose }) => {
  const embedUrl = `https://open.spotify.com/embed/track/${trackId}?utm_source=generator&theme=0`;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-indigo-900 rounded-xl p-6 max-w-lg w-full relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors z-10"
          aria-label="Close"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
        
        <h3 className="text-xl font-semibold text-white mb-4 pr-8">
          {trackName}
        </h3>
        
        <div className="w-full">
          <iframe
            style={{ borderRadius: '12px' }}
            src={embedUrl}
            width="100%"
            height="352"
            frameBorder="0"
            allowFullScreen=""
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
            title={trackName}
          ></iframe>
        </div>
        
        <p className="text-gray-400 text-sm mt-4 text-center">
          Full playback available via Spotify
        </p>
      </div>
    </div>
  );
};

