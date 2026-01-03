// Player.jsx
import React, { useState, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { useMusicPlayer } from '../contexts/MusicPlayerContext';

const Player = () => {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    togglePlayPause,
    playNext,
    playPrevious,
    seekTo,
    changeVolume,
    formatTime,
  } = useMusicPlayer();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft') {
        playPrevious();
      } else if (e.key === 'ArrowRight') {
        playNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [playNext, playPrevious]);

  const [isVolumeVisible, setIsVolumeVisible] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [previousVolume, setPreviousVolume] = useState(1);

  if (!currentTrack) {
    return null;
  }

  const handleVolumeClick = () => {
    if (isMuted) {
      changeVolume(previousVolume);
      setIsMuted(false);
    } else {
      setPreviousVolume(volume);
      changeVolume(0);
      setIsMuted(true);
    }
  };

  const handleSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    const newTime = percentage * duration;
    seekTo(newTime);
  };

  const handleVolumeChange = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, x / rect.width));
    changeVolume(percentage);
    setIsMuted(percentage === 0);
  };

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;
  const volumePercentage = volume * 100;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-black/95 backdrop-blur-sm text-white h-24 flex items-center justify-between px-4 sm:px-8 z-20 border-t border-gray-800">
      {/* Track Info */}
      <div className="flex items-center space-x-3 sm:space-x-4 flex-1 min-w-0">
        <img
          src={currentTrack.album?.images?.[0]?.url || currentTrack.images?.[0]?.url || 'https://via.placeholder.com/48'}
          alt={currentTrack.name || 'Album Art'}
          className="w-12 h-12 sm:w-14 sm:h-14 rounded object-cover flex-shrink-0"
        />
        <div className="min-w-0 flex-1">
          <p className="text-xs sm:text-sm font-medium truncate">
            {currentTrack.name || 'Unknown Track'}
          </p>
          <p className="text-xs text-gray-400 truncate">
            {currentTrack.artists?.[0]?.name || currentTrack.artist || 'Unknown Artist'}
          </p>
        </div>
      </div>

      {/* Playback Controls */}
      <div className="flex flex-col items-center space-y-2 flex-1 max-w-md">
        <div className="flex items-center space-x-4 sm:space-x-6">
          <button
            onClick={playPrevious}
            className="hover:text-green-500 transition-colors p-1"
            aria-label="Previous track"
          >
            <SkipBack size={20} />
          </button>
          <button
            onClick={togglePlayPause}
            className="hover:text-green-500 transition-colors p-1"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause size={28} className="text-green-500" />
            ) : (
              <Play size={28} className="text-green-500 ml-0.5" />
            )}
          </button>
          <button
            onClick={playNext}
            className="hover:text-green-500 transition-colors p-1"
            aria-label="Next track"
          >
            <SkipForward size={20} />
          </button>
        </div>
        {/* Progress Bar */}
        <div className="flex items-center space-x-2 w-full">
          <span className="text-xs text-gray-400 w-10 text-right">
            {formatTime(currentTime)}
          </span>
          <div
            className="flex-1 h-1 bg-gray-700 rounded-full cursor-pointer relative group"
            onClick={handleSeek}
          >
            <div
              className="h-1 bg-green-500 rounded-full transition-all"
              style={{ width: `${progressPercentage}%` }}
            />
            <div
              className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-green-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ left: `calc(${progressPercentage}% - 6px)` }}
            />
          </div>
          <span className="text-xs text-gray-400 w-10">
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {/* Volume Control */}
      <div
        className="flex items-center space-x-2 w-24 sm:w-32 flex-1 justify-end"
        onMouseEnter={() => setIsVolumeVisible(true)}
        onMouseLeave={() => setIsVolumeVisible(false)}
      >
        <button
          onClick={handleVolumeClick}
          className="hover:text-green-500 transition-colors p-1"
          aria-label={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted || volume === 0 ? (
            <VolumeX size={20} />
          ) : (
            <Volume2 size={20} />
          )}
        </button>
        {(isVolumeVisible || isMuted) && (
          <div
            className="h-1 w-full bg-gray-700 rounded-full cursor-pointer relative group"
            onClick={handleVolumeChange}
          >
            <div
              className="h-1 bg-green-500 rounded-full transition-all"
              style={{ width: `${volumePercentage}%` }}
            />
            <div
              className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-green-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ left: `calc(${volumePercentage}% - 6px)` }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Player;
